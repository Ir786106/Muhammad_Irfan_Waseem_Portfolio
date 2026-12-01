import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextRevision, validateProject } from '../cms/projects.mjs';

const draft = { title: ' Food Fight ', summary: 'Ordering and delivery', status: 'draft', displayOrder: 0, featured: true };

test('CMS normalizes text and rejects invalid slugs, order and undeclared data', () => {
  assert.deepEqual(validateProject('food-fight', { ...draft, privateNote: 'excluded' }), {
    ...draft, title: 'Food Fight'
  });
  assert.throws(() => validateProject('../admin', draft), /slug/);
  assert.throws(() => validateProject('food-fight', { ...draft, displayOrder: 1.5 }), /integer/);
});

test('CMS rejects stale edits and requires drafts for new and restored projects', () => {
  assert.equal(nextRevision('food-fight', null, 0, draft).revision, 1);
  assert.throws(() => nextRevision('food-fight', { revision: 2 }, 1, draft), /changed/);
  const published = { ...draft, status: 'published' };
  assert.throws(() => nextRevision('food-fight', null, 0, published), /drafts/);
  assert.throws(() => nextRevision('food-fight', {revision: 2, status: 'archived'}, 2, published), /drafts/);
  assert.equal(nextRevision('food-fight', {revision: 2, status: 'draft'}, 2, published).revision, 3);
});

test('published snapshot overrides only approved project fields and preserves evidence and routes', async () => {
  const { applyPublishedSnapshot } = await import('../cms/published.mjs');
  const baseline = [
    { id: 'food-fight', title: 'Food Fight', description: 'Baseline', proof: { heading: 'Source proof' } },
    { id: 'eduquest', title: 'EduQuest', description: 'Baseline', additional: true }
  ];
  const published = { ...draft, id: 'eduquest', title: 'EduQuest updated', status: 'published', displayOrder: 0, featured: true, proof: null };
  const apply = projects => applyPublishedSnapshot(baseline, { version: 1, projects });
  const output = apply([published]);
  assert.deepEqual(output.map(project => project.id), ['food-fight', 'eduquest']);
  assert.equal(output[1].title, 'EduQuest updated');
  assert.equal(output[1].additional, false);
  assert.equal(Object.hasOwn(output[1], 'proof'), false);
  assert.deepEqual(output[0].proof, baseline[0].proof);
  assert.equal(apply([])[1].title, 'EduQuest');
  assert.throws(() => apply([{ ...published, id: 'new-route' }]), /existing case study/);
  assert.throws(() => apply([{ ...published, status: 'draft' }]), /unpublished/);
  assert.throws(() => apply([published, published]), /Duplicate/);
});

test('a promoted archive case study renders without inventing engineering evidence', async () => {
  const { applyPublishedSnapshot } = await import('../cms/published.mjs');
  const { home } = await import('../src/pages.mjs');
  const { readFile } = await import('node:fs/promises');
  const baseline = JSON.parse(await readFile(new URL('../src/projects.json', import.meta.url), 'utf8'));
  const projects = applyPublishedSnapshot(baseline, { version: 1, projects: [
    { ...draft, id: 'eduquest', title: 'EduQuest CMS title', featured: true, status: 'published' }
  ] });
  const markup = home(projects);
  assert.match(markup, /class="project-row" data-category="Web app">\s*<header class="project-title"><h3><a href="\.\/work\/eduquest\/">EduQuest CMS title/);
});

test('GitHub artwork accepts a pinned, verified WebP and rejects unapproved entries', async () => {
  const { resolveProjectArtwork } = await import('../cms/github-artwork.mjs');
  const { readFile } = await import('node:fs/promises');
  const sample = JSON.parse(await readFile(new URL('../cms/artwork.example.json', import.meta.url), 'utf8'));
  const bytes = await readFile(new URL('../public/assets/eduquest-home.webp', import.meta.url));
  const [entry] = sample.covers;
  let requests = 0;
  const fetcher = (url, options) => {
    requests++;
    assert.match(url, /^https:\/\/raw\.githubusercontent\.com\/Ir786106\/Muhammad_Irfan_Waseem_Portfolio\/[a-f0-9]{40}\/public\/assets\/eduquest-home\.webp$/);
    assert.equal(options.redirect, 'error');
    return new Response(bytes);
  };
  const baseline = [{ id: 'eduquest' }, { id: 'food-fight' }];
  const result = await resolveProjectArtwork(baseline, sample, fetcher);
  assert.equal(result.projects[0].cover.caption, 'Application screenshot');
  assert.equal(result.projects[0].cover.width, 1280);
  assert.equal(result.projects[0].cover.height, 800);
  assert.equal(result.projects[1], baseline[1]);
  assert.deepEqual([...result.images.values()], [bytes]);
  await assert.rejects(resolveProjectArtwork(baseline, { version: 1, covers: [{ ...entry, file: '../../a.webp' }] }, fetcher), /Invalid/);
  assert.equal(requests, 1);
  await assert.rejects(resolveProjectArtwork(baseline, { version: 1, covers: [{ ...entry, sha256: '0'.repeat(64) }] }, fetcher), /hash mismatch/);
});
