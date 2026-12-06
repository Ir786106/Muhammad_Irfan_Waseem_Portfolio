import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { base, origin, legacy } from '../src/config.mjs';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';


const dist = new URL('../dist/', import.meta.url);
const projects = JSON.parse(await readFile(new URL('../src/projects.json', import.meta.url), 'utf8'));

const routes = ['', 'work/', 'profile/', 'skills/', 'contact/', ...projects.map(project => 'work/' + project.id + '/'), '404.html'];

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

test('Google ownership file is copied byte for byte', async () => {
  const file = 'googleecadef12265f7cba.html';
  const original = await readFile(new URL('../public/' + file, import.meta.url));
  assert.equal(createHash('sha256').update(original).digest('hex'), '7af4f327a2d85d44d77234be46da9f8eb99277fc34888d56b023c8dd24caa04d');
  assert.deepEqual(await readFile(new URL(file, dist)), original);
});

test('Search metadata, sitemap and robots describe the same public pages', async () => {
  const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">\n(?:  <url><loc>[^<>&]+<\/loc><\/url>\n)+<\/urlset>\n$/);
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.equal(new Set(locations).size, locations.length);
  const robots = await readFile(new URL('robots.txt', dist), 'utf8');
  assert.equal(robots, 'User-agent: *\nAllow: /\nSitemap: ' + origin + 'sitemap.xml\n');
  const titles = new Set();
  const descriptions = new Set();
  for (const location of locations) {
    const url = new URL(location);
    assert.equal(url.protocol, 'https:');
    assert.ok(location.startsWith(origin));
    assert.doesNotMatch(location, /localhost|127\.0\.0\.1|example\.com|\/admin\/|googleecadef|404\.html/);
    const html = await readFile(new URL(location.slice(origin.length) + 'index.html', dist), 'utf8');
    assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map(match => match[1]), [location]);
    assert.doesNotMatch(html, /<meta name="robots"[^>]*noindex/);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<meta name="author" content="Muhammad Irfan Waseem">/);
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/)[1];
    assert.ok(!titles.has(title) && !descriptions.has(description), location);
    titles.add(title);
    descriptions.add(description);
    for (const name of ['og:image', 'twitter:image']) {
      const asset = html.match(new RegExp('<meta (?:property|name)="' + name + '" content="([^"]+)">'))?.[1];
      assert.ok(asset?.startsWith(origin + 'assets/'), location);
      await access(new URL(asset.slice(origin.length), dist));
    }
    assert.ok(html.includes('<meta property="og:url" content="' + location + '">'));
    const json = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
    if (location === origin) {
      const graph = JSON.parse(json)['@graph'];
      assert.ok(graph.some(entry => entry['@type'] === 'ProfilePage' && entry.mainEntity['@id'] === origin + '#person'));
    } else if (location.startsWith(origin + 'work/') && location !== origin + 'work/') {
      const graph = JSON.parse(json)['@graph'];
      const crumbs = graph.find(entry => entry['@type'] === 'BreadcrumbList');
      assert.deepEqual(crumbs.itemListElement.map(entry => entry.item), [origin, origin + 'work/', location]);
      assert.ok(graph.some(entry => entry['@type'] === 'SoftwareApplication' && entry.url === location));
      assert.match(html, /<nav aria-label="Breadcrumb">/);
    }
  }
});

test('every project uses responsive showcase images and keeps the full-size link', async () => {
  for (const project of projects) {
    assert.ok(project.showcase?.length, project.id);
    const html = await readFile(new URL('work/' + project.id + '/index.html', dist), 'utf8');
    for (const image of project.showcase) {
      assert.match(image.caption, /concept|application screenshot|interface illustration/i);
      assert.ok(image.alt);
      assert.ok(html.includes('href="../../assets/' + image.file + '"'));
      for (const variant of image.variants) {
        const bytes = await readFile(new URL('assets/' + variant.file, dist));
        assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
        assert.ok(bytes.length < 200 * 1024);
        assert.ok(html.includes(variant.file + ' ' + variant.width + 'w'));
      }
    }
  }
});
