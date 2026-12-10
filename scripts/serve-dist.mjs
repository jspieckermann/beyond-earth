#!/usr/bin/env node
/**
 * A small static server for the production build, used by the e2e tests in e2e/prod (playwright.prod.config.ts).
 * Addresses without a file extension get index.html, like the single-page-application mode of the Cloudflare deployment
 * (wrangler.jsonc). Unknown files with an extension get 404, so that a test notices a missing file. Nothing is cached, so
 * the tests see every change.
 *
 *   node scripts/serve-dist.mjs [port = 4310] [folder = dist/beyond-earth/browser]
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

/** The file for a request path inside `root`, or null when there is none. */
export function resolveFile(root, urlPath) {
  const path = decodeURIComponent(urlPath.split('?')[0]);
  const file = normalize(join(root, path));
  if (file !== root && !file.startsWith(root + sep)) {
    return null;
  }
  if (existsSync(file) && statSync(file).isFile()) {
    return file;
  }
  // The app's own addresses (no extension in the last segment) are answered with index.html.
  return extname(path) === '' ? join(root, 'index.html') : null;
}

/** Starts the server; resolves with the running http.Server. */
export function serve(root, port) {
  const base = resolve(root);
  const server = createServer((req, res) => {
    const file = resolveFile(base, req.url ?? '/');
    if (!file) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(port, () => done(server)));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 4310);
  const root = process.argv[3] ?? 'dist/beyond-earth/browser';
  await serve(root, port);
  console.log(`Serving ${root} at http://localhost:${port}`);
}
