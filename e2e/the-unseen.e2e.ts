import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const MODULE_URL = '/module/das-unsichtbare';
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function seed(page: Page, data: { night?: boolean; lang?: 'de' | 'en' }) {
  await page.addInitScript((d) => {
    if (d.night) localStorage.setItem('be.nightMode.v1', 'on');
    if (d.lang) localStorage.setItem('be.language.v1', d.lang);
  }, data);
}

async function open(page: Page, url = MODULE_URL) {
  await page.goto(url);
  await expect(page.getByRole('heading', { level: 1, name: 'Das Unsichtbare' })).toBeVisible();
}

async function axe(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

const viewSlider = (page: Page) => page.getByRole('slider', { name: 'Ansicht wählen' });

/** Moves the view slider to a view by its position (0 = Sichtbar). */
async function chooseView(page: Page, index: number) {
  await viewSlider(page).focus();
  await page.keyboard.press('Home');
  for (let i = 0; i < index; i++) await page.keyboard.press('ArrowRight');
}

test.describe('Modul E: Das Unsichtbare', () => {
  test.setTimeout(90_000);

  test('opens from the home screen with its title and focus on the heading', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Das Unsichtbare' }).click();
    await page.getByRole('region').getByRole('link', { name: 'Eintauchen' }).click();
    await expect(page).toHaveURL(/\/module\/das-unsichtbare$/);
    await expect(page).toHaveTitle('Das Unsichtbare · Beyond Earth');
    await expect(page.getByRole('heading', { level: 1, name: 'Das Unsichtbare' })).toBeFocused();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Ein Band, viele Lichter']);
  });

  test('switches the views with the keyboard and marks the module explored', async ({ page }) => {
    await open(page);
    const views = viewSlider(page);
    await expect(views).toHaveAttribute('aria-valuetext', 'Sichtbar');
    await views.focus();
    await page.keyboard.press('ArrowRight');
    await expect(views).toHaveAttribute('aria-valuetext', 'Nahes Infrarot');
    await expect(page.getByText('„Hinter dem Staub: Milliarden Sterne, die dein Auge nie sehen wird.“')).toBeVisible();
    await expect(page.getByRole('img', { name: /Der Staub verschwindet/ })).toBeVisible();
    await page.getByRole('link', { name: 'Zurück zum Himmel' }).click();
    await expect(page.locator('button.star[data-module="E"]')).toHaveClass(/explored/);
  });

  test('lands on the views from Modul A', async ({ page }) => {
    await page.goto(`${MODULE_URL}?teil=lichter`);
    await expect(page.getByRole('heading', { level: 2, name: 'Ein Band, viele Lichter' })).toBeFocused();
  });

  test('offers no "Bild teilen"', async ({ page }) => {
    await open(page);
    await chooseView(page, 3);
    await expect(viewSlider(page)).toHaveAttribute('aria-valuetext', 'Radio');
    await expect(page.getByRole('button', { name: 'Bild teilen' })).toHaveCount(0);
  });

  test('links to no other module, even with the fact sheet open', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Wie genau weiss man das?' }).click();
    await expect(page.getByRole('region', { name: 'Wie genau weiss man das?' })).toContainText('Karl Jansky');
    const hrefs = await page.locator('main a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs.every((h) => h === '/' || h === '/einstellungen')).toBe(true);
  });

  test('has no horizontal scrolling and shows the whole band on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(320);
    const picture = await page.locator('app-view-switcher .picture').boundingBox();
    expect(picture && picture.x >= 0 && picture.x + picture.width <= 320).toBe(true);
    // All five view names fit below the slider without overlapping.
    const ticks = await page.locator('app-view-switcher .tick').evaluateAll((ts) => ts.map((t) => t.getBoundingClientRect()));
    expect(ticks).toHaveLength(5);
    for (let i = 0; i < ticks.length; i++) {
      expect(ticks[i].left).toBeGreaterThanOrEqual(0);
      expect(ticks[i].right).toBeLessThanOrEqual(320);
      if (i > 0) expect(ticks[i].left).toBeGreaterThanOrEqual(ticks[i - 1].right - 1);
    }
  });

  test('has no axe violations with the visible view, with gamma and with the facts open, by day and night, in English', { tag: '@layout' }, async ({ page }) => {
    await open(page);
    expect(await axe(page)).toEqual([]);
    await chooseView(page, 4);
    expect(await axe(page)).toEqual([]);
    await page.getByRole('button', { name: 'Wie genau weiss man das?' }).click();
    expect(await axe(page)).toEqual([]);

    await seed(page, { night: true, lang: 'en' });
    await page.goto(MODULE_URL);
    await expect(page.getByRole('heading', { level: 1, name: 'The unseen' })).toBeVisible();
    expect(await axe(page)).toEqual([]);
  });

  test('asks for no location, loads nothing from other servers and changes nothing by itself', async ({ page }) => {
    const foreign: string[] = [];
    page.on('request', (r) => {
      const url = new URL(r.url());
      if (!['localhost', '127.0.0.1'].includes(url.hostname) && !url.protocol.startsWith('data') && !url.protocol.startsWith('blob')) {
        foreign.push(r.url());
      }
    });
    await page.addInitScript(() => {
      (window as unknown as { geo: number }).geo = 0;
      navigator.geolocation.getCurrentPosition = () => (window as unknown as { geo: number }).geo++;
    });
    await page.clock.install();
    await open(page);
    const before = await page.locator('main').innerText();
    await page.clock.runFor(120_000);
    expect(await page.locator('main').innerText()).toBe(before);
    for (let i = 1; i < 5; i++) {
      await chooseView(page, i);
    }
    await page.locator('.facts-opener').scrollIntoViewIfNeeded();
    expect(foreign).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as { geo: number }).geo)).toBe(0);
  });
});
