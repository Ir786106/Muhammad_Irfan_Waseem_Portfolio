import assert from 'node:assert/strict';
import { base, origin, legacy } from '../src/config.mjs';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';


const dist = new URL('../dist/', import.meta.url);
const projects = JSON.parse(await readFile(new URL('../src/projects.json', import.meta.url), 'utf8'));

const routes = ['', 'work/', ...projects.map(project => 'work/' + project.id + '/'), '404.html'];

for (const route of routes) {
  test('Document and internal targets: ' + (route || 'home'), async () => {
    const current = route.endsWith('.html') ? route : route + 'index.html';
    const html = await readFile(new URL(current, dist), 'utf8');
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
    assert.match(html, /<main id="main"/);
    assert.match(html, /href="#main"/);
    if (route === '404.html') assert.match(html, /name="robots" content="noindex"/);
    else {
      assert.ok(html.includes('rel="canonical" href="' + origin + route + '"'));
      assert.match(html, /name="twitter:card"/);
    }
    const currentUrl = new URL(base + current, 'https://example.test');
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = new URL(match[1], currentUrl);
      if (target.origin !== currentUrl.origin) continue;
      assert.ok(target.pathname.startsWith(base), match[1]);
      const path = target.pathname.endsWith('/') ? target.pathname + 'index.html' : target.pathname;
      const local = new URL(path.slice(base.length), dist);
      await access(local);
      if (target.hash) assert.ok((await readFile(local, 'utf8')).includes('id="' + target.hash.slice(1) + '"'), match[1]);
    }
  });
}
test('Résumé is a PDF with an end marker', async () => {
  const file = await readFile(new URL('assets/resume.pdf', dist));
  assert.equal(file.subarray(0, 4).toString(), '%PDF');
  assert.match(file.subarray(-32).toString(), /%%EOF/);
});

test('Canonical sitemap excludes aliases and names only existing documents', async () => {
  const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
  const expected = routes.filter(route => route !== '404.html').map(route => origin + route);
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]), expected);
  await access(new URL('assets/social.jpg', dist));
});
for (const [from, target] of Object.entries(legacy)) {
  test('Legacy path ' + from, async () => {
    const html = await readFile(new URL(from + 'index.html', dist), 'utf8');
    const link = html.match(/href="(\.\.\/[^"]+)"/)?.[1];
    assert.equal(new URL(link, origin + from).href, origin + target);
    assert.ok(html.includes('rel="canonical" href="' + origin + target + '"'));
    assert.match(html, /http-equiv="refresh"/);
  });
}
