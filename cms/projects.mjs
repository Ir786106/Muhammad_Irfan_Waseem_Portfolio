const statuses = ['draft', 'published', 'archived'];

export function validateProject(slug, project) {
  if (typeof slug !== 'string' || slug.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error('Use a lowercase, hyphen-separated slug of at most 64 characters.');
  }

  const title = typeof project.title === 'string' ? project.title.trim() : '';
  const summary = typeof project.summary === 'string' ? project.summary.trim() : '';
  if (!title || [...title].length > 100) throw new Error('Use a title of 1 to 100 characters.');
  if (!summary || [...summary].length > 600) throw new Error('Use a summary of 1 to 600 characters.');
  if (!statuses.includes(project.status)) throw new Error('Choose a valid publication status.');
  if (!Number.isInteger(project.displayOrder) || project.displayOrder < 0 || project.displayOrder > 9999) {
    throw new Error('Set an integer display order from 0 to 9999.');
  }
  if (typeof project.featured !== 'boolean') throw new Error('Set Featured to true or false.');

  return { title, summary, status: project.status, displayOrder: project.displayOrder, featured: project.featured };
}

export function nextRevision(slug, current, expectedRevision, project) {
  const validated = validateProject(slug, project);
  if ((current?.revision ?? 0) !== expectedRevision) {
    throw new Error('This project changed after it opened. Reload it before saving.');
  }
  if ((!current || current.status === 'archived') && validated.status !== 'draft') {
    throw new Error('New and restored projects must start as drafts.');
  }
  return { ...validated, revision: expectedRevision + 1 };
}
