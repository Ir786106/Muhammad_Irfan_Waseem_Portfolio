import { validateProject } from './projects.mjs';

export function applyPublishedSnapshot(projects, snapshot) {
  if (snapshot?.version !== 1 || !Array.isArray(snapshot.projects)) {
    throw new Error('Expected a version 1 portfolio snapshot.');
  }

  const ids = new Set(projects.map(project => project.id));
  const updates = new Map();
  for (const record of snapshot.projects) {
    if (!ids.has(record?.id)) {
      throw new Error('Published project requires an existing case study: ' + String(record?.id));
    }
    if (updates.has(record.id)) throw new Error('Duplicate project in snapshot: ' + record.id);
    if (record.status !== 'published') throw new Error('Snapshot contains unpublished content: ' + record.id);

    const project = validateProject(record.id, record);
    updates.set(record.id, project);
  }

  return projects.map((project, index) => {
    const update = updates.get(project.id);
    return {
      index,
      order: update?.displayOrder ?? index,
      project: update ? {
        ...project,
        title: update.title,
        description: update.summary,
        additional: !update.featured
      } : project
    };
  }).sort((a, b) => a.order - b.order || a.index - b.index).map(entry => entry.project);
}

export async function loadPublishedSnapshot({ projectId, emulator = false }) {
  if (emulator ? projectId !== 'demo-portfolio-cms' : !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId)) {
    throw new Error('Invalid Firebase project ID.');
  }

  const origin = emulator ? 'http://127.0.0.1:8189' : 'https://firestore.googleapis.com';
  const database = '/v1/projects/' + projectId + '/databases/(default)/documents';
  const response = await fetch(origin + database + ':runQuery', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: 'portfolioProjects' }],
      where: { fieldFilter: {
        field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'published' }
      }}
    } })
  });

  if (!response.ok) throw new Error('Published project query failed with HTTP ' + response.status + '.');
  const results = await response.json();
  const projects = results.flatMap(({ document }) => {
    if (!document) return [];
    const id = document.name.split('/').at(-1);
    const fields = document.fields;
    const record = validateProject(id, {
      title: fields.title?.stringValue,
      summary: fields.summary?.stringValue,
      status: fields.status?.stringValue,
      displayOrder: Number(fields.displayOrder?.integerValue),
      featured: fields.featured?.booleanValue
    });
    if (record.status !== 'published') throw new Error('Firestore returned unpublished data.');
    return [{ id, ...record }];
  });

  return { version: 1, projects: projects.sort((a, b) => a.id.localeCompare(b.id)) };
}
