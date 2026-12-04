import AxeBuilder from '@axe-core/playwright';
import { Page, expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Opens the app with English chosen on this device. */
async function inEnglish(page: Page, url: string): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('be.language.v1', 'en'));
  await page.goto(url);
}

async function expectNoAxeViolations(page: Page): Promise<void> {
  const scan = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(scan.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

test.describe('English', () => {
  test.setTimeout(90_000);

  test('a first visit with an English browser shows the home screen in English', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-US' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('Beyond Earth');
    await expect(page.getByRole('heading', { level: 1, name: 'Experience the Milky Way' })).toBeVisible();
    await expect(page.getByText('Choose a star on the band to dive in.')).toBeAttached();
    await context.close();
  });

  test('a first visit with a German browser shows German', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'de-AT' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page).toHaveTitle('Beyond Earth');
    await context.close();
  });

  test('the home screen in English has no axe violations, also with a preview open', async ({ page }) => {
    await inEnglish(page, '/');
    await expect(page.getByRole('link', { name: 'Settings', exact: true })).toBeVisible();
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Travelling at the speed of light' }).click();
    await expect(page.getByRole('link', { name: 'Dive in' })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('the settings switch the language at once, with the keyboard too, and keep it after a reload', async ({ page }) => {
    await page.goto('/einstellungen');
    const english = page.getByRole('radio', { name: 'English' });
    await expect(page.getByRole('radio', { name: 'Deutsch' })).toBeChecked();
    await page.getByRole('radio', { name: 'Deutsch' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(english).toBeChecked();
    await expect(english).toBeFocused();
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('Settings · Beyond Earth');
    await expectNoAxeViolations(page);
    await page.reload();
    await expect(page.getByRole('radio', { name: 'English' })).toBeChecked();
    await page.getByRole('radio', { name: 'Deutsch' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Einstellungen' })).toBeVisible();
  });
});

test.describe('English: the journey outwards', () => {
  test.setTimeout(150_000);

  const stageTitle = (page: Page) => page.getByRole('heading', { level: 2 }).first();
  /** A stage on the scale bar; on short phones the stages sit behind "Stages". */
  async function stage(page: Page, name: string): Promise<void> {
    const nav = page.getByRole('navigation', { name: 'Scale' });
    const toggle = nav.getByRole('button', { name: 'Stages' });
    // Right after loading the scale bar may still choose its form (full or behind "Stages"): retry until the click lands.
    await expect(async () => {
      if ((await toggle.count()) > 0 && (await toggle.getAttribute('aria-expanded')) !== 'true') {
        await toggle.click({ timeout: 2000 });
      }
      await nav.getByRole('button', { name, exact: true }).click({ timeout: 2000 });
    }).toPass({ timeout: 30_000 });
  }

  test('goes through all stages in English, with English distances and no axe violations', async ({ page }) => {
    await inEnglish(page, '/module/reise-nach-draussen');
    await expect(page.getByRole('heading', { level: 1, name: 'The journey outwards' })).toBeVisible();
    await expect(page).toHaveTitle('The journey outwards · Beyond Earth');
    await expect(stageTitle(page)).toHaveText('The Earth');
    await expect(page.locator('app-distance-readout .distance')).toHaveText('12,742 km');
    await expect(page.getByText('Light · 0.04 s')).toBeVisible();
    await expectNoAxeViolations(page);
    for (const [name, title, distance] of [
      ['Moon', 'Earth and Moon', '384,400 km'],
      ['Solar system', 'The solar system', '4.5 billion km'],
      ['Neighbouring star systems', 'Neighbouring star systems', '4.24 light-years'],
      ['Milky Way', 'The whole Milky Way', '100,000 light-years'],
      ['Local Group', 'The Local Group', '10 million light-years'],
      ['Universe', 'The whole universe', '93 billion light-years'],
    ]) {
      await stage(page, name);
      await expect(stageTitle(page)).toHaveText(title, { timeout: 30_000 });
      await expect(page.locator('app-distance-readout .distance')).toHaveText(distance);
    }
    await expect(page.getByRole('button', { name: 'And now back. Home.' })).toBeVisible({ timeout: 30_000 });
    await expectNoAxeViolations(page);
  });

  test('shows Mars up close with the age in English, and keeps the module when the language changes', async ({ page }) => {
    await inEnglish(page, '/module/reise-nach-draussen');
    await stage(page, 'Solar system');
    await page.getByRole('button', { name: 'View Mars' }).click();
    const closeup = page.getByRole('dialog', { name: 'Mars' });
    await expect(closeup).toContainText('228 million km');
    await expect(closeup).toContainText('“A red desert. And here the sunset is blue.”');
    await closeup.getByRole('button', { name: 'How old would I be here?' }).click();
    await closeup.getByLabel('Your year of birth').fill('1996');
    await closeup.getByRole('button', { name: 'Work out my age' }).click();
    await expect(closeup).toContainText(/Here you would be 1[56] years old\./);
    await expectNoAxeViolations(page);
    // The settings are hidden while a close-up is open: close it first, then switch back to German there.
    await closeup.locator('button.back').click();
    await expect(closeup).toHaveCount(0);
    await page.getByRole('link', { name: 'Settings', exact: true }).click();
    await page.getByRole('radio', { name: 'Deutsch' }).click();
    await page.getByRole('link', { name: 'Zurück', exact: true }).click();
    await expect(page).toHaveURL(/\/module\/reise-nach-draussen/);
    await expect(page.getByRole('heading', { level: 1, name: 'Die Reise nach draussen' })).toBeVisible();
  });

  test('fits a small phone in English without overlap', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await inEnglish(page, '/module/reise-nach-draussen');
    await stage(page, 'Milky Way');
    await expect(page.locator('app-stage-text .text .aha')).toContainText('bottle cap', { timeout: 30_000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const text = await page.locator('app-stage-text .text').boundingBox();
    const scale = await page.locator('app-scale-bar').boundingBox();
    expect(text && scale).toBeTruthy();
    if (!text || !scale) return;
    expect(text.y).toBeGreaterThanOrEqual(scale.y + scale.height - 1);
    expect(text.y + text.height).toBeLessThanOrEqual(640);
  });
});

test.describe('English: travelling at the speed of light', () => {
  test.setTimeout(90_000);

  test('plans a journey in English, searches English names and has no axe violations', async ({ page }) => {
    await inEnglish(page, '/module/lichtgeschwindigkeit');
    await expect(page.getByRole('heading', { level: 1, name: 'Travelling at the speed of light' })).toBeFocused();
    await expect(page.locator('.goal-name')).toHaveText('Proxima Centauri');
    await expect(page.locator('.goal-distance')).toHaveText('4.24 light-years');
    await expect(page.locator('app-speed-control .value')).toContainText('10 % of the speed of light');
    await expect(page.locator('app-arrival dt')).toHaveText(['On board', 'On Earth', 'Generations on board', 'Generations on Earth']);
    await expect(page.locator('app-arrival dd').nth(1)).toHaveText('42.4 years');
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: /Change destination/ }).click();
    const dialog = page.getByRole('dialog', { name: 'Choose a destination' });
    await dialog.getByRole('searchbox', { name: 'Search' }).fill('magellanic');
    await expect(dialog.getByRole('status')).toHaveText('2 destinations');
    await expectNoAxeViolations(page);
    await dialog.getByRole('button', { name: /^Large Magellanic Cloud/ }).click();
    await expect(page.locator('.goal-name')).toHaveText('Large Magellanic Cloud');
    const field = page.getByRole('textbox', { name: 'Exact' });
    await field.fill('100');
    await field.press('Enter');
    await expect(page.getByRole('status').filter({ hasText: 'Set to 99.9999 %' })).toBeVisible();
  });
});

test.describe('English: the galactic year', () => {
  test.setTimeout(90_000);

  for (const width of [320, 360, 390, 1024, 1440]) {
    test(`keeps the slider in its place and hides no English text at ${width} px`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'sets its own width; one project is enough');
      await page.setViewportSize({ width, height: 800 });
      await inEnglish(page, '/module/galaktisches-jahr');
      await expect(page.getByRole('heading', { level: 1, name: 'The galactic year' })).toBeFocused();
      const slider = page.getByRole('slider', { name: 'Drag the Sun back along its orbit' });
      await slider.focus();
      const top = () => slider.evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
      const start = await top();
      const overflowing = () =>
        page.evaluate(() => [
          // The station texts fit their fixed rooms; the time stays on one line.
          ...[...document.querySelectorAll('.station p')].filter((el) => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1),
          ...[...document.querySelectorAll('.time-row .big')].filter((el) => el.scrollWidth > el.clientWidth + 1 || el.getClientRects().length > 1),
        ].map((el) => el.textContent));
      for (let i = 0; i < 24; i++) {
        expect(await top()).toBe(start);
        expect(await overflowing()).toEqual([]);
        await page.keyboard.press('ArrowRight');
      }
      await expect(page.locator('.time-row .big')).toHaveText('4.6 billion years ago');
      expect(await overflowing()).toEqual([]);
      if (width === 360) {
        await expectNoAxeViolations(page);
      }
    });
  }
});

test.describe('English: light as a time machine', () => {
  test.setTimeout(90_000);

  test('finds the birth star for 1989 in English and has no axe violations', async ({ page }) => {
    await inEnglish(page, '/module/zeitmaschine');
    await expect(page.getByRole('heading', { level: 1, name: 'Light as a time machine' })).toBeFocused();
    await expect(page.getByText('The light arriving from Arcturus today set off around 1990, shortly after the Berlin Wall fell.')).toBeVisible();
    await expectNoAxeViolations(page);
    await page.getByLabel('Your year of birth').fill('1989');
    await page.getByRole('button', { name: 'Find my star' }).click();
    const part = page.getByRole('region', { name: 'Your birth star' });
    await expect(part.locator('.name')).toHaveText('Arcturus');
    await expect(part).toContainText('light-years away · in the constellation Boötes');
    await expect(page.getByRole('img', { name: 'The constellation Boötes. Arcturus is highlighted.' })).toBeVisible();
    await expect(page.getByText(/^Your life begins · 1989$/)).toBeAttached();
    await expectNoAxeViolations(page);
  });
});

test.describe('English: tonight', () => {
  test.setTimeout(90_000);

  test('finds a town abroad by its English name and shows guides there, without axe violations', async ({ page }) => {
    await inEnglish(page, '/heute-nacht');
    await expect(page.getByRole('heading', { level: 1, name: 'Tonight' })).toBeVisible();
    await expect(page).toHaveTitle('Tonight · Beyond Earth');
    const field = page.getByRole('combobox', { name: 'Search for a town or place' });
    await field.fill('Edinb');
    const option = page.getByRole('option', { name: /Edinburgh/ });
    await expect(option).toContainText('Scotland, United Kingdom');
    await expectNoAxeViolations(page);
    await option.click();
    await expect(field).toHaveValue('Edinburgh');
    await expect(page.getByRole('heading', { name: 'Visible to the eye' })).toBeVisible();
    await expect(page.getByText('How to find it').first()).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('keeps a German town name in German, and the place when switching back', async ({ page }) => {
    await inEnglish(page, '/heute-nacht');
    const field = page.getByRole('combobox', { name: 'Search for a town or place' });
    await field.fill('Munich');
    await page.getByRole('option', { name: /Munich/ }).click();
    await expect(field).toHaveValue('Munich');
    await page.getByRole('link', { name: 'Settings', exact: true }).click();
    await page.getByRole('radio', { name: 'Deutsch' }).click();
    await page.getByRole('link', { name: 'Zurück', exact: true }).click();
    await expect(page.getByRole('combobox', { name: 'Stadt oder Ort suchen' })).toHaveValue('München');
  });
});

test.describe('English everywhere', () => {
  test.setTimeout(120_000);

  /** Words that would give away a German text left over on an English page. */
  const GERMAN = /\b(und|der|die|das|nicht|Zurück|Einstellungen|Heute Nacht|Wie genau|Lichtjahre|Jahre|Uhr|Sterne|Himmel|Weiter|Bild teilen|Schliessen)\b|[äöüß]/;

  for (const [name, url] of [
    ['the home screen', '/'],
    ['Modul A', '/module/reise-nach-draussen'],
    ['Modul B', '/module/lichtgeschwindigkeit'],
    ['Modul C', '/module/galaktisches-jahr'],
    ['Modul D', '/module/zeitmaschine'],
    ['Tonight', '/heute-nacht'],
    ['the settings', '/einstellungen'],
    ['a placeholder', '/meine-sterne'],
  ]) {
    test(`shows ${name} in English with lang="en", no German words and no axe violations, also in night mode`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'one project is enough');
      await inEnglish(page, url);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page).toHaveTitle(/Beyond Earth$/);
      await page.waitForTimeout(500);
      const text = (await page.locator('body').innerText()).replace(/Boötes|Mandø|Møn|München|Zürich|Lüneburg/g, '');
      expect(text.match(GERMAN)?.[0] ?? null).toBeNull();
      await expectNoAxeViolations(page);
      await page.addInitScript(() => localStorage.setItem('be.nightMode.v1', 'on'));
      await page.reload();
      await expect(page.locator('html')).toHaveClass(/night/);
      await expectNoAxeViolations(page);
    });
  }

  test('switching to English on a module page keeps its address and state, and updates lang and title', async ({ page }) => {
    await page.goto('/module/lichtgeschwindigkeit?ziel=sirius');
    await expect(page.locator('.goal-name')).toHaveText('Sirius');
    await page.getByRole('link', { name: 'Einstellungen', exact: true }).click();
    await page.getByRole('radio', { name: 'English' }).click();
    await page.getByRole('link', { name: 'Back', exact: true }).click();
    await expect(page).toHaveURL(/\/module\/lichtgeschwindigkeit\?ziel=sirius$/);
    await expect(page.locator('.goal-name')).toHaveText('Sirius');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('Travelling at the speed of light · Beyond Earth');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Travelling at the speed of light' })).toBeVisible();
  });
});
