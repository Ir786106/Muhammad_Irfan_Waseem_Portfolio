import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { home, work, profilePage, skills, contact, study, notFound, redirect } from '../src/pages.mjs';
import { legacy, origin } from '../src/config.mjs';
import { applyPublishedSnapshot } from '../cms/published.mjs';
import { resolveProjectArtwork } from '../cms/github-artwork.mjs';

const output = new URL('../dist/', import.meta.url);
const baseline = JSON.parse(await readFile(new URL('../src/projects.json', import.meta.url), 'utf8'));
const snapshotPath = process.env.PORTFOLIO_CMS_SNAPSHOT;
const content = snapshotPath
  ? applyPublishedSnapshot(baseline, JSON.parse(await readFile(snapshotPath, 'utf8')))
  : baseline;
const artworkPath = process.env.PORTFOLIO_GITHUB_ARTWORK;
const { projects, images } = artworkPath
  ? await resolveProjectArtwork(content, JSON.parse(await readFile(artworkPath, 'utf8')))
  : { projects: content, images: [] };
const publicPages = new Map([
  ['index.html', home(projects)],
  ['work/index.html', work(projects)],
  ['profile/index.html', profilePage()],
  ['skills/index.html', skills()],
  ['contact/index.html', contact()],
  ...projects.map((project, index) => [
    'work/' + project.id + '/index.html',
    study(project, projects[(index + 1) % projects.length], projects[(index + projects.length - 1) % projects.length], projects)
  ]),
]);
const pages = new Map([
  ...publicPages,
  ...Object.entries(legacy).map(([from, target]) => [from + 'index.html', redirect(target, from)]),
  ['404.html', notFound()]
]);

await rm(output, { recursive: true, force: true });
await cp(new URL('../public/', import.meta.url), output, { recursive: true });
for (const [file, bytes] of images) await writeFile(new URL('assets/' + file, output), bytes);
if (process.env.PORTFOLIO_LOCAL_CMS === '1') {
  await cp(new URL('../cms/admin/', import.meta.url), new URL('admin/', output), { recursive: true });
  await cp(new URL('../cms/projects.mjs', import.meta.url), new URL('projects.mjs', output));
}
for (const [name, html] of pages) {
  const file = new URL(name, output);
  await mkdir(new URL('./', file), { recursive: true });
  await writeFile(file, html);
}
const escapeXml = url => url.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
const entries = [...publicPages.keys()].map(name =>
  '  <url><loc>' + escapeXml(new URL(name.replace(/index[.]html$/, ''), origin).href) + '</loc></url>');
await writeFile(new URL('sitemap.xml', output), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, '</urlset>', ''
].join('\n'), 'utf8');
await writeFile(new URL('robots.txt', output), 'User-agent: *\nAllow: /\nSitemap: ' + origin + 'sitemap.xml\n');
await writeFile(new URL('.nojekyll', output), '');
console.log('Built ' + pages.size + ' pages in ' + fileURLToPath(output));
