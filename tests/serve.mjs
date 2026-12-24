// Serves www the way Cloudflare does: unknown paths get index.html.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};
// The open CORS header is what src/_headers does for the files other sites may load.
const send = (res, body, type) => res.writeHead(200, { 'content-type': type, 'access-control-allow-origin': '*' }).end(body);

createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname);
  if (path === '/__empty') return send(res, '<!doctype html><title>Kosong</title>', types['.html']); // stands in for someone else's site
  try {
    send(res, await readFile(join('www', path)), types[extname(path)] ?? 'application/octet-stream');
  } catch {
    const index = extname(path) ? undefined : await readFile('www/index.html').catch(() => undefined); // missing mid-build
    if (index) send(res, index, types['.html']);
    else res.writeHead(404).end();
  }
}).listen(Number(process.env.PORT ?? 4173), '127.0.0.1');
