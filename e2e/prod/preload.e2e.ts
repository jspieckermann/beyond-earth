import { Browser, Page, expect, test } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DIST } from './sw';

/**
 * Requirement "Module code is loaded ahead of time". The service worker is blocked here, so every request seen is one
 * the page itself makes (as on a first visit, before anything is stored for offline use).
 */

/** The chunks of the lazy routes: the dynamic imports of the main bundle. */
function routeChunks(): string[] {
  const main = readdirSync(DIST).find((f) => /^main-.*\.js$/.test(f));
  const source = readFileSync(join(DIST, main ?? ''), 'utf8');
  return [...new Set([...source.matchAll(/import\(["'`]\.\/(chunk-[\w-]+\.js)["'`]\)/g)].map((m) => m[1]))];
}

/** A fresh page without a service worker that records the chunk files it requests. */
async function recordingPage(browser: Browser): Promise<{ page: Page; requested: string[] }> {
  const context = await browser.newContext({ serviceWorkers: 'block', locale: 'de-DE' });
  const page = await context.newPage();
  const requested: string[] = [];
  page.on('request', (r) => {
    const file = new URL(r.url()).pathname.slice(1);
    if (/^chunk-.*\.js$/.test(file)) {
      requested.push(file);
    }
  });
  return { page, requested };
}

test.describe('preloading', () => {
  const chunks = routeChunks();

  test('the build has one lazy chunk per page', () => {
    expect(chunks.length).toBeGreaterThanOrEqual(10);
  });

  test('Preloading after the home screen, then opening a module without loading code', async ({ browser }) => {
    const { page, requested } = await recordingPage(browser);
    await page.goto('/');
    await expect(page.locator('button.star')).toHaveCount(6);
    await expect.poll(() => chunks.filter((c) => !requested.includes(c)), { timeout: 15_000 }).toEqual([]);

    // Preloading has started; wait until it has finished, including the shared chunks the pages import.
    await page.waitForLoadState('networkidle');

    // Opening a module after preloading requests no code.
    requested.length = 0;
    await page.getByRole('button', { name: 'Reisen mit Lichtgeschwindigkeit', exact: true }).click();
    await page.getByRole('region').getByRole('link', { name: 'Eintauchen' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Reisen mit Lichtgeschwindigkeit' })).toBeVisible();
    expect(requested).toEqual([]);
    await page.context().close();
  });

  test('First page not delayed: a module opened directly loads no other page first', async ({ browser }) => {
    const { page, requested } = await recordingPage(browser);
    // The moment the heading appears is taken in the page itself: the test may notice it later, when preloading
    // has already begun.
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        if ([...document.querySelectorAll('h1')].some((h) => h.textContent?.includes('Licht als Zeitmaschine'))) {
          (window as unknown as { headingAt: number }).headingAt = performance.now();
          observer.disconnect();
        }
      }).observe(document, { childList: true, subtree: true, characterData: true });
    });
    await page.goto('/module/zeitmaschine');
    await expect(page.getByRole('heading', { level: 1, name: 'Licht als Zeitmaschine' })).toBeVisible();
    const pagesBefore = await page.evaluate((routeChunks) => {
      const headingAt = (window as unknown as { headingAt: number }).headingAt;
      return performance
        .getEntriesByType('resource')
        .filter((e) => e.startTime < headingAt)
        .map((e) => new URL(e.name).pathname.slice(1))
        .filter((file) => routeChunks.includes(file));
    }, chunks);
    expect(pagesBefore).toHaveLength(1);
    // Afterwards the other pages follow in the background.
    await expect.poll(() => chunks.filter((c) => !requested.includes(c)), { timeout: 15_000 }).toEqual([]);
    await page.context().close();
  });
});
