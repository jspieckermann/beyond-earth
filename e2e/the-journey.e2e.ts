import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const FIRST = 'Die Reise nach draussen';

async function seed(page: Page, data: { night?: boolean; lang?: 'de' | 'en'; explored?: string[] }) {
  await page.addInitScript((d) => {
    if (d.night) localStorage.setItem('be.nightMode.v1', 'on');
    if (d.lang) localStorage.setItem('be.language.v1', d.lang);
    if (d.explored) localStorage.setItem('be.explored.v4', JSON.stringify(d.explored));
  }, data);
}

async function axe(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const cards = (page: Page) => page.getByRole('navigation', { name: 'Karten der Reise' }).first();

test.describe('Die Reise', () => {
  test.setTimeout(90_000);

  test('starts from the home screen with the card of Modul A and turns to card 2', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Die Reise', exact: true }).click();
    await expect(page).toHaveURL(/\/reise$/);
    await expect(page).toHaveTitle('Die Reise · Die Milchstrasse erleben');
    await expect(heading(page)).toHaveText(FIRST);
    await expect(page.locator('.pictures img')).toHaveCount(3);
    await page.getByRole('link', { name: 'Weiter' }).click();
    await expect(page).toHaveURL(/\/reise\/lichtgeschwindigkeit$/);
    await expect(heading(page)).toHaveText('Reisen mit Lichtgeschwindigkeit');
    await expect(heading(page)).toBeFocused();
  });

  test('dives into a module and comes back to its card with the browser', async ({ page }) => {
    await page.goto('/reise/lichtgeschwindigkeit');
    await page.getByRole('link', { name: 'Eintauchen' }).click();
    await expect(page).toHaveURL(/\/module\/lichtgeschwindigkeit$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/reise\/lichtgeschwindigkeit$/);
    await expect(heading(page)).toHaveText('Reisen mit Lichtgeschwindigkeit');
  });

  test('turns cards with dots, arrow keys and the buttons', async ({ page }) => {
    await page.goto('/reise/lichtgeschwindigkeit');
    await cards(page).getByRole('link', { name: 'Karte 5 von 6: Das Unsichtbare' }).click();
    await expect(page).toHaveURL(/\/reise\/das-unsichtbare$/);
    await heading(page).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page).toHaveURL(/\/reise\/zeitmaschine$/);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/\/reise\/heute-nacht$/);
    await page.getByRole('link', { name: 'Heute Nacht öffnen' }).click();
    await expect(page).toHaveURL(/\/heute-nacht$/);
    await page.goBack();
    await page.getByRole('link', { name: 'Zum Himmel' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('shows the English pictures after switching the language', async ({ page }) => {
    await seed(page, { lang: 'en' });
    await page.goto('/reise/das-unsichtbare');
    await expect(heading(page)).toHaveText('The unseen');
    await expect(page.locator('.pictures img').first()).toHaveAttribute('src', /\/en\/e-sichtbar-/);
    await expect(page.locator('.pictures img').first()).toHaveJSProperty('complete', true);
    expect(await page.locator('.pictures img').first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  });

  test('marks an explored module', async ({ page }) => {
    await seed(page, { explored: ['B'] });
    await page.goto('/reise/lichtgeschwindigkeit');
    await expect(page.getByText('Schon vertieft')).toBeVisible();
    await page.goto('/reise');
    await expect(page.getByText('Schon vertieft')).toHaveCount(0);
  });

  test('stores nothing, loads nothing from other servers and moves on only when asked', async ({ page }) => {
    const foreign: string[] = [];
    page.on('request', (r) => {
      const url = new URL(r.url());
      if (!['localhost', '127.0.0.1'].includes(url.hostname) && !url.protocol.startsWith('data') && !url.protocol.startsWith('blob')) {
        foreign.push(r.url());
      }
    });
    await page.clock.install();
    await page.goto('/reise');
    await expect(heading(page)).toHaveText(FIRST);
    const before = await page.evaluate(() => Object.keys(localStorage).sort());
    await page.clock.runFor(120_000);
    await expect(page).toHaveURL(/\/reise$/);
    for (let i = 0; i < 5; i++) {
      await page.getByRole('link', { name: 'Weiter' }).click();
    }
    await expect(page).toHaveURL(/\/reise\/heute-nacht$/);
    expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(before);
    expect(foreign).toEqual([]);
  });

  test('has no axe violations on cards 1, 2 and 6, by day and night, in English', async ({ page }) => {
    for (const url of ['/reise', '/reise/lichtgeschwindigkeit', '/reise/heute-nacht']) {
      await page.goto(url);
      await heading(page).waitFor();
      expect(await axe(page), url).toEqual([]);
    }
    await seed(page, { night: true, lang: 'en' });
    await page.goto('/reise/lichtgeschwindigkeit');
    await expect(heading(page)).toHaveText('Travelling at the speed of light');
    expect(await axe(page)).toEqual([]);
  });

  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [834, 1194],
    [1440, 900],
  ] as const) {
    test(`fits at ${width} × ${height} px with every control reachable`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/reise/lichtgeschwindigkeit');
      await heading(page).waitFor();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      for (const name of ['Eintauchen', 'Zurück', 'Weiter']) {
        const control = page.getByRole('link', { name, exact: true });
        await control.scrollIntoViewIfNeeded();
        await expect(control).toBeInViewport();
      }
      if (width === 1440) {
        await page.goto('/reise/lichtgeschwindigkeit');
        const words = await page.locator('.words').boundingBox();
        const picture = await page.locator('.pictures').boundingBox();
        expect(words && picture && picture.x >= words.x + words.width).toBe(true);
      }
    });
  }
});
