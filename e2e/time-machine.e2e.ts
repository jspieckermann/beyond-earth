import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const MODULE_URL = '/module/zeitmaschine';
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const birthName = (page: Page) => page.locator('app-birth-star .name').first();
const field = (page: Page) => page.getByLabel('Dein Geburtsjahr');

async function seed(page: Page, data: { birthYear?: number; night?: boolean }) {
  await page.addInitScript((d) => {
    if (d.birthYear) localStorage.setItem('be.birthYear', JSON.stringify(d.birthYear));
    if (d.night) localStorage.setItem('be.nightMode.v1', 'on');
  }, data);
}

async function open(page: Page) {
  await page.goto(MODULE_URL);
  await expect(page.getByRole('heading', { level: 1, name: 'Licht als Zeitmaschine' })).toBeFocused();
}

async function axe(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

test.describe('Modul D: Licht als Zeitmaschine', () => {
  test.setTimeout(90_000);

  test('opens with the entry, then the birth star and the light ladder', async ({ page }) => {
    await open(page);
    await expect(page).toHaveTitle('Licht als Zeitmaschine · Beyond Earth');
    await expect(page.getByText('„Wenn du einen Stern siehst, siehst du ihn nicht so, wie er jetzt ist. Du siehst ihn so, wie er früher war.“')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Dein Geburtsstern', 'Die Lichtleiste']);
    await expect(page.locator('app-light-ladder li.entry')).toHaveCount(17);
    await expect(page.getByText('„Weiter zurück kann niemand sehen.“')).toBeAttached();
  });

  test('finds Arktur for 1989, draws the life line and marks the module explored', async ({ page }) => {
    await open(page);
    await field(page).fill('1989');
    await page.keyboard.press('Enter');
    await expect(birthName(page)).toHaveText('Arktur');
    await expect(page.getByText('„Im Jahr deiner Geburt ist ein Lichtstrahl von Arktur aufgebrochen. Heute ist er angekommen.“')).toBeVisible();
    await expect(page.locator('app-birth-star [aria-live="polite"]')).toHaveText(
      'Im Jahr deiner Geburt ist ein Lichtstrahl von Arktur aufgebrochen. Heute ist er angekommen.',
    );
    await expect(page.locator('li.life')).toHaveText(/Dein Leben beginnt · 1989/);
    await expect(page.locator('li.entry.birth h3')).toHaveText('Arktur');
    await page.getByRole('link', { name: 'Zurück zum Himmel' }).click();
    await expect(page.getByRole('button', { name: 'Licht als Zeitmaschine', exact: true })).toHaveClass(/explored/);
  });

  test('marks the module explored by scrolling down to the Andromeda galaxy', async ({ page }) => {
    await open(page);
    await page.locator('li[data-id="andromeda"]').scrollIntoViewIfNeeded();
    await expect(page.locator('li[data-id="andromeda"] img')).toBeVisible();
    await page.getByRole('link', { name: 'Zurück zum Himmel' }).click();
    await expect(page.getByRole('button', { name: 'Licht als Zeitmaschine', exact: true })).toHaveClass(/explored/);
  });

  test('opens the reversal at Arktur and the birth-star card', async ({ page }) => {
    await seed(page, { birthYear: 1989 });
    await open(page);
    const reverse = page.locator('li[data-id="arktur"]').getByRole('button', { name: 'Und andersherum?' });
    await reverse.click();
    await expect(page.locator('#reversal-arktur')).toHaveText(/sähe die Erde von \d{4}\.“$/);
    await page.getByRole('button', { name: 'Bild teilen' }).click();
    await expect(page.getByRole('dialog', { name: 'Bild teilen' }).locator('img')).toHaveAttribute('alt', /Mein Geburtsstern: Arktur\./);
  });

  test('links to no other module, even with every fact sheet and reversal open', async ({ page }) => {
    await seed(page, { birthYear: 1989 });
    await open(page);
    for (const button of await page.locator('.reverse').all()) {
      await button.click();
    }
    const hrefs = await page.locator('main a[href]').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(['/']);
    await page.locator('.facts-opener').click();
    await expect(page.getByRole('heading', { name: 'Wie genau weiss man das?' })).toBeFocused();
    expect(await page.locator('app-fact-sheet a').count()).toBe(0);
  });

  test('has no horizontal scrolling on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await seed(page, { birthYear: 1989 });
    await open(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('keeps the birth star in view on wide screens', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'wide screens only');
    await seed(page, { birthYear: 1989 });
    await open(page);
    await page.locator('li[data-id="deneb"]').scrollIntoViewIfNeeded();
    await expect(page.locator('.facts-opener')).toBeInViewport();
  });

  test('scrolls the birth-star column to its end before it stays, also on a low window', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'wide screens only');
    await page.setViewportSize({ width: 1440, height: 600 });
    await seed(page, { birthYear: 1989 });
    await open(page);
    const column = page.locator('section.birth');
    const end = async () => (await column.boundingBox())!.y + (await column.boundingBox())!.height;
    expect(await column.evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThan(600);
    // Halfway down the ladder the column's end is already reached and stays in view.
    await page.locator('li[data-id="deneb"]').scrollIntoViewIfNeeded();
    expect(await end()).toBeLessThanOrEqual(600);
    await expect(page.locator('.facts-opener')).toBeInViewport();
  });

  test('has no axe violations without and with a birth year, with the facts open and in night mode', { tag: '@layout' }, async ({ page }) => {
    await open(page);
    expect(await axe(page)).toEqual([]);
    await field(page).fill('1989');
    await page.keyboard.press('Enter');
    await expect(birthName(page)).toHaveText('Arktur');
    expect(await axe(page)).toEqual([]);
    await page.locator('.facts-opener').click();
    expect(await axe(page)).toEqual([]);
  });

  test('has no axe violations in night mode', { tag: '@layout' }, async ({ page }) => {
    await seed(page, { birthYear: 1989, night: true });
    await open(page);
    await expect(page.locator('html')).toHaveClass(/night/);
    expect(await axe(page)).toEqual([]);
  });

  test('asks for no location and loads nothing from other servers', async ({ page }) => {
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
    await open(page);
    await field(page).fill('1989');
    await page.keyboard.press('Enter');
    await page.locator('li[data-id="cmb"]').scrollIntoViewIfNeeded();
    await expect(page.locator('li[data-id="cmb"] img')).toBeVisible();
    expect(foreign).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as { geo: number }).geo)).toBe(0);
  });
});
