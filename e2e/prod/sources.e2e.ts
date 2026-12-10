import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Requirement "New versions arrive quietly": nothing in the app asks for or forces a reload to a new version. */

/** Every source file of the app, without tests. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      return sources(full);
    }
    return /\.(ts|html)$/.test(name) && !name.endsWith('.spec.ts') ? [full] : [];
  });
}

test('no source file uses SwUpdate, activateUpdate or location.reload', () => {
  const files = sources(join(process.cwd(), 'src', 'app'));
  expect(files.length).toBeGreaterThan(50);
  const offending = files.filter((f) => /SwUpdate|activateUpdate|location\.reload/.test(readFileSync(f, 'utf8')));
  expect(offending).toEqual([]);
});
