import { expect, test } from '@playwright/test';
import { DIST, expectPictureLoaded, startServer, waitForOfflineReady } from './sw';

/** Requirement "The app starts and opens every module offline", against the production build with its service worker. */

test.describe('offline', () => {
  test.setTimeout(240_000);

  test('after one visit the app and every module open without a network', async ({ browser }) => {
    const server = await startServer(DIST, 4311);
    const context = await browser.newContext({ baseURL: server.url, locale: 'de-DE', serviceWorkers: 'allow' });
    const page = await context.newPage();
    try {
      // One visit with a connection: the home screen, then one gallery picture.
      await page.goto('/');
      await expect(page.locator('button.star')).toHaveCount(6);
      await waitForOfflineReady(page);
      await page.goto('/module/augen-im-all/1');
      await expectPictureLoaded(page, '.frame img');

      // The network goes away: the server is closed, and the browser is offline too.
      await server.stop();
      await context.setOffline(true);

      await test.step('Offline start', async () => {
        await page.goto('/');
        await expect(page.getByRole('heading', { level: 1, name: 'Die Milchstrasse erleben' })).toBeAttached();
        await expect(page.locator('button.star')).toHaveCount(6);
      });

      await test.step('Module never opened before', async () => {
        await page.goto('/module/lichtgeschwindigkeit');
        await expect(page.getByRole('heading', { level: 1, name: 'Reisen mit Lichtgeschwindigkeit' })).toBeVisible();
      });

      await test.step('Deep link offline', async () => {
        const fresh = await context.newPage();
        await fresh.goto('/module/zeitmaschine');
        await expect(fresh.getByRole('heading', { level: 1, name: 'Licht als Zeitmaschine' })).toBeVisible();
        await fresh.close();
      });

      await test.step('Place search offline', async () => {
        await page.goto('/heute-nacht');
        await page.getByRole('combobox', { name: 'Stadt oder Ort suchen' }).fill('Berlin');
        await expect(page.getByRole('option', { name: /^Berlin/ }).first()).toBeVisible();
      });

      await test.step('Picture seen before', async () => {
        await page.goto('/module/augen-im-all/1');
        await expectPictureLoaded(page, '.frame img');
      });
    } finally {
      await context.close();
      await server.stop().catch(() => undefined);
    }
  });
});
