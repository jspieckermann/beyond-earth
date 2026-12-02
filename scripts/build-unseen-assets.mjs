#!/usr/bin/env node
/**
 * Builds the pictures of Modul E "Das Unsichtbare" into public/unseen/img.
 *
 * Reads src/app/the-unseen/data/picture-sources.json, downloads every original once into
 * .asset-cache/unseen/ (git-ignored) and writes WebP files with sharp. The outputs are committed,
 * so app builds never fetch anything. Sources and licences: credits-review.md in the change and
 * src/app/the-unseen/data/credits.ts.
 *
 * All five views share one cut of the sky in galactic plate carrée: longitude +90° (left) to −90°
 * (right), latitude +60° (top) to −60° (bottom), the galactic centre in the middle, 3 : 2.
 * Projections of the originals:
 *   car-allsky  the whole sky in plate carrée, l = 0 in the middle, l growing to the left: a plain crop
 *   car-cut     rendered already cut by NASA SkyView (grey, log scale), then coloured through `colours`,
 *               optionally lifting faint parts with `stretch`
 *   hammer      the whole sky as a Hammer-Aitoff ellipse filling the image width: reprojected here
 *
 *   node scripts/build-unseen-assets.mjs           build everything
 *   node scripts/build-unseen-assets.mjs --check   only verify that all outputs exist
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.asset-cache', 'unseen');
const OUT = path.join(ROOT, 'public', 'unseen', 'img');
const SOURCES = path.join(ROOT, 'src', 'app', 'the-unseen', 'data', 'picture-sources.json');
const MANIFEST = path.join(ROOT, 'src', 'app', 'the-unseen', 'data', 'pictures.json');
const USER_AGENT = 'beyond-earth-asset-script/1.0 (offline build script)';
const SKYVIEW = 'https://skyview.gsfc.nasa.gov/current/cgi/runquery.pl';

/** The master size of every view, and the sizes written. */
const MASTER = { width: 1920, height: 1280 };
const VIEW_WIDTHS = [480, 960, 1920];
const QUALITY = 70;

const sources = JSON.parse(await readFile(SOURCES, 'utf8'));
const outputs = [
  ...Object.keys(sources.views).flatMap((id) => VIEW_WIDTHS.map((w) => `${id}-${w}.webp`)),
  ...Object.entries(sources.photos).flatMap(([id, p]) => p.widths.map((w) => `${id}-${w}.webp`)),
];

if (process.argv.includes('--check')) {
  const missing = outputs.filter((f) => !existsSync(path.join(OUT, f)));
  if (missing.length) {
    console.error(`Missing: ${missing.join(', ')}`);
    process.exit(1);
  }
  console.log(`All ${outputs.length} pictures of Modul E are present.`);
  process.exit(0);
}

const { default: sharp } = await import('sharp');
sharp.cache(false);

async function download(url, file) {
  if (existsSync(file)) {
    return file;
  }
  await mkdir(path.dirname(file), { recursive: true });
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.ok) {
      await writeFile(file, Buffer.from(await res.arrayBuffer()));
      return file;
    }
    if (res.status !== 429 && res.status < 500) {
      throw new Error(`${res.status} for ${url}`);
    }
    await new Promise((r) => setTimeout(r, 5000 * attempt));
  }
  throw new Error(`Gave up on ${url}`);
}

/** NASA SkyView: the survey rendered straight into the common cut, as a grey JPEG. */
function skyviewUrl(survey) {
  const params = new URLSearchParams({
    Survey: survey,
    Position: '0,0',
    Coordinates: 'Galactic',
    Projection: 'Car',
    Pixels: `${MASTER.width},${MASTER.height}`,
    Size: '180,120',
    Scaling: 'Log',
    Return: 'JPEG',
  });
  return `${SKYVIEW}?${params}`;
}

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Maps a grey image through a colour scale of evenly spaced stops;  < 1 lifts faint parts (v^stretch). */
async function colourise(input, stops, stretch = 1) {
  const { data, info } = await sharp(input).resize(MASTER.width, MASTER.height, { fit: 'fill' }).greyscale().raw().toBuffer({ resolveWithObject: true });
  const rgb = stops.map(hex);
  const out = Buffer.alloc(info.width * info.height * 3);
  for (let i = 0; i < info.width * info.height; i++) {
    const t = Math.pow(data[i * info.channels] / 255, stretch) * (rgb.length - 1);
    const k = Math.min(Math.floor(t), rgb.length - 2);
    const f = t - k;
    for (let c = 0; c < 3; c++) {
      out[i * 3 + c] = Math.round(rgb[k][c] + f * (rgb[k + 1][c] - rgb[k][c]));
    }
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } });
}

/** Hammer-Aitoff: galactic l, b (radians) → x, y in −1…1 of the ellipse's half axes; l grows to the left. */
function hammer(l, b) {
  const z = Math.sqrt(1 + Math.cos(b) * Math.cos(l / 2));
  return [-(Math.cos(b) * Math.sin(l / 2)) / z, Math.sin(b) / z];
}

/** Reprojects a whole-sky Hammer-Aitoff image (ellipse filling the width, 2 : 1) into the common cut. */
async function fromHammer(input) {
  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const cx = (W - 1) / 2;
  const cy = (H - 1) / 2;
  const rx = (W - 1) / 2;
  const ry = rx / 2;
  const out = Buffer.alloc(MASTER.width * MASTER.height * 3);
  const pixel = (x, y, c) => data[(Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * C + c];
  for (let j = 0; j < MASTER.height; j++) {
    const b = ((60 - (120 * (j + 0.5)) / MASTER.height) * Math.PI) / 180;
    for (let i = 0; i < MASTER.width; i++) {
      const l = ((90 - (180 * (i + 0.5)) / MASTER.width) * Math.PI) / 180;
      const [u, v] = hammer(l, b);
      const x = cx + u * rx;
      const y = cy - v * ry;
      const x0 = Math.floor(x);
      const y0 = Math.floor(y);
      const fx = x - x0;
      const fy = y - y0;
      for (let c = 0; c < 3; c++) {
        const top = pixel(x0, y0, c) * (1 - fx) + pixel(x0 + 1, y0, c) * fx;
        const bottom = pixel(x0, y0 + 1, c) * (1 - fx) + pixel(x0 + 1, y0 + 1, c) * fx;
        out[(j * MASTER.width + i) * 3 + c] = Math.round(top * (1 - fy) + bottom * fy);
      }
    }
  }
  return sharp(out, { raw: { width: MASTER.width, height: MASTER.height, channels: 3 } });
}

/** The common cut of a whole-sky plate carrée image (360° × 180°, l = 0 in the middle). */
async function fromCarAllSky(input) {
  const meta = await sharp(input, { limitInputPixels: false }).metadata();
  const region = { left: Math.round(meta.width / 4), top: Math.round(meta.height / 6), width: Math.round(meta.width / 2), height: Math.round((meta.height * 2) / 3) };
  const buffer = await sharp(input, { limitInputPixels: false }).extract(region).resize(MASTER.width, MASTER.height, { fit: 'fill' }).toBuffer();
  return sharp(buffer);
}

const manifest = {};
await mkdir(OUT, { recursive: true });

async function write(image, width, file) {
  const info = await image
    .clone()
    .resize({ width })
    .webp({ quality: QUALITY })
    .toFile(path.join(OUT, file));
  manifest[file] = { width: info.width, height: info.height };
  console.log(`  ${file} ${info.width}×${info.height} ${Math.round(info.size / 1024)} kB`);
}

for (const [id, src] of Object.entries(sources.views)) {
  console.log(id);
  let image;
  if (src.projection === 'car-cut') {
    const file = await download(skyviewUrl(src.skyview), path.join(CACHE, `${id}.jpg`));
    image = await colourise(file, src.colours, src.stretch ?? 1);
  } else {
    const file = await download(src.url, path.join(CACHE, `${id}${path.extname(new URL(src.url).pathname) || '.jpg'}`));
    image = src.projection === 'hammer' ? await fromHammer(file) : await fromCarAllSky(file);
  }
  const master = sharp(await image.png().toBuffer());
  for (const w of VIEW_WIDTHS) {
    await write(master, w, `${id}-${w}.webp`);
  }
}

for (const [id, src] of Object.entries(sources.photos)) {
  console.log(id);
  const file = await download(src.url, path.join(CACHE, `${id}${path.extname(new URL(src.url).pathname)}`));
  const master = sharp(await readFile(file));
  for (const w of src.widths) {
    await write(master, w, `${id}-${w}.webp`);
  }
}

await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Wrote ${Object.keys(manifest).length} pictures and ${path.relative(ROOT, MANIFEST)}.`);
