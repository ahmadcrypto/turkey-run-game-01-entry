// Turkey Run — Escape Thanksgiving
// serve.ts — a tiny static file server for local play-testing. Serves game/
// at http://127.0.0.1:8080 so the game can be played and screenshotted in a
// desktop browser exactly as the judges will serve it. Standard library only.

import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const root = join(process.cwd(), 'game');
const types: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const filePath = join(root, normalize(urlPath).replace(/^(\.\.[/\\])+/, ''));
  if (!filePath.startsWith(root) || !existsSync(filePath) || !statSync(filePath).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': types[extname(filePath)] ?? 'application/octet-stream' });
  res.end(readFileSync(filePath));
});

server.on('error', (error) => {
  console.error('Serve failed:', error.message);
  process.exit(1);
});
server.listen(8080, '127.0.0.1', () => {
  console.log('Serving game/ at http://127.0.0.1:8080');
});
