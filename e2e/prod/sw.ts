import { Page, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { join } from 'node:path';

/** The production build, written by the web server command of playwright.prod.config.ts. */
export const DIST = join(process.cwd(), 'dist', 'beyond-earth', 'browser');

/**
 * A server of its own for a test (scripts/serve-dist.mjs in a child process), so the test can take the network away
 * for real by stopping it: emulated offline mode does not reliably reach the service worker's own requests.
 */
export async function startServer(root: string, port: number): Promise<{ url: string; stop: () => Promise<void> }> {
  const child = spawn(process.execPath, [join(process.cwd(), 'scripts', 'serve-dist.mjs'), String(port), root], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise<void>((ready, fail) => {
    child.stdout.on('data', (chunk: Buffer) => chunk.toString().includes('Serving') && ready());
    child.once('exit', (code) => fail(new Error(`serve-dist exited with ${code}`)));
  });
  return {
    url: `http://localhost:${port}`,
    stop: () =>
      new Promise<void>((done) => {
        if (child.exitCode !== null || child.signalCode !== null) {
          done();
          return;
        }
        child.once('exit', () => done());
        child.kill();
      }),
  };
}

/**
 * Waits until the service worker controls the page and has stored every file of the `app` group of the version it
 * serves (the app shell and the code of every module).
 */
export async function waitForOfflineReady(page: Page): Promise<void> {
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, undefined, { timeout: 60_000 });
  await page.waitForFunction(
    async () => {
      const manifest = await (await fetch(`/ngsw.json?ngsw-bypass=true&t=${Date.now()}`)).json();
      const app: string[] = manifest.assetGroups.find((g: { name: string }) => g.name === 'app').urls;
      const stored = new Set<string>();
      for (const key of await caches.keys()) {
        for (const request of await (await caches.open(key)).keys()) {
          stored.add(new URL(request.url).pathname);
        }
      }
      return app.every((url) => stored.has(url));
    },
    undefined,
    { timeout: 90_000, polling: 1000 },
  );
}

/** Whether a picture on the page has loaded with real pixels. */
export async function expectPictureLoaded(page: Page, selector: string): Promise<void> {
  const img = page.locator(selector).first();
  await expect(img).toHaveJSProperty('complete', true);
  expect(await img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
}
