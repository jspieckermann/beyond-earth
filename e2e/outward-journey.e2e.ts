import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const MODULE_URL = '/module/reise-nach-draussen';
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const stageTitle = (page: Page) => page.getByRole('heading', { level: 2 }).first();
/** A stage button on the scale bar; on short phones the stages sit behind "Stufen". */
const bar = (page: Page, name: string) => ({
  async click(options?: { timeout?: number }) {
    const nav = page.getByRole('navigation', { name: 'Massstab' });
    const toggle = nav.getByRole('button', { name: 'Stufen' });
    if ((await toggle.count()) > 0 && (await toggle.getAttribute('aria-expanded')) !== 'true') {
      await toggle.click();
    }
    await nav.getByRole('button', { name, exact: true }).click(options);
  },
});

async function open(page: Page) {
  await page.goto(MODULE_URL);
  await expect(stageTitle(page)).toHaveText('Die Erde');
}

async function axe(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

test.describe('Modul A: Die Reise nach draussen', () => {
  test.setTimeout(120_000);

  test('starts at the Earth with distance, light time and a start hint', async ({ page }) => {
    await open(page);
    await expect(page.locator('app-stage-text .text .line')).toHaveText('„Jeder Mensch, den du je gekannt hast, hat auf dieser Kugel gelebt.“');
    await expect(page.locator('app-distance-readout .distance')).toHaveText('12.742 km');
    await expect(page.getByText('Licht · 0,04 s')).toBeVisible();
    await expect(page.locator('app-stage-text > .hint')).toContainText('Zum Hinauszoomen');
    await expect(page.locator('app-stage-text .text .aha')).toHaveText('Licht umrundet die Erde 7,5-mal in einer Sekunde.', { timeout: 5000 });
  });

  test('zooms stage by stage with the keyboard, showing texts only at rest', async ({ page }) => {
    await open(page);
    const expected = [
      ['Erde und Mond', '384.400 km'],
      ['Das Sonnensystem', '4,5 Mrd. km'],
      ['Benachbarte Sternensysteme', '4,24 Lichtjahre'],
      ['Die ganze Milchstrasse', '100.000 Lichtjahre'],
    ];
    for (const [title, distance] of expected) {
      await page.keyboard.press('ArrowUp');
      await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0);
      await expect(stageTitle(page)).toHaveText(title, { timeout: 12_000 });
      await expect(page.locator('app-distance-readout .distance')).toHaveText(distance);
    }
    await expect(page.locator('app-stage-text > .hint')).toHaveCount(0);
  });

  test('crosses the emptiness as long as any other stage, showing nothing but the Earth marker', async ({ page }) => {
    await open(page);
    await bar(page, 'Sonnensystem').click();
    await expect(stageTitle(page)).toHaveText('Das Sonnensystem');
    const start = Date.now();
    // Watch every frame of the flight: somewhere in the middle no layer at all is shown, only the Earth marker.
    const watch = page.evaluate(
      () =>
        new Promise<{ fewest: number; marker: boolean }>((resolve) => {
          let fewest = Infinity;
          let marker = false;
          let left = false;
          const tick = () => {
            const title = document.querySelector('#stage-title');
            if (!title) {
              left = true;
              const shown = [...document.querySelectorAll<HTMLElement>('.layer')].filter((e) => e.style.visibility === 'visible').length;
              if (shown < fewest) {
                fewest = shown;
                marker = !!document.querySelector('app-earth-marker')?.getClientRects().length;
              }
            } else if (left) {
              resolve({ fewest, marker });
              return;
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );
    await page.keyboard.press('ArrowUp');
    expect(await watch).toEqual({ fewest: 0, marker: true });
    await expect(stageTitle(page)).toHaveText('Benachbarte Sternensysteme', { timeout: 10_000 });
    const elapsed = Date.now() - start;
    expect(elapsed).toBeGreaterThanOrEqual(800);
    expect(elapsed).toBeLessThan(5000);
  });

  test('jumps via the scale bar and zooms with the wheel', { tag: '@layout' }, async ({ page }) => {
    await open(page);
    await bar(page, 'Lokale Gruppe').click();
    await expect(stageTitle(page)).toHaveText('Die Lokale Gruppe', { timeout: 30_000 });
    await expect(page.locator('app-distance-readout .distance')).toHaveText('10 Mio. Lichtjahre');
    await page.mouse.move(150, 300);
    await page.mouse.wheel(0, -60);
    await expect(stageTitle(page)).toHaveText('Die ganze Milchstrasse', { timeout: 10_000 });
  });

  test('opens the facts and closes them with Escape', { tag: '@layout' }, async ({ page }) => {
    await open(page);
    await bar(page, 'Milchstrasse').click();
    await expect(stageTitle(page)).toHaveText('Die ganze Milchstrasse', { timeout: 30_000 });
    await page.getByRole('button', { name: 'Wie genau weiss man das?' }).click();
    const sheet = page.getByRole('region', { name: 'Wie genau weiss man das?' });
    await expect(sheet).toContainText('Niemand hat die Milchstrasse je von aussen fotografiert');
    await expect(sheet).toContainText('NASA/JPL-Caltech');
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Wie genau weiss man das?' })).toBeFocused();
  });

  test('shows Mars up close with the age on Mars', { tag: '@layout' }, async ({ page }) => {
    await open(page);
    await bar(page, 'Sonnensystem').click();
    await page.getByRole('button', { name: 'Mars ansehen' }).click();
    const closeup = page.getByRole('dialog', { name: 'Mars' });
    await expect(closeup).toContainText('228 Mio. km');
    await expect(closeup).toContainText('„Eine rote Wüste. Und der Sonnenuntergang ist hier blau.“');
    const sphere = closeup.locator('canvas');
    const before = await sphere.screenshot();
    await closeup.getByRole('img', { name: /Mars/ }).focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    expect((await sphere.screenshot()).equals(before)).toBe(false);
    await closeup.getByRole('button', { name: 'Wie alt wäre ich hier?' }).click();
    await closeup.getByLabel('Dein Geburtsjahr').fill('1996');
    await closeup.getByRole('button', { name: 'Alter berechnen' }).click();
    await expect(closeup).toContainText(/Hier wärst du 1[56] Jahre alt\./);
    // Zooming inside the close-up does not continue the journey.
    await page.mouse.move(195, 200);
    await page.mouse.wheel(0, 600);
    await page.keyboard.press('PageDown');
    await page.waitForTimeout(1500);
    await expect(closeup).toBeVisible();
    await closeup.getByRole('button', { name: 'Zurück zum Sonnensystem' }).click();
    await expect(stageTitle(page)).toHaveText('Das Sonnensystem');
  });

  test('shows the Moon, the Sun and Voyager 1 up close', { tag: '@layout' }, async ({ page }) => {
    await open(page);
    await bar(page, 'Mond').click();
    await expect(stageTitle(page)).toHaveText('Erde und Mond');
    await page.getByRole('button', { name: 'Mond ansehen' }).click();
    const moon = page.getByRole('dialog', { name: 'Mond' });
    await expect(moon).toContainText('384.400 km');
    await expect(moon.getByRole('button', { name: 'Wie alt wäre ich hier?' })).toHaveCount(0);
    expect(await axe(page)).toEqual([]);
    await moon.getByRole('button', { name: 'Zurück zu Erde und Mond' }).click();
    await expect(stageTitle(page)).toHaveText('Erde und Mond');
    await bar(page, 'Sonnensystem').click();
    await expect(stageTitle(page)).toHaveText('Das Sonnensystem');
    await page.getByRole('button', { name: 'Sonne ansehen' }).click();
    const sun = page.getByRole('dialog', { name: 'Sonne' });
    await expect(sun).toContainText('8 min 20 s');
    await sun.getByRole('button', { name: 'Zurück zum Sonnensystem' }).click();
    await expect(stageTitle(page)).toHaveText('Das Sonnensystem');
    // The name next to the tiny probe is part of the hit area.
    await page.locator('app-solar-system-layer .lbl', { hasText: 'Voyager 1' }).click();
    const voyager = page.getByRole('dialog', { name: 'Voyager 1' });
    await expect(voyager).toContainText('25,9 Mrd. km');
    await expect(voyager.getByRole('img', { name: /Raumsonde Voyager 1/ })).toBeVisible();
    expect(await axe(page)).toEqual([]);
    await voyager.getByRole('button', { name: 'Zurück zum Sonnensystem' }).click();
    await expect(stageTitle(page)).toHaveText('Das Sonnensystem');
  });

  test('keeps Voyager 1 selectable below the header on a short phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await open(page);
    await bar(page, 'Sonnensystem').click();
    await expect(stageTitle(page)).toHaveText('Das Sonnensystem');
    const label = page.locator('app-solar-system-layer .lbl', { hasText: 'Voyager 1' });
    const box = await label.boundingBox();
    expect(box?.y).toBeGreaterThan(64);
    // The far end of the name, next to the scale bar, still opens Voyager 1.
    await page.mouse.click((box?.x ?? 0) + (box?.width ?? 0) - 3, (box?.y ?? 0) + (box?.height ?? 0) / 2);
    await expect(page.getByRole('dialog', { name: 'Voyager 1' })).toBeVisible();
  });

  test('flies home from the universe and marks the module explored', async ({ page }) => {
    await open(page);
    await bar(page, 'Universum').click();
    await expect(stageTitle(page)).toHaveText('Das ganze Universum', { timeout: 30_000 });
    const home = page.getByRole('button', { name: 'Und jetzt zurück. Nach Hause.' });
    await expect(home).toBeVisible({ timeout: 10_000 });
    await home.click();
    // Home again: the stage "Die Erde" as at any other time, with no separate end screen.
    await expect(stageTitle(page)).toHaveText('Die Erde', { timeout: 15_000 });
    await expect(page.locator('app-stage-text .text .line')).toHaveText('„Jeder Mensch, den du je gekannt hast, hat auf dieser Kugel gelebt.“');
    await expect(page.getByRole('button', { name: 'Nochmal reisen' })).toHaveCount(0);
    await page.getByRole('link', { name: 'Zurück zum Himmel' }).click();
    await expect(page.getByRole('button', { name: 'Die Reise nach draussen', exact: true })).toHaveClass(/explored/);
  });

  test('branches neither to the Sandkorn-Welt nor to Licht als Zeitmaschine', async ({ page }) => {
    await open(page);
    await bar(page, 'Benachbarte Sternensysteme').click();
    await expect(stageTitle(page)).toHaveText('Benachbarte Sternensysteme', { timeout: 30_000 });
    await expect(page.getByRole('link', { name: /Wie leer ist das wirklich\?/ })).toHaveCount(0);
    await bar(page, 'Lokale Gruppe').click();
    await expect(stageTitle(page)).toHaveText('Die Lokale Gruppe', { timeout: 30_000 });
    await expect(page.getByRole('link', { name: /Licht als Zeitmaschine/ })).toHaveCount(0);
  });

  test('has no axe violations at the key states', { tag: '@layout' }, async ({ page }) => {
    await open(page);
    expect(await axe(page)).toEqual([]);
    await bar(page, 'Sonnensystem').click();
    await expect(stageTitle(page)).toHaveText('Das Sonnensystem');
    expect(await axe(page)).toEqual([]);
    await page.getByRole('button', { name: 'Mars ansehen' }).click();
    await expect(page.getByRole('dialog', { name: 'Mars' })).toBeVisible();
    expect(await axe(page)).toEqual([]);
    await page.getByRole('button', { name: 'Zurück zum Sonnensystem' }).click();
    await bar(page, 'Milchstrasse').click();
    await expect(stageTitle(page)).toHaveText('Die ganze Milchstrasse', { timeout: 30_000 });
    await page.getByRole('button', { name: 'Wie genau weiss man das?' }).click();
    expect(await axe(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await bar(page, 'Universum').click();
    await expect(page.getByRole('button', { name: 'Und jetzt zurück. Nach Hause.' })).toBeVisible({ timeout: 30_000 });
    expect(await axe(page)).toEqual([]);
  });

  test('cross-fades instead of zooming under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await bar(page, 'Milchstrasse').click();
    await expect(stageTitle(page)).toHaveText('Die ganze Milchstrasse', { timeout: 10_000 });
    expect(await axe(page)).toEqual([]);
  });

  test('fits a small phone without overlap', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page);
    await bar(page, 'Milchstrasse').click();
    await expect(page.locator('app-stage-text .text .aha')).toContainText('Kronkorken', { timeout: 30_000 });
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scroll).toBeLessThanOrEqual(320);
    const text = await page.locator('app-stage-text .text').boundingBox();
    const scale = await page.locator('app-scale-bar').boundingBox();
    const readout = await page.locator('app-distance-readout .corner').boundingBox();
    expect(text && scale && readout).toBeTruthy();
    if (!text || !scale || !readout) return;
    expect(text.y).toBeGreaterThanOrEqual(scale.y + scale.height - 1);
    expect(text.y + text.height).toBeLessThanOrEqual(640);
    expect(readout.y + readout.height).toBeLessThanOrEqual(scale.y + 40);
  });

  for (const size of [
    { width: 390, height: 844 },
    { width: 384, height: 832 },
    { width: 320, height: 640 },
    { width: 1440, height: 900 },
  ]) {
    test(`draws Earth and Moon large, with uncovered names, at ${size.width} × ${size.height}`, async ({ page }) => {
      await page.setViewportSize(size);
      await open(page);
      await bar(page, 'Mond').click();
      await expect(stageTitle(page)).toHaveText('Erde und Mond', { timeout: 30_000 });
      await expect(page.locator('app-stage-text .text .aha')).toBeVisible({ timeout: 10_000 });
      const layer = page.locator('app-earth-moon-layer');
      const box = async (selector: string) => {
        const b = await page.locator(selector).first().boundingBox();
        expect(b, selector).toBeTruthy();
        return b ?? { x: 0, y: 0, width: 0, height: 0 };
      };
      // The orbit is 2 × 193 base units across, the Earth 2 × 40: about a fifth of it (before: a tenth).
      const orbit = await box('app-earth-moon-layer .orbit');
      const earth = await box('app-earth-moon-layer .earth-hit .sphere');
      const moon = await box('app-earth-moon-layer .moon-hit .sphere');
      const ratio = earth.width / orbit.width;
      expect(ratio).toBeGreaterThan(0.19);
      expect(ratio).toBeLessThan(0.23);
      expect(moon.width / earth.width).toBeCloseTo(1_737.4 / 6_371, 1);
      // Names keep their font size and are visible on top, not under any overlay.
      for (const name of ['.earth-lbl', '.moon-lbl']) {
        await expect(layer.locator(name)).toHaveCSS('font-size', '11px');
        const label = await box(`app-earth-moon-layer ${name}`);
        const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('app-earth-moon-layer') !== null, {
          x: label.x + label.width / 2,
          y: label.y + label.height / 2,
        });
        expect(hit, name).toBe(true);
      }
      // Neither sphere nor name reaches the stage texts, the distance readout or the scale bar.
      const overlaps = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
        a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
      const drawn = [earth, moon, await box('app-earth-moon-layer .earth-lbl'), await box('app-earth-moon-layer .moon-lbl')];
      const overlays = [await box('app-stage-text .text'), await box('app-distance-readout .corner')];
      for (const button of await page.locator('app-scale-bar button:visible').all()) {
        const b = await button.boundingBox();
        if (b) overlays.push(b);
      }
      for (const d of drawn) {
        for (const o of overlays) {
          expect(overlaps(d, o), JSON.stringify({ d, o })).toBe(false);
        }
      }
    });

    test(`draws the solar system's bodies large, with uncovered names, at ${size.width} × ${size.height}`, async ({ page }) => {
      await page.setViewportSize(size);
      await open(page);
      await bar(page, 'Sonnensystem').click();
      await expect(stageTitle(page)).toHaveText('Das Sonnensystem', { timeout: 30_000 });
      await expect(page.locator('app-stage-text .text .aha')).toBeVisible({ timeout: 10_000 });
      const layer = page.locator('app-solar-system-layer');
      const box = async (locator: ReturnType<Page['locator']>, what: string) => {
        const b = await locator.boundingBox();
        expect(b, what).toBeTruthy();
        return b ?? { x: 0, y: 0, width: 0, height: 0 };
      };
      const button = (name: string) => page.getByRole('button', { name: `${name} ansehen`, exact: true });
      // Jupiter (40 units across) against its orbit (2 × 120): a sixth of it (before: a twelfth).
      const jupiterOrbit = await box(layer.locator('.orbit-ring:not(.belt)').nth(4), 'Jupiter orbit');
      const jupiter = await box(button('Jupiter').locator('.body'), 'Jupiter');
      expect(jupiter.width / jupiterOrbit.width).toBeGreaterThan(0.15);
      expect(jupiter.width / jupiterOrbit.width).toBeLessThan(0.18);
      // Mercury lies wholly outside the Sun.
      const sun = await box(layer.locator('.sun'), 'Sun');
      const mercury = await box(button('Merkur').locator('.body'), 'Mercury');
      const centre = (b: typeof sun) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
      const gap = Math.hypot(centre(sun).x - centre(mercury).x, centre(sun).y - centre(mercury).y) - sun.width / 2 - mercury.width / 2;
      expect(gap).toBeGreaterThan(0);
      // On screens 640–667 px high, Neptune's orbit is taller than the free space: Neptune and Uranus may reach
      // under the distance readout and the stage texts there, as before (design decision 6).
      const short = size.height <= 667;
      const excused = (name: string) => short && /Neptun|Uranus/.test(name);
      // Names keep their font size and are visible on top, not under any overlay.
      const drawn = [sun, await box(layer.locator('.voyager'), 'Voyager 1')];
      for (const label of await layer.locator('.lbl').all()) {
        const name = (await label.textContent())?.trim() ?? '';
        await expect(label).toHaveCSS('font-size', '10px');
        if (excused(name)) continue;
        const b = await box(label, name);
        const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('app-solar-system-layer') !== null, {
          x: b.x + b.width / 2,
          y: b.y + b.height / 2,
        });
        expect(hit, name).toBe(true);
        drawn.push(b);
      }
      for (const planet of await layer.locator('button.planet:has(.body)').all()) {
        const name = (await planet.getAttribute('aria-label')) ?? '';
        if (!excused(name)) drawn.push(await box(planet.locator('.body'), name));
      }
      // No body or name reaches the header, the stage texts, the distance readout or the scale bar.
      const overlaps = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
        a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
      const overlays = [
        await box(page.locator('header.top'), 'header'),
        await box(page.locator('app-stage-text .text'), 'texts'),
        await box(page.locator('app-distance-readout .corner'), 'readout'),
      ];
      for (const b of await page.locator('app-scale-bar button:visible').all()) {
        overlays.push(await box(b, 'scale bar'));
      }
      for (const d of drawn) {
        for (const o of overlays) {
          expect(overlaps(d, o), JSON.stringify({ d, o })).toBe(false);
        }
      }
      // Jupiter's name, below the larger sphere, still selects Jupiter.
      await layer.locator('.lbl', { hasText: 'Jupiter' }).click();
      await expect(page.getByRole('dialog', { name: 'Jupiter' })).toBeVisible();
    });

    test(`draws the neighbouring stars as spheres, with uncovered names, at ${size.width} × ${size.height}`, async ({ page }) => {
      await page.setViewportSize(size);
      await open(page);
      await bar(page, 'Benachbarte Sternensysteme').click();
      await expect(stageTitle(page)).toHaveText('Benachbarte Sternensysteme', { timeout: 30_000 });
      await expect(page.locator('app-stage-text .text .aha')).toBeVisible({ timeout: 10_000 });
      const layer = page.locator('app-star-system-layer');
      type Box = { x: number; y: number; width: number; height: number };
      const box = async (locator: ReturnType<Page['locator']>, what: string): Promise<Box> => {
        const b = await locator.boundingBox();
        expect(b, what).toBeTruthy();
        return b ?? { x: 0, y: 0, width: 0, height: 0 };
      };
      const centre = (b: Box) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
      // Twelve spheres, drawn as canvases: Sirius A (index 10) wider than the Sun (0), the Sun wider than Proxima (3).
      const stars = layer.locator('app-body-globe.star');
      await expect(stars).toHaveCount(12);
      const spheres: Box[] = [];
      for (const star of await stars.all()) spheres.push(await box(star, 'star'));
      const [sun, , , proxima] = spheres;
      expect(spheres[10].width).toBeGreaterThan(sun.width);
      expect(sun.width).toBeGreaterThan(proxima.width);
      expect(await stars.first().locator('canvas').count()).toBe(1);
      // No two spheres overlap.
      spheres.forEach((a, i) =>
        spheres.slice(i + 1).forEach((b) => {
          const apart = Math.hypot(centre(a).x - centre(b).x, centre(a).y - centre(b).y) - a.width / 2 - b.width / 2;
          expect(apart, JSON.stringify({ a, b })).toBeGreaterThan(0);
        }),
      );
      // The Earth marker (a 12 px Earth sphere with a 4 px ring) does not cover the Sun's sphere.
      const dot = await box(page.locator('app-earth-marker .dot'), 'Earth marker');
      const toMarker = Math.hypot(centre(sun).x - centre(dot).x, centre(sun).y - centre(dot).y) - sun.width / 2 - (dot.width / 2 + 4);
      expect(toMarker).toBeGreaterThan(0);
      // Names keep their font size and are visible on top, not under any overlay.
      const drawn = [...spheres];
      for (const label of await layer.locator('button.hit .lbl').all()) {
        const name = (await label.textContent())?.trim() ?? '';
        await expect(label).toHaveCSS('font-size', /^1[01]px$/);
        const b = await box(label, name);
        const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('app-star-system-layer') !== null, centre(b));
        expect(hit, name).toBe(true);
        drawn.push(b);
      }
      drawn.push(await box(layer.locator('.ring-lbl'), 'ring name'));
      // No sphere or name reaches the header, the stage texts, the distance readout or the scale bar.
      const overlaps = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
      const overlays = [
        await box(page.locator('header.top'), 'header'),
        await box(page.locator('app-stage-text .text'), 'texts'),
        await box(page.locator('app-distance-readout .corner'), 'readout'),
      ];
      // The scale bar: its stops, or on narrow phones the toggle and the current stage's name.
      for (const b of await page.locator('app-scale-bar button:visible, app-scale-bar .current:visible').all()) {
        overlays.push(await box(b, 'scale bar'));
      }
      for (const d of drawn) {
        for (const o of overlays) {
          expect(overlaps(d, o), JSON.stringify({ d, o })).toBe(false);
        }
      }
    });
  }

  test('keeps texts lower left and the scale bar right on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await bar(page, 'Milchstrasse').click();
    await expect(page.locator('app-stage-text .text .aha')).toContainText('Kronkorken', { timeout: 30_000 });
    const text = await page.locator('app-stage-text .text').boundingBox();
    const scale = await page.locator('app-scale-bar').boundingBox();
    expect(text && scale).toBeTruthy();
    if (!text || !scale) return;
    expect(text.x).toBeLessThan(200);
    expect(text.x + text.width).toBeLessThan(scale.x);
    expect(scale.x + scale.width).toBeGreaterThan(1380);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
  });

  test('loads nothing from other servers and never asks for the location', async ({ page }) => {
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
    await bar(page, 'Universum').click();
    await expect(stageTitle(page)).toHaveText('Das ganze Universum', { timeout: 30_000 });
    await bar(page, 'Erde').click();
    // Zooming back by hand after the universe leads home to the Earth stage.
    await expect(stageTitle(page)).toHaveText('Die Erde', { timeout: 30_000 });
    // A picture card (the age on Mars) is drawn and saved on the device, without any upload.
    await bar(page, 'Sonnensystem').click();
    await expect(stageTitle(page)).toHaveText('Das Sonnensystem', { timeout: 30_000 });
    await page.getByRole('button', { name: 'Mars ansehen' }).click();
    const closeup = page.getByRole('dialog', { name: 'Mars' });
    await closeup.getByRole('button', { name: 'Wie alt wäre ich hier?' }).click();
    await closeup.locator('#birth-year').fill('1989');
    await closeup.locator('#birth-year').press('Enter');
    await closeup.getByRole('button', { name: /Als Bild teilen/ }).click();
    const dialog = page.getByRole('dialog', { name: 'Bild teilen' });
    await expect(dialog.getByRole('img')).toHaveAttribute('alt', /Mars/);
    const download = page.waitForEvent('download');
    await dialog.getByRole('button', { name: 'Herunterladen' }).click();
    expect((await download).suggestedFilename()).toBe('milchstrasse.png');
    expect(foreign).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as { geo: number }).geo)).toBe(0);
  });
});

test('hides the settings while a close-up is open, and shows them again afterwards', { tag: '@layout' }, async ({ page }) => {
  await page.goto('/module/reise-nach-draussen');
  const settings = page.getByRole('link', { name: 'Einstellungen', exact: true });
  await expect(settings).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Massstab' });
  const toggle = nav.getByRole('button', { name: 'Stufen' });
  if ((await toggle.count()) > 0) {
    await toggle.click();
  }
  await nav.getByRole('button', { name: 'Sonnensystem', exact: true }).click();
  await page.getByRole('button', { name: 'Mars ansehen' }).click();
  await expect(page.getByRole('dialog', { name: 'Mars' })).toBeVisible();
  await expect(settings).toHaveCount(0);
  await page.getByRole('button', { name: 'Zurück zum Sonnensystem' }).click();
  await expect(settings).toBeVisible();
});
