import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const BASE = '/module/augen-im-all';
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function seed(page: Page, data: { night?: boolean; lang?: 'de' | 'en'; vibration?: boolean }) {
  await page.addInitScript((d) => {
    if (d.night) localStorage.setItem('be.nightMode.v1', 'on');
    if (d.lang) localStorage.setItem('be.language.v1', d.lang);
    if (d.vibration !== undefined) localStorage.setItem('be.journey', JSON.stringify({ vibration: d.vibration }));
  }, data);
}

async function axe(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

const pictureName = (page: Page) => page.locator('.caption h2');
const chrome = (page: Page) => page.locator('.chrome');
const zoomLayer = (page: Page) => page.locator('.zoom');

/** Opens an address of the module and waits until its picture has loaded. */
async function open(page: Page, path: string) {
  await page.goto(BASE + path);
  await expect(page.locator('h1')).toBeAttached();
  const img = page.locator('.frame img').first();
  if ((await img.count()) > 0) {
    await expect(img).toHaveJSProperty('complete', true);
  }
}

async function scaleOf(page: Page): Promise<number> {
  const transform = await zoomLayer(page).evaluate((el) => (el as HTMLElement).style.transform);
  return Number(/scale\(([\d.]+)\)/.exec(transform)?.[1] ?? 1);
}

async function box(locator: Locator) {
  const b = await locator.boundingBox();
  expect(b).not.toBeNull();
  return b!;
}

type Box = { x: number; y: number; width: number; height: number };
const overlap = (a: Box, b: Box) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;

test.describe('Modul F: Die Augen im All', () => {
  test.setTimeout(120_000);

  test('opens from the home screen with the start, its title and focus on the heading', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Die Augen im All' }).click();
    await page.getByRole('region').getByRole('link', { name: 'Eintauchen' }).click();
    await expect(page).toHaveURL(/\/module\/augen-im-all$/);
    await expect(page).toHaveTitle('Die Augen im All · Beyond Earth');
    await expect(page.getByRole('heading', { level: 1, name: 'Die Augen im All' })).toBeFocused();
    await expect(page.getByRole('table', { name: 'Hubble und Webb im Vergleich' })).toBeAttached();
    await expect(page.getByRole('link', { name: 'Zu den 20 Bildern' })).toBeVisible();
  });

  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [1440, 900],
  ] as const) {
    test(`shows both telescopes side by side on the start at ${width} × ${height} px, with the way on always in reach`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, '');
      const [hubble, webb] = await Promise.all([box(page.locator('figure').first()), box(page.locator('figure').last())]);
      expect(Math.round(hubble.y)).toBe(Math.round(webb.y));
      expect(hubble.x + hubble.width).toBeLessThanOrEqual(webb.x);
      const photos = await Promise.all([box(page.locator('.photo').first()), box(page.locator('.photo').last())]);
      expect(Math.round(photos[0].height)).toBe(Math.round(photos[1].height));
      const begin = page.getByRole('link', { name: 'Zu den 20 Bildern' });
      expect((await box(begin)).y + 48).toBeLessThanOrEqual(height);
      await page.mouse.wheel(0, 2000);
      await expect(begin).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test('starts the gallery, pages by button, key and swipe, and goes back through the addresses', { tag: '@layout' }, async ({ page }) => {
    await open(page, '');
    await page.getByRole('link', { name: 'Zu den 20 Bildern' }).click();
    await expect(page).toHaveURL(/\/augen-im-all\/1$/);
    await expect(pictureName(page)).toHaveText('Jupiter');
    await expect(pictureName(page)).toBeFocused();
    await expect(page.locator('.caption .line')).toHaveText('Webb · ca. 750 Millionen Kilometer · 2022');
    await expect(page.locator('.count')).toHaveText('1 / 20');
    await page.getByRole('button', { name: 'Nächstes Bild' }).click();
    await expect(page).toHaveURL(/\/augen-im-all\/2$/);
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/\/augen-im-all\/3$/);
    await expect(pictureName(page)).toHaveText('Pferdekopfnebel im Infrarot');
    await expect(page.locator('.caption .line')).toHaveText(/^Hubble · /);
    const vp = page.viewportSize()!;
    await page.mouse.move(vp.width * 0.7, vp.height * 0.4);
    await page.mouse.down();
    await page.mouse.move(vp.width * 0.5, vp.height * 0.4, { steps: 5 });
    await page.mouse.move(vp.width * 0.3, vp.height * 0.4, { steps: 5 });
    await page.mouse.up();
    await expect(page).toHaveURL(/\/augen-im-all\/4$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/augen-im-all\/3$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/augen-im-all\/2$/);
    await expect(pictureName(page)).toHaveText('Rho Ophiuchi');
  });

  test('leads back to the start from picture 1, ends at picture 20 and shows a shared link', async ({ page }) => {
    await open(page, '/1');
    await page.getByRole('button', { name: 'Zum Anfang' }).click();
    await expect(page).toHaveURL(/\/augen-im-all$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Die Augen im All' })).toBeFocused();
    await open(page, '/20');
    await expect(pictureName(page)).toHaveText('Webbs erstes tiefes Feld');
    await expect(page.getByRole('button', { name: 'Nächstes Bild' })).toHaveCount(0);
    await expect(page.getByRole('radio')).toHaveCount(0);
    await open(page, '/17');
    await expect(pictureName(page)).toHaveText('Stephans Quintett');
    for (const old of ['/21', '/hubble/5']) {
      await open(page, old);
      await expect(page).toHaveURL(/\/augen-im-all$/);
    }
  });

  test('zooms with the keys and the wheel, and hides the controls while zoomed', { tag: '@layout' }, async ({ page }) => {
    await open(page, '/14');
    await page.locator('h1').focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('+');
    await expect.poll(() => scaleOf(page)).toBeCloseTo(3.375);
    await expect(chrome(page)).toHaveClass(/hidden/);
    await expect(page.locator('.large')).toHaveAttribute('src', /v838-monocerotis-2448\.webp$/);
    await page.keyboard.press('Escape');
    await expect.poll(() => scaleOf(page)).toBe(1);
    await expect(chrome(page)).not.toHaveClass(/hidden/);
    const vp = page.viewportSize()!;
    await page.mouse.move(vp.width / 2, vp.height / 2);
    await page.mouse.wheel(0, -300);
    await expect.poll(() => scaleOf(page)).toBeGreaterThan(1.3);
    await page.keyboard.press('Escape');
    await expect.poll(() => scaleOf(page)).toBe(1);
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/\/augen-im-all\/15$/);
    await expect.poll(() => scaleOf(page)).toBe(1);
  });

  test('a click on the picture leaves the text alone', { tag: '@layout' }, async ({ page }) => {
    await open(page, '/11');
    const frame = await box(page.locator('.frame'));
    await page.mouse.click(frame.x + frame.width / 2, frame.y + frame.height / 3);
    await page.waitForTimeout(500);
    await expect(chrome(page)).not.toHaveClass(/hidden/);
    await expect(page.getByRole('switch')).toHaveCount(0);
  });

  test('opens the facts, shares the picture and compares both pictures of a place', { tag: '@layout' }, async ({ page }) => {
    await open(page, '/8');
    await page.getByRole('button', { name: 'Wie genau weiss man das?' }).click();
    await expect(page.getByRole('heading', { name: 'Wie genau weiss man das?' })).toBeFocused();
    await page.getByRole('button', { name: 'Bild teilen' }).click();
    const dialog = page.getByRole('dialog', { name: 'Bild teilen' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('img')).toHaveAttribute('alt', /Säulen der Schöpfung/);
    await dialog.getByRole('button', { name: 'Schliessen' }).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('app-fact-sheet')).toHaveCount(0);

    for (const [from, pair] of [
      ['/9', 'saeulen-der-schoepfung'],
      ['/6', 'krebsnebel'],
    ]) {
      await open(page, from);
      await page.getByRole('link', { name: /vergleichen$/ }).click();
      await expect(page).toHaveURL(new RegExp(`${from}/vergleich$`));
      await expect(page.locator(`.frame img.webb`)).toHaveAttribute('src', new RegExp(`cmp-${pair}-webb`));
      const slider = page.getByRole('slider', { name: 'Trennlinie zwischen Hubble und Webb' });
      await expect(slider).toBeFocused();
      await expect(slider).toHaveValue('50');
      await page.keyboard.press('ArrowRight');
      await expect(slider).toHaveValue('55');
      // Webb lies right of the line: moving it right shows more of Hubble.
      await expect(page.locator('.frame img.webb')).toHaveCSS('clip-path', 'inset(0px 0px 0px 55%)');
      const frame = await box(page.locator('.frame'));
      const hubble = await box(page.locator('.frame img.hubble'));
      const webb = await box(page.locator('.frame img.webb'));
      expect([hubble.x, hubble.y, hubble.width, hubble.height]).toEqual([webb.x, webb.y, webb.width, webb.height]);
      expect(hubble.width).toBeCloseTo(frame.width);
      await page.getByRole('button', { name: 'Schliessen' }).click();
      await expect(page).toHaveURL(new RegExp(`${from}$`));
      await expect(page.getByRole('link', { name: /vergleichen$/ })).toBeFocused();
    }
  });

  test('marks the module explored from picture 3 on', async ({ page }) => {
    await open(page, '/2');
    await page.getByRole('link', { name: 'Zurück zum Himmel' }).click();
    await expect(page.locator('button.star[data-module="F"]')).not.toHaveClass(/explored/);
    await open(page, '/2');
    await page.getByRole('button', { name: 'Nächstes Bild' }).click();
    await expect(page).toHaveURL(/\/augen-im-all\/3$/);
    await page.getByRole('link', { name: 'Zurück zum Himmel' }).click();
    await expect(page.locator('button.star[data-module="F"]')).toHaveClass(/explored/);
  });

  test('asks for no location, never vibrates, loads nothing from other servers and moves on only when asked', async ({ page }) => {
    const foreign: string[] = [];
    page.on('request', (r) => {
      const url = new URL(r.url());
      if (!['localhost', '127.0.0.1'].includes(url.hostname) && !url.protocol.startsWith('data') && !url.protocol.startsWith('blob')) {
        foreign.push(r.url());
      }
    });
    await seed(page, { vibration: true });
    await page.addInitScript(() => {
      const w = window as unknown as { geo: number; buzz: number };
      w.geo = 0;
      w.buzz = 0;
      navigator.geolocation.getCurrentPosition = () => w.geo++;
      navigator.vibrate = () => (w.buzz++, true);
    });
    await page.clock.install();
    await open(page, '/5');
    await page.clock.runFor(120_000);
    await expect(page).toHaveURL(/\/augen-im-all\/5$/);
    await page.locator('h1').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('+');
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: 'Mit Webb vergleichen' }).click();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await open(page, '/7/vergleich');
    expect(foreign).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as { geo: number; buzz: number }).geo)).toBe(0);
    expect(await page.evaluate(() => (window as unknown as { geo: number; buzz: number }).buzz)).toBe(0);
  });

  test('loads only the shown picture and the next one, none in the largest size', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const files: string[] = [];
    page.on('request', (r) => {
      const m = /\/eyes\/img\/(.+)\.webp$/.exec(new URL(r.url()).pathname);
      if (m) files.push(m[1]);
    });
    await open(page, '/6');
    await page.waitForLoadState('networkidle');
    const stems = [...new Set(files.map((f) => f.replace(/-\d+$/, '')))].sort();
    expect(stems).toEqual(['hubble-krebsnebel', 'webb-krebsnebel']);
    expect(files.some((f) => f.endsWith('-2560'))).toBe(false);
  });
});

test.describe('Modul F: layout and accessibility', () => {
  test.setTimeout(240_000);
  test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name !== 'desktop', 'sizes are set per test'));

  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [834, 1194],
    [1440, 900],
  ] as const) {
    test(`shows every picture whole at ${width} × ${height} px, with its text and the arrows always in the same place`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, '/1');
      await page.locator('h1').focus();
      const arrowTops = new Set<number>();
      const nameBoxes = new Set<string>();
      const wide = width > height;
      for (let i = 0; i < 20; i++) {
        await expect(page.locator('.frame')).toHaveCount(1);
        await expect(page.locator('.frame')).toBeVisible();
        const frame = await box(page.locator('.frame'));
        const name = await pictureName(page).textContent();
        arrowTops.add(Math.round((await box(page.locator('.edge.previous'))).y));
        expect(frame.x, name!).toBeGreaterThanOrEqual(-0.5);
        expect(frame.y, name!).toBeGreaterThanOrEqual(-0.5);
        expect(frame.x + frame.width, name!).toBeLessThanOrEqual(width + 0.5);
        expect(frame.y + frame.height, name!).toBeLessThanOrEqual(height + 0.5);
        // The text never lies on the picture: below it on an upright screen, left of it on a wide one.
        const text = await box(page.locator('.caption'));
        if (wide) {
          expect(text.x + text.width, name!).toBeLessThanOrEqual(frame.x + 0.5);
        } else {
          expect(text.y, name!).toBeGreaterThanOrEqual(frame.y + frame.height - 0.5);
        }
        const nameBox = await box(pictureName(page));
        nameBoxes.add(`${Math.round(nameBox.x)},${Math.round(nameBox.y)}`);
        if (i < 19) {
          // The frame is made anew for each picture: wait for the next one before measuring it. Two pictures in a row
          // can share a name (Hubble's and Webb's Crab Nebula), so wait for the address.
          await page.keyboard.press('ArrowRight');
          await expect(page).toHaveURL(new RegExp(`/augen-im-all/${i + 2}$`));
          await expect(page.locator('.count')).toHaveText(`${i + 2} / 20`);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      expect([...arrowTops]).toHaveLength(1);
      expect([...nameBoxes]).toHaveLength(1);
    });
  }

  test('puts the text in a column left of the picture on a wide screen, below it on an upright one', async ({ page }) => {
    for (const [w, h, place] of [
      [1440, 900, 'side'],
      [844, 390, 'side'],
      [390, 844, 'below'],
      [834, 1194, 'below'],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await open(page, '/12');
      await expect(page.locator('app-eyes-gallery')).toHaveAttribute('data-place', place);
    }
  });

  test('overlaps no controls at 320 × 640 px, with only the arrow of „Zurück zum Himmel“', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const path of ['/1', '/11', '/14', '/19', '/20', '/9']) {
      await open(page, path);
      const back = page.getByRole('link', { name: 'Zurück zum Himmel' });
      await expect(back.locator('.label')).toBeHidden();
      const parts: [string, Locator][] = [
        ['back', back],
        ['settings', page.locator('app-settings-link a')],
        ['previous', page.locator('.edge.previous')],
        ['count', page.locator('.count')],
        ['text', page.locator('.caption .text')],
        ['credit', page.locator('.caption .credit')],
      ];
      if (await page.locator('.edge.next').count()) parts.push(['next', page.locator('.edge.next')]);
      const boxes = await Promise.all(parts.map(async ([name, l]) => [name, await box(l)] as const));
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          expect(overlap(boxes[i][1], boxes[j][1]), `${path}: ${boxes[i][0]} and ${boxes[j][0]}`).toBe(false);
        }
      }
      for (const [name, b] of boxes) {
        if (['back', 'next', 'previous'].includes(name)) {
          expect(Math.min(b.width, b.height), `${path}: ${name}`).toBeGreaterThanOrEqual(44);
        }
      }
    }
  });

  for (const [name, mode] of [
    ['by day', {}],
    ['at night', { night: true }],
    ['in English', { lang: 'en' }],
  ] as const) {
    test(`has no axe violations ${name}`, async ({ page }) => {
      await seed(page, mode);
      const facts = 'lang' in mode ? 'How do we know this?' : 'Wie genau weiss man das?';
      for (const path of ['', '/1', '/9', '/9/vergleich']) {
        await open(page, path);
        expect(await axe(page), path || 'start').toEqual([]);
      }
      await open(page, '');
      await page.getByRole('button', { name: 'lang' in mode ? 'More about the two' : 'Mehr über die beiden' }).click();
      await expect(page.locator('app-fact-sheet')).toBeVisible();
      expect(await axe(page), 'start sheet').toEqual([]);
      await open(page, '/9');
      await page.getByRole('button', { name: facts }).click();
      await expect(page.locator('app-fact-sheet')).toBeVisible();
      expect(await axe(page), 'fact sheet').toEqual([]);
    });
  }
});
