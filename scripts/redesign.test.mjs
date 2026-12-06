import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { home, study } from '../src/pages.mjs';
import { profile } from '../src/profile.mjs';

const projects = JSON.parse(await readFile(new URL('../src/projects.json', import.meta.url), 'utf8'));
const page = home(projects);

test('Home delivers its full-bleed scene and profile as static HTML', async () => {
  assert.match(page, /class="hero" data-scene/);
  assert.match(page, /class="seated-scene" aria-hidden="true"[\s\S]*?assets\/hero-ledge.webp[\s\S]*?data-character/);
  assert.match(page, /<h1 id="hero-title">Building software that/);
  assert.match(page, /href="\.[/]#experience"/);
  assert.match(page, /href="\.[/]skills[/]"/);
  assert.match(page, /href="\.[/]profile[/]"/);
  assert.match(page, /href="\.[/]contact[/]"/);
  assert.ok(page.includes(profile.name));
  assert.match(page, /id="about"[\s\S]+assets\/about-portrait.webp/);
  assert.equal((page.match(/class="project-row"/g) || []).length, projects.filter(project => !project.additional).length);
  for (const match of page.matchAll(/(?:srcset|src)="\.\/(assets\/[^"]+)"/g)) {
    for (const candidate of match[1].split(',')) {
      const asset = candidate.trim().split(/\s+/)[0].replace(/^\.\//, '');
      await access(new URL('../public/' + asset, import.meta.url));
    }
  }
  assert.doesNotMatch(page, /dusk\.svg|traveler\.svg|source-assets/);
});

test('Food Fight case study exposes release destinations and correctly labeled evidence', () => {
  const project = projects.find(item => item.id === 'food-fight');
  const page = study(project, projects[1]);
  assert.match(page, /Official release artwork/);
  assert.match(page, /Official architecture illustration/);
  assert.equal(project.downloads.length, 2);
  for (const item of project.downloads) assert.ok(page.includes(item.href));
});


test('Every project has a clickable cover, a story and ordered navigation', () => {
  for (const [index, project] of projects.entries()) {
    const next = projects[(index + 1) % projects.length];
    const html = study(project, next);
    assert.ok(page.includes('href="./work/' + project.id + '/" aria-label="Read the '));
    assert.match(html, /id="overview"[\s\S]+id="workflow"[\s\S]+id="engineering"[\s\S]+id="verification"/);
    assert.ok(html.includes('href="../' + next.id + '/"'));
    assert.doesNotMatch(html, />undefined</);
  }
});

test('Every featured case study exposes evidence and ordered navigation', () => {
  const featured = projects.filter(project => !project.additional);
  for (const [index, project] of featured.entries()) {
    const next = featured[(index + 1) % featured.length];
    const previous = featured[(index + featured.length - 1) % featured.length];
    const html = study(project, next, previous);
    assert.ok(project.dataModel && project.integration && project.technicalSource);
    assert.match(html, /Data model and integrations/);
    assert.match(html, /Case study navigation/);
    assert.match(html, /aria-label="In this case study"/);
    assert.match(html, /id="verification"/);
    assert.ok(html.includes('href="../' + previous.id + '/"'));
    assert.ok(html.includes('href="../' + next.id + '/"'));
  }
});

test('Featured work links to source-backed engineering evidence on each study', () => {
  const featured = projects.filter(project => !project.additional);
  for (const [index, project] of featured.entries()) {
    assert.ok(page.includes('work/' + project.id + '/#engineering"'));
    const studyHtml = study(project, featured[(index + 1) % featured.length]);
    assert.match(studyHtml, /id="engineering"/);
    assert.match(studyHtml, /Source-based diagram/);
    assert.equal(project.proof.layers.length, 3);
    assert.ok(project.proof.verification);
    for (const reference of project.proof.references) {
      assert.match(reference.href, /^https:\/\/github\.com\/Ir786106\/[^/]+\/blob\/[a-f0-9]{40}\//);
      assert.ok(studyHtml.includes(reference.href));
    }
  }
});

test('Home exposes experience dates and an explicitly labeled email-draft form', () => {
  for (const entry of profile.experience) {
    assert.ok(page.includes(entry.title));
    assert.ok(page.includes(entry.dates));
  }
  assert.match(page, /<form class="inquiry" data-inquiry/);
  assert.match(page, /type="email" autocomplete="email" required/);
  assert.match(page, /Open email draft/);
  assert.match(page, /data-inquiry-copy>Copy inquiry/);
  assert.match(page, /data-inquiry-manual hidden/);
  assert.equal((page.match(/<footer\b/g) || []).length, 1);
});

test('Inquiry copy keeps the entered text available when clipboard access fails', async () => {
  const { runInNewContext } = await import('node:vm');
  const source = await readFile(new URL('../public/site.mjs', import.meta.url), 'utf8');
  const handlers = new Map();
  const name = { value: 'QA Visitor', setCustomValidity() {} };
  const subject = { value: 'Project discussion', setCustomValidity() {} };
  const message = { value: 'A genuine local test inquiry.', setCustomValidity() {} };
  const feedback = { textContent: '' };
  const draft = { value: '', focus() {}, select() {} };
  const manual = { hidden: true, querySelector: () => draft };
  const button = { addEventListener: (_, callback) => handlers.set('copy', callback) };
  const selectors = new Map([
    ['[data-inquiry-status]', feedback], ['[data-inquiry-manual]', manual], ['[data-inquiry-copy]', button]
  ]);
  let valid = false;
  const form = {
    elements: { name, subject, message }, dataset: { email: 'portfolio@example.com' },
    reportValidity: () => valid, querySelector: selector => selectors.get(selector),
    addEventListener: (event, callback) => handlers.set(event, callback)
  };
  let copied, deny = false;
  runInNewContext(source.slice(source.indexOf("const inquiry =")), {
    document: { querySelector: () => form },
    navigator: { clipboard: { async writeText(text) {
      if (deny) throw new Error('Clipboard denied');
      copied = text;
    } } },
    FormData: class { get(field) {
      return { name: name.value, email: 'visitor@example.com', type: 'Collaboration' }[field];
    } }
  });
  await handlers.get('copy')();
  assert.equal(copied, undefined);
  valid = true;
  await handlers.get('copy')();
  assert.match(copied, /Subject: Collaboration — Project discussion/);
  assert.ok(copied.includes(message.value));
  assert.equal(feedback.textContent, 'Inquiry copied.');
  deny = true;
  await handlers.get('copy')();
  assert.equal(manual.hidden, false);
  assert.equal(draft.value, copied);
});
