#!/usr/bin/env node
/**
 * Builds the pictures of Modul F "Die Augen im All" into public/eyes/img.
 *
 * Reads src/app/eyes-in-space/data/picture-sources.json, downloads every original once into .asset-cache/eyes/
 * (git-ignored) and writes WebP files with sharp. The outputs are committed, so app builds never fetch anything.
 * Sources, credits and licences: openspec/changes/add-eyes-in-space/credits-review.md and
 * src/app/eyes-in-space/data/credits.ts.
 *
 * Every file is named after its long side: <stem>-<long side>.webp, for the sizes in `widths` (640 … 2560). Panoramas wider
 * than 2 : 1 also get `panoramaWidth` (5120), so that they stay sharp when zoomed. Nothing is enlarged: an original smaller
 * than a size stops at its own long side, which becomes its largest file. The manifest
 * src/app/eyes-in-space/data/pictures.json lists, per stem, every file's long side and its real width and height, which the
 * app needs for `srcset` and to lay pictures out before they load.
 *
 * Outputs:
 *   <stem>-*.webp                    the 20 gallery pictures (10 per telescope) and the two telescope photos of the start
 *   cmp-<pair>-{hubble,webb}-*.webp  the comparison pairs, the Webb picture laid into Hubble's frame by `transform`
 *
 * A pair's `webb.blackout` lists polygons (corners as fractions of the original) that are painted black: the parts of
 * the frame where Webb took no picture, which the official comparison images fill with grey.
 *
 *   node scripts/build-eyes-assets.mjs           build everything
 *   node scripts/build-eyes-assets.mjs --check   only verify that the manifest and all its files exist
 */
import { createWriteStream, existsSync } from 'node:fs';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.asset-cache', 'eyes');
const OUT = path.join(ROOT, 'public', 'eyes', 'img');
const DATA = path.join(ROOT, 'src', 'app', 'eyes-in-space', 'data');
const SOURCES = path.join(DATA, 'picture-sources.json');
const MANIFEST = path.join(DATA, 'pictures.json');
const USER_AGENT = 'beyond-earth-asset-script/1.0 (offline build script)';
const QUALITY = 72;
/** Pictures wider than this (width : height) count as panoramas. */
const PANORAMA_RATIO = 2;

const sources = JSON.parse(await readFile(SOURCES, 'utf8'));

if (process.argv.includes('--check')) {
  if (!existsSync(MANIFEST)) {
    console.error(`Missing ${path.relative(ROOT, MANIFEST)}`);
    process.exit(1);
  }
  const manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
  const stems = [
    ...Object.keys(sources.pictures),
    ...Object.keys(sources.pairs).flatMap((pair) => [`cmp-${pair}-hubble`, `cmp-${pair}-webb`]),
  ];
  const missingStems = stems.filter((s) => !manifest[s]);
  const missingFiles = stems
    .filter((s) => manifest[s])
    .flatMap((s) => manifest[s].files.map((f) => `${s}-${f.size}.webp`))
    .filter((f) => !existsSync(path.join(OUT, f)));
  if (missingStems.length || missingFiles.length) {
    console.error(`Missing in manifest: ${missingStems.join(', ') || '–'}\nMissing files: ${missingFiles.join(', ') || '–'}`);
    process.exit(1);
  }
  const fileCount = stems.reduce((n, s) => n + manifest[s].files.length, 0);
  console.log(`All ${stems.length} pictures of Modul F are present (${fileCount} files).`);
  process.exit(0);
}

const { default: sharp } = await import('sharp');
sharp.cache(false);
/** The largest originals (Pillars of Creation, Webb: 8423 × 14589) exceed sharp's default pixel limit. */
const open = (input) => sharp(input, { limitInputPixels: false, sequentialRead: true });

/** Downloads a URL once into the cache, streaming to disk (some originals are several hundred MB). */
async function download(url) {
  const file = path.join(CACHE, decodeURIComponent(new URL(url).pathname.split('/').pop()));
  if (existsSync(file)) {
    return file;
  }
  await mkdir(CACHE, { recursive: true });
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.ok && res.body) {
      const partial = `${file}.part`;
      await pipeline(Readable.fromWeb(res.body), createWriteStream(partial));
      await rename(partial, file);
      return file;
    }
    if (res.status !== 429 && res.status < 500) {
      throw new Error(`${res.status} for ${url}`);
    }
    await new Promise((r) => setTimeout(r, 5000 * attempt));
  }
  throw new Error(`Gave up on ${url}`);
}

/** The long sides to write for a picture of the given size: the listed sizes up to its own long side, never larger. */
function sizesFor(width, height, list) {
  const long = Math.max(width, height);
  const sizes = list.filter((s) => s <= long);
  const largest = list[list.length - 1];
  if (long < largest && !sizes.includes(long)) {
    sizes.push(long);
  }
  return sizes.length ? sizes : [long];
}

/** Writes <stem>-<size>.webp for every size from a decoded master, returning the manifest entry. */
async function writeSizes(stem, master, sizes) {
  const { width, height } = await sharp(master).metadata();
  const files = [];
  for (const size of sizes) {
    const scale = size / Math.max(width, height);
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    const file = path.join(OUT, `${stem}-${size}.webp`);
    await sharp(master).resize(w, h, { fit: 'fill' }).webp({ quality: QUALITY, effort: 5 }).toFile(file);
    files.push({ size, width: w, height: h });
  }
  const largest = files[files.length - 1];
  return { width: largest.width, height: largest.height, files };
}

/** Decodes an original (optionally cut by fractions) and scales it once to the largest size, as a lossless master. */
async function master(file, maxLong, crop) {
  let image = open(file).rotate();
  const meta = await open(file).metadata();
  let width = meta.width;
  let height = meta.height;
  if (crop) {
    const region = {
      left: Math.round(crop.left * width),
      top: Math.round(crop.top * height),
      width: Math.round(crop.width * width),
      height: Math.round(crop.height * height),
    };
    image = image.extract(region);
    width = region.width;
    height = region.height;
  }
  const scale = Math.min(1, maxLong / Math.max(width, height));
  const buffer = await image
    .resize(Math.round(width * scale), Math.round(height * scale), { fit: 'fill' })
    .removeAlpha()
    .png({ compressionLevel: 1 })
    .toBuffer();
  return { buffer, width, height };
}

/** Paints polygons (corners as fractions of the picture) black on a decoded master. */
async function blackout(buffer, polygons) {
  const { width, height } = await sharp(buffer).metadata();
  const shapes = polygons
    .map((corners) => `<polygon fill="#000" points="${corners.map(([x, y]) => `${x * width},${y * height}`).join(' ')}"/>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${shapes}</svg>`;
  return sharp(buffer)
    .composite([{ input: Buffer.from(svg) }])
    .png({ compressionLevel: 1 })
    .toBuffer();
}

await mkdir(OUT, { recursive: true });
const manifest = {};
const { widths, panoramaWidth } = sources;

for (const [stem, picture] of Object.entries(sources.pictures)) {
  const file = await download(picture.url);
  const meta = await open(file).metadata();
  const panorama = meta.width / meta.height > PANORAMA_RATIO;
  const list = panorama ? [...widths, panoramaWidth] : widths;
  const { buffer } = await master(file, list[list.length - 1], picture.crop);
  manifest[stem] = await writeSizes(stem, buffer, sizesFor(meta.width, meta.height, list));
  console.log(`${stem}: ${meta.width} × ${meta.height}${panorama ? ' (panorama)' : ''} → ${manifest[stem].files.map((f) => f.size).join(', ')}`);
}

const isIdentity = (t) => t.rotation === 0 && t.scale === 1 && t.dx === 0 && t.dy === 0;

for (const [pair, { hubble, webb, transform }] of Object.entries(sources.pairs)) {
  const hubbleFile = await download(hubble.url);
  const webbFile = await download(webb.url);
  const h = await open(hubbleFile).metadata();
  const w = await open(webbFile).metadata();
  const maxLong = widths[widths.length - 1];
  const hubbleMaster = (await master(hubbleFile, maxLong)).buffer;
  let webbMaster;
  if (isIdentity(transform)) {
    if (h.width !== w.width || h.height !== w.height) {
      throw new Error(`${pair}: the pair differs in size (${h.width} × ${h.height} / ${w.width} × ${w.height}) but has no transform`);
    }
    webbMaster = (await master(webbFile, maxLong)).buffer;
  } else {
    // Lay Webb into Hubble's frame: rotate, scale, then cut Hubble's frame at the offset.
    const rotated = await open(webbFile).rotate(transform.rotation, { background: '#000' }).png({ compressionLevel: 1 }).toBuffer();
    const r = await sharp(rotated, { limitInputPixels: false }).metadata();
    const scaled = await sharp(rotated, { limitInputPixels: false })
      .resize(Math.round(r.width * transform.scale))
      .extend({ top: h.height, bottom: h.height, left: h.width, right: h.width, background: '#000' })
      .extract({ left: h.width + transform.dx, top: h.height + transform.dy, width: h.width, height: h.height })
      .png({ compressionLevel: 1 })
      .toBuffer();
    webbMaster = (await master(scaled, maxLong)).buffer;
  }
  if (webb.blackout?.length) {
    webbMaster = await blackout(webbMaster, webb.blackout);
  }
  const sizes = sizesFor(h.width, h.height, widths);
  manifest[`cmp-${pair}-hubble`] = await writeSizes(`cmp-${pair}-hubble`, hubbleMaster, sizes);
  manifest[`cmp-${pair}-webb`] = await writeSizes(`cmp-${pair}-webb`, webbMaster, sizes);
  console.log(`cmp-${pair}: ${h.width} × ${h.height}`);
}

await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
let bytes = 0;
for (const [stem, entry] of Object.entries(manifest)) {
  for (const f of entry.files) {
    bytes += (await stat(path.join(OUT, `${stem}-${f.size}.webp`))).size;
  }
}
console.log(`Wrote ${Object.keys(manifest).length} pictures (${(bytes / 1e6).toFixed(1)} MB) and ${path.relative(ROOT, MANIFEST)}.`);
