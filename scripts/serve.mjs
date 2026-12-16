import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const allowed = new Map([
  ['/index.html', 'text/html'],
  ['/app.js', 'text/javascript'],
  ['/guide.js', 'text/javascript'],
  ['/styles.css', 'text/css'],
  ['/icon.svg', 'image/svg+xml'],
]);
const port = Number(process.env.PORT ?? 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new RangeError('Invalid PORT');

createServer(async (req, res) => {
  const path = req.url === '/' ? '/index.html' : req.url;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const type = allowed.get(path);
  if (!type) { res.writeHead(404).end(); return; }
  try {
    const data = await readFile(new URL('../public' + path, import.meta.url));
    res.writeHead(200, {
      'Content-Type': type + '; charset=utf-8',
      'Content-Length': data.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    }).end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(500).end();
  }
}).listen(port, '127.0.0.1', () => console.log('Preview: http://127.0.0.1:' + port));
