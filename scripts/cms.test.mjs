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
