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
const send = (res, body, type) => res.writeHead(200, { 'content-type': type }).end(body);

createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname);
  try {
    send(res, await readFile(join('www', path)), types[extname(path)] ?? 'application/octet-stream');
  } catch {
    if (extname(path)) res.writeHead(404).end();
    else send(res, await readFile('www/index.html'), types['.html']);
  }
}).listen(Number(process.env.PORT ?? 4173), '127.0.0.1');
