// Serves dist/ on this computer the way Vercel does: clean addresses, the headers of vercel.json, middleware.js in front.
//   node tools/serve.mjs [port]
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import door, { config } from '../middleware.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), DIST = join(ROOT, 'dist'), port = Number(process.argv[2] || 3000);
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', xml: 'application/xml', txt: 'text/plain', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', ico: 'image/x-icon', mp4: 'video/mp4', woff2: 'font/woff2', webmanifest: 'application/manifest+json', zip: 'application/zip' };
const rules = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8')).headers.map((r) => [new RegExp(`^${r.source}$`), r.headers]);
const guarded = (p) => config.matcher.some((m) => (m.endsWith('/:path*') ? p.startsWith(m.slice(0, -6)) : p === m));

createServer(async (req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0]), extra = {};
  for (const [re, list] of rules) if (re.test(path)) for (const h of list) extra[h.key.toLowerCase()] = h.value;
  if (guarded(path)) {
    const body = await new Promise((ok) => { const b = []; req.on('data', (c) => b.push(c)); req.on('end', () => ok(Buffer.concat(b))); });
    const answer = await door(new Request(`http://localhost:${port}${req.url}`, { method: req.method, headers: Object.entries(req.headers).filter(([k]) => !k.startsWith(':')).map(([k, v]) => [k, String(v)]), body: req.method === 'POST' ? body : undefined }));
    if (!answer.headers.get('x-middleware-next')) { res.writeHead(answer.status, { ...extra, ...Object.fromEntries(answer.headers) }); res.end(await answer.text()); return; }
    answer.headers.forEach((v, k) => { if (k !== 'x-middleware-next') extra[k] = v; });
  }
  let file = normalize(join(DIST, path));
  if (!file.startsWith(DIST)) { res.writeHead(400); res.end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file) && existsSync(`${file.replace(/\/$/, '')}.html`)) file = `${file.replace(/\/$/, '')}.html`;
  let status = 200;
  if (!existsSync(file)) { status = 404; file = join(DIST, '404.html'); }
  const { size } = statSync(file), type = TYPES[file.split('.').pop()] || 'application/octet-stream', range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (range && status === 200) {
    const a = range[1] ? Number(range[1]) : size - Number(range[2]), b = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    res.writeHead(206, { ...extra, 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 });
    createReadStream(file, { start: a, end: b }).pipe(res); return;
  }
  res.writeHead(status, { ...extra, 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size });
  createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
