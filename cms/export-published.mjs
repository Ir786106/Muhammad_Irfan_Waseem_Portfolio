import { readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { applyPublishedSnapshot, loadPublishedSnapshot } from './published.mjs';

const { values } = parseArgs({ options: {
  project: { type: 'string' },
  emulator: { type: 'boolean' },
  out: { type: 'string' }
}});
if (!values.out || (!values.emulator && !values.project) || (values.emulator && values.project)) {
  throw new Error('Use --out FILE with either --emulator or --project PROJECT_ID.');
}
const snapshot = await loadPublishedSnapshot({
  projectId: values.emulator ? 'demo-portfolio-cms' : values.project,
  emulator: values.emulator
});
const baseline = JSON.parse(await readFile(new URL('../src/projects.json', import.meta.url), 'utf8'));
applyPublishedSnapshot(baseline, snapshot);
await writeFile(values.out, JSON.stringify(snapshot, null, 2) + '\n', { flag: 'wx' });
console.log('Exported ' + snapshot.projects.length + ' published project records to ' + values.out);
