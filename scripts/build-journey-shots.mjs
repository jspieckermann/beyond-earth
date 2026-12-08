#!/usr/bin/env node
/**
 * Builds the pictures of the tutorial "Die Reise": screenshots of the running app, in German and English, for phones
 * and wide screens, with fixed example data (a fixed clock, birth year 1989, Hamburg as the place). The outputs are
 * committed under public/the-journey/img/<lang>/<id>-<device>.webp, with a manifest of their sizes in
 * src/app/the-journey/data/shots.json. Run it again after a visible change of a module.
 *
 *   npx ng serve                                     in one terminal, then
 *   node scripts/build-journey-shots.mjs             build everything against http://localhost:4200
 *   node scripts/build-journey-shots.mjs --url http://localhost:4300
 *   node scripts/build-journey-shots.mjs --only a-erde,b-proxima   rebuild only these pictures
 *   node scripts/build-journey-shots.mjs --check     only verify that all outputs exist
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'the-journey', 'img');
const MANIFEST = path.join(ROOT, 'src', 'app', 'the-journey', 'data', 'shots.json');
const LANGS = ['de', 'en'];
const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, scale: 2, width: 480 },
  desktop: { viewport: { width: 1440, height: 900 }, scale: 1, width: 1280 },
};
/** 26 Nov 2026, 21:00 in Hamburg: a night with Saturn in the sky. */
const CLOCK = new Date('2026-11-26T20:00:00Z');
const QUALITY = 75;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** How to bring the app into the state each picture shows. Selectors avoid words, so they work in both languages. */
const RECIPES = {
  'a-erde': { url: '/module/reise-nach-draussen', wait: 2500 },
  'a-sonnensystem': { url: '/module/reise-nach-draussen', keys: ['ArrowUp', 'ArrowUp'], wait: 4000 },
  'a-milchstrasse': {
    url: '/module/reise-nach-draussen',
    // Zoom stage by stage until the title of the Milky Way stage shows; the emptiness before it takes a while.
    async act(page, lang) {
      const target = lang === 'de' ? 'Die ganze Milchstrasse' : 'The whole Milky Way';
      const title = page.locator('#stage-title');
      await page.locator('h1').first().focus();
      for (let i = 0; i < 8 && (await title.textContent())?.trim() !== target; i++) {
        await page.keyboard.press('ArrowUp');
        await sleep(3000);
      }
    },
    wait: 3000,
  },
  'b-proxima': {
    url: '/module/lichtgeschwindigkeit?ziel=proxima',
    async act(page) {
      const field = page.locator('#speed-percent');
      await field.fill('1');
      await field.press('Enter');
      await page.locator('app-arrival').scrollIntoViewIfNeeded();
    },
    wait: 1000,
  },
  'c-runde': {
    url: '/module/galaktisches-jahr',
    async act(page) {
      const slider = page.locator('input[type="range"]').first();
      await slider.focus();
      for (const key of ['ArrowRight', 'PageUp', 'PageUp', 'PageUp']) await page.keyboard.press(key);
      await page.locator('app-galaxy-view').scrollIntoViewIfNeeded();
    },
    wait: 1500,
  },
  'd-geburtsstern': {
    url: '/module/zeitmaschine',
    async act(page) {
      await page.locator('app-birth-star').scrollIntoViewIfNeeded();
    },
    wait: 1500,
  },
  'd-lichtleiste': {
    url: '/module/zeitmaschine',
    async act(page) {
      await page.locator('app-light-ladder').scrollIntoViewIfNeeded();
      await page.mouse.wheel(0, 300);
    },
    wait: 1500,
  },
  'e-sichtbar': {
    url: '/module/das-unsichtbare',
    async act(page) {
      await page.locator('app-view-switcher').scrollIntoViewIfNeeded();
    },
    wait: 1500,
  },
  'e-nah-ir': {
    url: '/module/das-unsichtbare',
    async act(page) {
      const slider = page.locator('app-view-switcher input[type="range"]');
      await slider.focus();
      await page.keyboard.press('ArrowRight');
      await page.locator('app-view-switcher').scrollIntoViewIfNeeded();
    },
    wait: 2000,
  },
  'f-start': { url: '/module/augen-im-all', wait: 2500 },
  'f-klippen': { url: '/module/augen-im-all/12', wait: 2500 },
  'heute-nacht': {
    url: '/heute-nacht',
    async act(page) {
      // Fold the first card so that the next objects (Saturn among them) are in view too.
      await page.locator('ul.objects [aria-expanded="true"]').first().click();
      await page.locator('.summary').first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
    },
    wait: 2500,
  },
};

const outputs = Object.keys(RECIPES).flatMap((id) => LANGS.flatMap((lang) => Object.keys(DEVICES).map((device) => `${lang}/${id}-${device}.webp`)));

if (process.argv.includes('--check')) {
  const missing = outputs.filter((f) => !existsSync(path.join(OUT, f)));
  if (missing.length) {
    console.error(`Missing: ${missing.join(', ')}`);
    process.exit(1);
  }
  console.log(`All ${outputs.length} pictures of Die Reise are present.`);
  process.exit(0);
}

const urlArg = process.argv.indexOf('--url');
const BASE = urlArg > 0 ? process.argv[urlArg + 1] : 'http://localhost:4200';
const onlyArg = process.argv.indexOf('--only');
const ONLY = onlyArg > 0 ? process.argv[onlyArg + 1].split(',') : null;
const { chromium } = await import('playwright');
const { default: sharp } = await import('sharp');

const browser = await chromium.launch({ args: ['--disable-lcd-text'] });
const manifest = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, 'utf8')) : {};
try {
  for (const lang of LANGS) {
    await mkdir(path.join(OUT, lang), { recursive: true });
    for (const [device, d] of Object.entries(DEVICES)) {
      for (const [id, recipe] of Object.entries(RECIPES).filter(([id]) => !ONLY || ONLY.includes(id))) {
        const context = await browser.newContext({
          viewport: d.viewport,
          deviceScaleFactor: d.scale,
          locale: lang === 'de' ? 'de-DE' : 'en-GB',
          timezoneId: 'Europe/Berlin',
          reducedMotion: 'reduce',
        });
        const page = await context.newPage();
        await page.clock.setFixedTime(CLOCK);
        await page.addInitScript((language) => {
          localStorage.setItem('be.language.v1', language);
          localStorage.setItem('be.birthYear', JSON.stringify(1989));
          localStorage.setItem('be.tonight.place.v1', JSON.stringify({ name: 'Hamburg', lat: 53.55, lon: 9.99, tz: 'Europe/Berlin', source: 'list' }));
          localStorage.setItem('be.tonight.darkness.v1', '2');
        }, lang);
        try {
          await page.goto(BASE + recipe.url, { waitUntil: 'networkidle' });
          await page.locator('h1').first().waitFor();
          await page.locator('body').focus();
          if (recipe.keys) {
            await page.locator('h1').first().focus();
            for (const key of recipe.keys) {
              await page.keyboard.press(key);
              await sleep(recipe.keyWait ?? 900);
            }
          }
          if (recipe.act) await recipe.act(page, lang);
          await sleep(recipe.wait ?? 1000);
          await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : null));
          const png = await page.screenshot({ type: 'png' });
          const file = `${lang}/${id}-${device}.webp`;
          const info = await sharp(png).resize({ width: d.width }).webp({ quality: QUALITY }).toFile(path.join(OUT, file));
          manifest[file] = { width: info.width, height: info.height };
          console.log(`  ${file} ${info.width}×${info.height} ${Math.round(info.size / 1024)} kB`);
        } catch (error) {
          throw new Error(`Picture ${id} (${lang}, ${device}) failed: ${error.message}`);
        } finally {
          await context.close();
        }
      }
    }
  }
} finally {
  await browser.close();
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(MANIFEST, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`Wrote ${Object.keys(sorted).length} pictures and ${path.relative(ROOT, MANIFEST)}.`);
