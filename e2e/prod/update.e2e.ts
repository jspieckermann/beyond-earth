import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { DIST, startServer, waitForOfflineReady } from './sw';

/** Requirement "New versions arrive quietly": a published version is used from the next start, never during use. */

const RELEASE_MARK = '<p id="release-mark" hidden>next</p>';

/** Turns a copy of the build into the next version: a changed index.html and a new manifest of the service worker. */
function publishNextVersion(dir: string): void {
  const index = join(dir, 'index.html');
  writeFileSync(index, readFileSync(index, 'utf8').replace('<app-root></app-root>', `<app-root></app-root>${RELEASE_MARK}`));
  const cli = join(process.cwd(), 'node_modules', '@angular', 'service-worker', 'ngsw-config.js');
  execFileSync(process.execPath, [cli, relative(process.cwd(), dir), 'ngsw-config.json', '/']);
}

test.describe('updates', () => {
  test.setTimeout(180_000);

  test('the open page keeps its version; the next start uses the new one', async ({ browser }) => {
    const dir = mkdtempSync(join(tmpdir(), 'beyond-earth-update-'));
    cpSync(DIST, dir, { recursive: true });
    const server = await startServer(dir, 4312);
    const context = await browser.newContext({ baseURL: server.url, locale: 'de-DE', serviceWorkers: 'allow' });
    try {
      const open = await context.newPage();
      await open.goto('/');
      await waitForOfflineReady(open);
      await open.goto('/module/lichtgeschwindigkeit');
      await expect(open.getByRole('heading', { level: 1, name: 'Reisen mit Lichtgeschwindigkeit' })).toBeVisible();
      await open.evaluate(() => ((window as unknown as { stillHere: boolean }).stillHere = true));

      publishNextVersion(dir);

      await test.step('Next start uses the new version', async () => {
        // A start after the new version was published: the service worker finds it and uses it for later starts.
        await expect
          .poll(
            async () => {
              const next = await context.newPage();
              await next.goto('/');
              const found = await next.locator('#release-mark').count();
              await next.close();
              return found;
            },
            { timeout: 90_000, intervals: [1000, 2000, 3000] },
          )
          .toBe(1);
      });

      await test.step('Update during use', async () => {
        // The page that was open the whole time: never reloaded, still the old version, no update message.
        expect(await open.evaluate(() => (window as unknown as { stillHere?: boolean }).stillHere)).toBe(true);
        await expect(open.locator('#release-mark')).toHaveCount(0);
        await expect(open.getByRole('heading', { level: 1, name: 'Reisen mit Lichtgeschwindigkeit' })).toBeVisible();
        await expect(open.getByRole('dialog')).toHaveCount(0);
        await expect(open.getByRole('alert')).toHaveCount(0);
        await expect(open.getByText(/neue Version|Update|neu laden/i)).toHaveCount(0);
        // The module keeps working: going back to the sky inside the app.
        await open.getByRole('link', { name: 'Zurück zum Himmel' }).click();
        await expect(open.locator('button.star')).toHaveCount(6);
        await expect(open.locator('#release-mark')).toHaveCount(0);
      });
    } finally {
      await context.close();
      await server.stop();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
