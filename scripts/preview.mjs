import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist', import.meta.url));
const base = (process.env.BASE_PATH ?? '/Muhammad_Irfan_Waseem_Portfolio/').replace(/\/$/, '');
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.pdf':'application/pdf', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.xml':'application/xml', '.txt':'text/plain; charset=utf-8' };
const port = Number(process.env.PORTFOLIO_PREVIEW_PORT || 8179);
const missing = await readFile(resolve(root, '404.html'));
createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
    if (base && (pathname === '/' || pathname === base)) {
      response.writeHead(302, { location: base + '/' }).end();
      return;
    }
    if (!pathname.startsWith(base + '/')) throw new Error('Outside project');
    const suffix = pathname.slice(base.length);
    if (!suffix.endsWith('/') && !extname(suffix)) {
      response.writeHead(308, { location: pathname + '/' }).end();
      return;
    }
    const relativePath = suffix.endsWith('/') ? suffix + 'index.html' : suffix;
    const file = resolve(root, '.' + relativePath);
    if (!file.startsWith(root + sep)) throw new Error('Outside project');
    const data = await readFile(file);
    response.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' }).end(request.method === 'HEAD' ? undefined : data);
  } catch {
    response.writeHead(404, { 'content-type': mime['.html'] }).end(request.method === 'HEAD' ? undefined : missing);
  }
}).listen(port, '127.0.0.1', () => console.log('Preview http://127.0.0.1:' + port + base + '/'));
