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
    await expect(page).toHaveTitle('Die Reise · Beyond Earth');
    await expect(heading(page)).toHaveText(FIRST);
    // One picture at a time; the carousel steps through the card's three pictures.
    const picture = page.locator('.pictures img');
    await expect(picture).toHaveCount(1);
    await expect(picture).toHaveAttribute('src', /a-erde-/);
    await expect(page.getByText('Bild 1 von 3')).toBeVisible();
    const next = page.getByRole('button', { name: 'Nächstes Bild' });
    await next.click();
    await next.click();
    await expect(picture).toHaveAttribute('src', /a-milchstrasse-/);
    await expect(page.getByText('Bild 3 von 3')).toBeVisible();
    await expect(next).toHaveAttribute('aria-disabled', 'true');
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
    await cards(page).getByRole('link', { name: 'Karte 5 von 7: Das Unsichtbare' }).click();
    await expect(page).toHaveURL(/\/reise\/das-unsichtbare$/);
    await heading(page).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page).toHaveURL(/\/reise\/zeitmaschine$/);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/\/reise\/augen-im-all$/);
    await expect(heading(page)).toHaveText('Die Augen im All');
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/\/reise\/heute-nacht$/);
    await page.getByRole('link', { name: 'Heute Nacht öffnen' }).click();
    // The page "Heute Nacht" itself, not the card at /reise/heute-nacht: else going back races the click.
    await expect(page).toHaveURL(/:\d+\/heute-nacht$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/reise\/heute-nacht$/);
    await page.getByRole('link', { name: 'Zum Himmel', exact: true }).click();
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

  test('shows the start and the Cosmic Cliffs of Modul F on card 6', async ({ page }) => {
    await page.goto('/reise/augen-im-all');
    await expect(heading(page)).toHaveText('Die Augen im All');
    await expect(page.locator('.pictures img').first()).toHaveAttribute('src', /\/de\/f-start-/);
    await expect(page.locator('.pictures img').first()).toHaveJSProperty('complete', true);
    expect(await page.locator('.pictures img').first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Nächstes Bild' }).click();
    await expect(page.locator('.pictures img').first()).toHaveAttribute('src', /\/de\/f-klippen-/);
    await page.getByRole('link', { name: 'Eintauchen' }).click();
    await expect(page).toHaveURL(/\/module\/augen-im-all$/);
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
    for (let i = 0; i < 6; i++) {
      await page.getByRole('link', { name: 'Weiter' }).click();
    }
    await expect(page).toHaveURL(/\/reise\/heute-nacht$/);
    expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(before);
    expect(foreign).toEqual([]);
  });

  test('has no axe violations on cards 1, 2, 6 and 7, by day and night, in English', { tag: '@layout' }, async ({ page }) => {
    for (const url of ['/reise', '/reise/lichtgeschwindigkeit', '/reise/augen-im-all', '/reise/heute-nacht']) {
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

  test('fits a card with several pictures on a small phone, with every control reachable', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/reise/zeitmaschine');
    await heading(page).waitFor();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    for (const control of [
      page.getByRole('link', { name: 'Eintauchen', exact: true }),
      page.getByRole('button', { name: 'Nächstes Bild' }),
      page.getByRole('link', { name: 'Zurück', exact: true }),
      page.getByRole('link', { name: 'Weiter', exact: true }),
    ]) {
      await control.scrollIntoViewIfNeeded();
      await expect(control).toBeInViewport();
    }
  });

  test('shows the picture at a reasonable size: beside the text on a phone without scrolling, right of it on a desktop', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/reise');
    const picture = page.locator('.pictures img');
    await expect(picture).toHaveJSProperty('complete', true);
    for (const target of [heading(page), picture, page.getByRole('link', { name: 'Eintauchen' }), page.getByRole('link', { name: 'Weiter' })]) {
      await expect(target).toBeInViewport({ ratio: 1 });
    }
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(844);
    const phone = await picture.boundingBox();
    expect(phone && phone.height <= 400 && phone.height >= 300).toBe(true);
    // Centred on the screen.
    expect(phone && Math.abs(phone.x + phone.width / 2 - 195)).toBeLessThan(2);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/reise');
    await expect(picture).toHaveCount(1);
    await expect(picture).toHaveAttribute('src', /a-erde-desktop/);
    // Measure the loaded picture, as on the phone above: before it loads it has no size of its own.
    await expect(picture).toHaveJSProperty('complete', true);
    const words = await page.locator('.words').boundingBox();
    const desk = await picture.boundingBox();
    expect(words && desk && desk.x >= words.x + words.width).toBe(true);
    expect(desk && desk.height <= 0.6 * 900 && desk.width >= 400).toBe(true);
  });
});
