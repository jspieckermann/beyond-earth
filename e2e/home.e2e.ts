import { expect, test, type Page } from '@playwright/test';

const star = (page: Page, title: string) => page.getByRole('button', { name: title, exact: true });
const preview = (page: Page) => page.getByRole('region');

async function seed(page: Page, data: { explored?: string[]; legacyExplored?: string[]; moments?: number }) {
  await page.addInitScript((d) => {
    if (d.explored) localStorage.setItem('be.explored.v4', JSON.stringify(d.explored));
    if (d.legacyExplored) localStorage.setItem('be.explored', JSON.stringify(d.legacyExplored));
    if (d.moments !== undefined) localStorage.setItem('be.moments', String(d.moments));
  }, data);
}

test.describe('home screen', () => {
  test('is the German start page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page).toHaveTitle('Beyond Earth');
    await expect(page.getByRole('heading', { level: 1, name: 'Die Milchstrasse erleben' })).toBeAttached();
    await expect(page.getByText('„Du stehst inmitten der Milchstraße.“')).toBeVisible();
  });

  test('shows the six module stars in journey order, without the Sandkorn-Welt or Sterne zählen', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('button.star')).toHaveCount(6);
    const names = await page.locator('button.star').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    expect(names).toEqual([
      'Die Reise nach draussen',
      'Reisen mit Lichtgeschwindigkeit',
      'Das galaktische Jahr',
      'Licht als Zeitmaschine',
      'Das Unsichtbare',
      'Die Augen im All',
    ]);
    await expect(page.getByText('Sandkorn-Welt')).toHaveCount(0);
    await expect(page.getByText('Sterne zählen')).toHaveCount(0);
  });

  test('shows explored modules brighter, without scores', async ({ page }) => {
    await seed(page, { explored: ['B'] });
    await page.goto('/');
    await expect(star(page, 'Reisen mit Lichtgeschwindigkeit')).toHaveClass(/explored/);
    await expect(star(page, 'Das Unsichtbare')).not.toHaveClass(/explored/);
    await expect(page.locator('main')).not.toContainText('%');
  });

  test('carries progress stored under the old module letters over', async ({ page }) => {
    // Old letters: C was Reisen mit Lichtgeschwindigkeit, B the removed Sandkorn-Welt.
    await seed(page, { legacyExplored: ['C', 'B'] });
    await page.goto('/');
    await expect(star(page, 'Reisen mit Lichtgeschwindigkeit')).toHaveClass(/explored/);
    await expect(page.locator('button.star.explored')).toHaveCount(1);
  });

  test('selects, switches and closes the preview', { tag: '@layout' }, async ({ page }) => {
    await page.goto('/');
    await star(page, 'Das Unsichtbare').click();
    await expect(preview(page)).toContainText('Das Unsichtbare');
    await expect(preview(page)).toContainText('Noch nicht vertieft');
    await expect(star(page, 'Das Unsichtbare')).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');
    await star(page, 'Das galaktische Jahr').click();
    await expect(preview(page)).toContainText('Das galaktische Jahr');
    // A star that stays visible next to this preview can be tapped directly to switch.
    await star(page, 'Die Reise nach draussen').click();
    await expect(preview(page)).toContainText('Die Reise nach draussen');
    await expect(page.locator('[aria-expanded="true"]')).toHaveCount(1);

    await star(page, 'Die Reise nach draussen').click();
    await expect(preview(page)).toHaveCount(0);

    await star(page, 'Das Unsichtbare').click();
    await page.locator('.greeting').click();
    await expect(preview(page)).toHaveCount(0);
  });

  test('closes the preview with Escape and returns focus to the star', async ({ page }) => {
    await page.goto('/');
    await star(page, 'Licht als Zeitmaschine').focus();
    await page.keyboard.press('Enter');
    await expect(preview(page)).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(preview(page).getByRole('link', { name: 'Eintauchen' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(preview(page)).toHaveCount(0);
    await expect(star(page, 'Licht als Zeitmaschine')).toBeFocused();
  });

  test('enters the tutorial and comes back', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Die Reise', exact: true }).click();
    await expect(page).toHaveURL(/\/reise$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Die Reise nach draussen');
    await expect(page.getByText('Bald verfügbar')).toHaveCount(0);
    await page.getByRole('link', { name: 'Zurück zum Himmel' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('button.star')).toHaveCount(6);
  });

  test('sends the address of the removed module "Sterne zählen" home', async ({ page }) => {
    await page.goto('/module/sterne-zaehlen');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('button.star')).toHaveCount(6);
  });

  test('opens the Modul B travel planner instead of a placeholder', async ({ page }) => {
    await page.goto('/');
    await star(page, 'Reisen mit Lichtgeschwindigkeit').click();
    await preview(page).getByRole('link', { name: 'Eintauchen' }).click();
    await expect(page).toHaveURL(/\/module\/lichtgeschwindigkeit$/);
    await expect(page).toHaveTitle('Reisen mit Lichtgeschwindigkeit · Beyond Earth');
    await expect(page.getByText('Bald verfügbar')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: 'Reisen mit Lichtgeschwindigkeit' })).toBeFocused();
  });

  test('opens Modul C "Das galaktische Jahr" instead of a placeholder', async ({ page }) => {
    await page.goto('/');
    await star(page, 'Das galaktische Jahr').click();
    await preview(page).getByRole('link', { name: 'Eintauchen' }).click();
    await expect(page).toHaveURL(/\/module\/galaktisches-jahr$/);
    await expect(page).toHaveTitle('Das galaktische Jahr · Beyond Earth');
    await expect(page.getByText('Bald verfügbar')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: 'Das galaktische Jahr' })).toBeFocused();
  });

  test('opens Modul D "Licht als Zeitmaschine" instead of a placeholder', async ({ page }) => {
    await page.goto('/');
    await star(page, 'Licht als Zeitmaschine').click();
    await preview(page).getByRole('link', { name: 'Eintauchen' }).click();
    await expect(page).toHaveURL(/\/module\/zeitmaschine$/);
    await expect(page).toHaveTitle('Licht als Zeitmaschine · Beyond Earth');
    await expect(page.getByText('Bald verfügbar')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: 'Licht als Zeitmaschine' })).toBeFocused();
  });

  test('opens the Modul A experience instead of a placeholder', async ({ page }) => {
    await page.goto('/');
    await star(page, 'Die Reise nach draussen').click();
    await preview(page).getByRole('link', { name: 'Eintauchen' }).click();
    await expect(page).toHaveURL(/\/module\/reise-nach-draussen$/);
    await expect(page).toHaveTitle('Die Reise nach draussen · Beyond Earth');
    await expect(page.getByText('Bald verfügbar')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2, name: 'Die Erde' })).toBeVisible();
  });

  test('keeps the preview on screen and off its star at the top-right edge', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await star(page, 'Die Augen im All').click();
    const box = await preview(page).boundingBox();
    const dot = await star(page, 'Die Augen im All').locator('.dot').boundingBox();
    expect(box && dot).toBeTruthy();
    if (!box || !dot) return;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    const overlaps = box.y < dot.y + dot.height && box.y + box.height > dot.y && box.x < dot.x + dot.width && box.x + box.width > dot.x;
    expect(overlaps).toBe(false);
  });

  for (const [name, url, heading] of [
    ['Einstellungen', /\/einstellungen$/, 'Einstellungen'],
    ['Die Reise', /\/reise$/, 'Die Reise nach draussen'],
  ] as const) {
    test(`"${name}" leads to its destination`, async ({ page }) => {
      await page.goto('/');
      await page.getByRole('link', { name }).click();
      await expect(page).toHaveURL(url);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    });
  }

  test('the Heute-Nacht card invites to choose a place and opens Heute Nacht', async ({ page, context }) => {
    await context.grantPermissions([]);
    await page.addInitScript(() => {
      (window as unknown as { geoCalls: number }).geoCalls = 0;
      const count = () => (window as unknown as { geoCalls: number }).geoCalls++;
      navigator.geolocation.getCurrentPosition = count;
      navigator.geolocation.watchPosition = () => count();
    });
    await page.goto('/');
    const card = page.getByRole('link', { name: /Wo stehst du heute Nacht\?/ });
    await expect(card).toContainText('Ort wählen');
    expect(await page.evaluate(() => (window as unknown as { geoCalls: number }).geoCalls)).toBe(0);
    await card.click();
    await expect(page).toHaveURL(/\/heute-nacht$/);
  });

  test('"Meine Sterne" appears only with saved moments', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /Meine Sterne/ })).toHaveCount(0);

    await seed(page, { moments: 2 });
    await page.reload();
    const moments = page.getByRole('link', { name: /Meine Sterne/ });
    await expect(moments).toContainText('2');
    await moments.click();
    await expect(page).toHaveURL(/\/meine-sterne$/);
  });

  test('is quiet: no audio or video', async ({ page }) => {
    await page.goto('/');
    await star(page, 'Das Unsichtbare').click();
    await expect(page.locator('audio, video')).toHaveCount(0);
  });
});
