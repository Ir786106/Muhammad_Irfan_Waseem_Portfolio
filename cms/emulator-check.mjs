import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, unlink, rmdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const project = 'demo-portfolio-cms';
const auth = 'http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo';
const db = 'http://127.0.0.1:8189/v1/projects/' + project + '/databases/(default)/documents';
const fixture = randomUUID();
const slug = 'sample-' + fixture;

async function request(url, status, { method = 'GET', token, body } = {}) {
  const response = await fetch(url, {
    method,
    headers: {
      ...(token && { Authorization: 'Bearer ' + token }),
      ...(body && { 'Content-Type': 'application/json' })
    },
    ...(body && { body: JSON.stringify(body) })
  });
  const text = await response.text();
  assert.equal(response.status, status, method + ' ' + url + ' ' + text);
  return text ? JSON.parse(text) : null;
}
const signup = role => request(auth, 200, {
  method: 'POST', body: { email: role + '-' + fixture + '@example.test', password: randomUUID(), returnSecureToken: true }
});
const admin = await signup('admin');
const viewer = await signup('viewer');
await request(db + '/administrators/' + admin.localId, 200, {
  method: 'PATCH', token: 'owner', body: { fields: { enabled: { booleanValue: true } } }
});

const path = '/portfolioProjects/' + slug;
const name = 'projects/' + project + '/databases/(default)/documents' + path;
const field = value => typeof value === 'number' ? { integerValue: String(value) }
  : typeof value === 'boolean' ? { booleanValue: value } : { stringValue: value };

function write(token, expected, status, revision, creation = false, extra = {}, target = name) {
  const values = { title: 'Demo project', summary: 'Ordering workflow', displayOrder: 0, featured: true, status, revision, ...extra };
  const fields = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, field(value)]));
  return request(db + ':commit', expected, { method: 'POST', token, body: {
    writes: [{
      update: { name: target, fields },
      ...(creation ? {} : { updateMask: { fieldPaths: Object.keys(fields) } }),
      updateTransforms: (creation ? ['createdAt', 'updatedAt'] : ['updatedAt']).map(fieldPath => ({
        fieldPath, setToServerValue: 'REQUEST_TIME'
      })),
      currentDocument: { exists: !creation }
    }]
  } });
}

await write(viewer.idToken, 403, 'draft', 1, true);
await write(admin.idToken, 403, 'published', 1, true);
await write(admin.idToken, 403, 'draft', 1, true, { privateNote: 'must be rejected' });
await write(admin.idToken, 200, 'draft', 1, true);
await request(db + path, 403);
await request(db + path, 403, { token: viewer.idToken });
await request(db + path, 200, { token: admin.idToken });
await write(admin.idToken, 403, 'published', 1);
await write(admin.idToken, 200, 'published', 2);
await request(db + path, 200);
await request(db + path, 403, { method: 'DELETE', token: admin.idToken });
await write(admin.idToken, 200, 'archived', 3);
await request(db + path, 403);
await write(admin.idToken, 403, 'published', 4);
await write(admin.idToken, 200, 'draft', 4);
console.log('Firestore policy checks passed: administrator gate, validation, draft privacy, revision locking, publication, archive and restore.');

const known = name.replace(slug, 'food-fight');
const published = { title: 'Food Fight <editorial>', summary: 'Published from the local emulator' };
await write(admin.idToken, 200, 'draft', 1, true, published, known);
await write(admin.idToken, 200, 'published', 2, false, published, known);
const temporary = await mkdtemp(join(tmpdir(), 'portfolio-snapshot-'));
try {
  const output = join(temporary, 'published.json');
  execFileSync(process.execPath, ['cms/export-published.mjs', '--emulator', '--out', output]);
  const snapshot = JSON.parse(await readFile(output, 'utf8'));
  assert.deepEqual(snapshot.projects.map(record => record.id), ['food-fight']);
  execFileSync(process.execPath, ['scripts/build.mjs'], { env: { ...process.env, PORTFOLIO_CMS_SNAPSHOT: output } });
  const caseStudy = await readFile('dist/work/food-fight/index.html', 'utf8');
  assert.match(caseStudy, /Food Fight &lt;editorial&gt;/);
  assert.match(caseStudy, /Published from the local emulator/);
  assert.match(caseStudy, /Published SHA-256/);
  assert.match(await readFile('dist/sitemap.xml', 'utf8'), /work\/food-fight\//);
} finally {
  const env = { ...process.env };
  delete env.PORTFOLIO_CMS_SNAPSHOT;
  execFileSync(process.execPath, ['scripts/build.mjs'], { env });
  await unlink(join(temporary, 'published.json')).catch(error => { if (error.code !== 'ENOENT') throw error; });
  await rmdir(temporary);
}
console.log('Publishing bridge passed: filtered Firestore export, static route rendering, HTML escaping and source evidence.');
