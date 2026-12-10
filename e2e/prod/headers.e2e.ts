import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Requirement "Bundled pictures are cached between visits": the Cloudflare Workers (static assets) rules in `public/_headers`. */

const PUBLIC = join(process.cwd(), 'public');

interface Rule {
  readonly path: string;
  readonly headers: readonly (readonly [string, string])[];
}

/** The rules of a `_headers` file: a path line, then indented `Name: value` lines. */
function parseHeaders(text: string): Rule[] {
  const rules: { path: string; headers: [string, string][] }[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) {
      continue;
    }
    if (/^\S/.test(line)) {
      rules.push({ path: line.trim(), headers: [] });
      continue;
    }
    const colon = line.indexOf(':');
    rules.at(-1)?.headers.push([line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim()]);
  }
  return rules;
}

/** Whether a Cloudflare path pattern matches a path: `*` matches any characters, including `/`. */
function matches(pattern: string, path: string): boolean {
  const regex = new RegExp(`^${pattern.split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`);
  return regex.test(path);
}

/** All values of a header that apply to a path, from every matching rule. */
function headerValues(rules: readonly Rule[], path: string, name: string): string[] {
  return rules.filter((r) => matches(r.path, path)).flatMap((r) => r.headers.filter(([n]) => n === name).map(([, v]) => v));
}

const rules = parseHeaders(readFileSync(join(PUBLIC, '_headers'), 'utf8'));
const cacheControl = (path: string) => headerValues(rules, path, 'cache-control');

/** Top-level folders of `public/` that hold `.webp` pictures, at any depth. */
function pictureFolders(): string[] {
  const hasWebp = (dir: string): boolean =>
    readdirSync(dir).some((name) => {
      const full = join(dir, name);
      return statSync(full).isDirectory() ? hasWebp(full) : name.endsWith('.webp');
    });
  return readdirSync(PUBLIC).filter((name) => statSync(join(PUBLIC, name)).isDirectory() && hasWebp(join(PUBLIC, name)));
}

test.describe('cache headers', () => {
  test('Picture headers: every picture folder is cached for a week with stale-while-revalidate', () => {
    const folders = pictureFolders();
    expect(folders).toEqual(expect.arrayContaining(['eyes', 'journey', 'the-journey', 'tonight', 'unseen']));
    for (const path of [...folders.map((f) => `/${f}/some/picture-1280.webp`), '/eyes/img/hubble-krebsnebel-1280.webp', '/journey/tex/mars-1024.webp', '/icon-192.png']) {
      const values = cacheControl(path);
      expect(values, path).toHaveLength(1);
      const maxAge = Number(/max-age=(\d+)/.exec(values[0])?.[1]);
      expect(maxAge, path).toBeGreaterThanOrEqual(604800);
      expect(values[0], path).toContain('stale-while-revalidate');
      expect(values[0], path).not.toContain('immutable');
    }
  });

  test('Start document stays fresh: index, manifest and service worker files ask the server', () => {
    for (const path of ['/', '/index.html', '/manifest.webmanifest', '/ngsw.json', '/ngsw-worker.js']) {
      const values = cacheControl(path);
      expect(values, path).toEqual(['no-cache']);
    }
    // Addresses of the app are answered with index.html and keep the default, which also asks the server.
    expect(cacheControl('/module/zeitmaschine')).toEqual([]);
  });

  test('Hashed code unchanged: scripts and styles are immutable for a year', () => {
    for (const path of ['/main-ABC123.js', '/chunk-XYZ.js', '/styles-ABC.css', '/polyfills-ABC.js']) {
      expect(cacheControl(path), path).toEqual(['public, max-age=31536000, immutable']);
    }
  });

  test('no path gets two Cache-Control values, and the catch-all sets none', () => {
    expect(rules.find((r) => r.path === '/*')?.headers.map(([n]) => n)).not.toContain('cache-control');
    for (const rule of rules) {
      const sample = rule.path.replaceAll('*', 'x');
      expect(cacheControl(sample).length, sample).toBeLessThanOrEqual(1);
    }
  });
});
