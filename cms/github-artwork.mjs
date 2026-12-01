import { createHash } from 'node:crypto';

const repository = 'https://raw.githubusercontent.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/';
const maxBytes = 512 * 1024;
const captions = new Set(['Application screenshot', 'Official artwork', 'Concept artwork']);

function dimensions(buffer) {
  if (buffer.length < 30 || buffer.toString('ascii', 0, 4) !== 'RIFF'
      || buffer.toString('ascii', 8, 12) !== 'WEBP' || buffer.readUInt32LE(4) + 8 !== buffer.length) {
    throw new Error('Expected a complete WebP image.');
  }
  const kind = buffer.toString('ascii', 12, 16);
  if (kind === 'VP8X' && !(buffer[20] & 2)) {
    return [buffer.readUIntLE(24, 3) + 1, buffer.readUIntLE(27, 3) + 1];
  }
  if (kind === 'VP8L' && buffer[20] === 47) {
    const packed = buffer.readUInt32LE(21);
    return [(packed & 16383) + 1, ((packed >> 14) & 16383) + 1];
  }
  if (kind === 'VP8 ' && buffer.readUIntLE(23, 3) === 0x2a019d) {
    return [buffer.readUInt16LE(26) & 16383, buffer.readUInt16LE(28) & 16383];
  }
  throw new Error('Expected a still WebP image.');
}

async function download(url, fetcher) {
  const response = await fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(10000) });
  if (!response.ok || !response.body) throw new Error('Image fetch failed with HTTP ' + response.status);
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > maxBytes) throw new Error('Image exceeds 512 KiB.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export async function resolveProjectArtwork(projects, manifest, fetcher = fetch) {
  if (manifest?.version !== 1 || !Array.isArray(manifest.covers)) throw new Error('Expected a version 1 artwork manifest.');
  const ids = new Set(projects.map(project => project.id));
  const covers = new Map();
  const images = new Map();

  for (const entry of manifest.covers) {
    const { id, commit, file, sha256, caption, alt } = entry;
    if (!ids.has(id) || covers.has(id)
        || !/^[a-f0-9]{40}$/.test(commit) || !/^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/.test(file)
        || !/^[a-f0-9]{64}$/.test(sha256) || !captions.has(caption)
        || typeof alt !== 'string' || !alt.trim() || alt.length > 180) {
      throw new Error('Invalid or duplicate artwork entry: ' + id);
    }
    const bytes = await download(repository + commit + '/public/assets/' + file, fetcher);
    if (createHash('sha256').update(bytes).digest('hex') !== sha256) throw new Error('Artwork hash mismatch: ' + id);
    const [width, height] = dimensions(bytes);
    if (!width || !height || width > 1920 || height > 1440) throw new Error('Unsupported artwork dimensions: ' + id);
    const filename = 'github-cover-' + id + '-' + sha256.slice(0, 12) + '.webp';
    images.set(filename, bytes);
    covers.set(id, { file: filename, width, height, caption, alt: alt.trim() });
  }

  return { projects: projects.map(project => covers.has(project.id)
    ? { ...project, cover: covers.get(project.id) } : project), images };
}
