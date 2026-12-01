// Builds src/app/tonight/data/places.json from GeoNames (CC BY 4.0, https://www.geonames.org).
//
// Usage (run by hand when the list should be refreshed):
//   1. Download from https://download.geonames.org/export/dump/ into one folder:
//      cities15000.zip (unzip it), admin1CodesASCII.txt and alternateNamesV2.zip (unzip alternateNamesV2.txt, ~800 MB).
//   2. node scripts/build-places.mjs path/to/that/folder
//
// Keeps towns worldwide, graded by size: Germany, Austria and Switzerland from 15.000 inhabitants (city districts left
// out), the rest of Europe from 50.000, everywhere else from 100.000. Each town gets its GeoNames name, its German and
// English name where they differ (preferred or short names only), its state or province (German names for the
// German-speaking countries as before, GeoNames' names elsewhere, English names for DACH in English), its country code,
// coordinates rounded to 0.01°, the IANA time zone and the population (for ranking search results).
// Adds the International Dark Sky Places of Europe, each at a representative point (see DARK_SKY_PLACES).
import { createReadStream, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const DACH = new Set(['DE', 'AT', 'CH']);
const EUROPE = new Set([
  'AD', 'AL', 'AT', 'AX', 'BA', 'BE', 'BG', 'BY', 'CH', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FO', 'FR', 'GB', 'GG', 'GI', 'GR',
  'HR', 'HU', 'IE', 'IM', 'IS', 'IT', 'JE', 'LI', 'LT', 'LU', 'LV', 'MC', 'MD', 'ME', 'MK', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'RS',
  'RU', 'SE', 'SI', 'SK', 'SM', 'UA', 'VA', 'XK',
]);
const minPopulation = (country) => (DACH.has(country) ? 15_000 : EUROPE.has(country) ? 50_000 : 100_000);

/** German names of the states and cantons, as the app has always shown them. */
const REGIONS_DE = {
  DE: {
    '01': 'Baden-Württemberg', '02': 'Bayern', '03': 'Bremen', '04': 'Hamburg', '05': 'Hessen', '06': 'Niedersachsen',
    '07': 'Nordrhein-Westfalen', '08': 'Rheinland-Pfalz', '09': 'Saarland', '10': 'Schleswig-Holstein', '11': 'Brandenburg',
    '12': 'Mecklenburg-Vorpommern', '13': 'Sachsen', '14': 'Sachsen-Anhalt', '15': 'Thüringen', '16': 'Berlin',
  },
  AT: {
    '01': 'Burgenland', '02': 'Kärnten', '03': 'Niederösterreich', '04': 'Oberösterreich', '05': 'Salzburg', '06': 'Steiermark',
    '07': 'Tirol', '08': 'Vorarlberg', '09': 'Wien',
  },
  CH: {
    AG: 'Aargau', AI: 'Appenzell Innerrhoden', AR: 'Appenzell Ausserrhoden', BE: 'Bern', BL: 'Basel-Landschaft', BS: 'Basel-Stadt',
    FR: 'Freiburg', GE: 'Genf', GL: 'Glarus', GR: 'Graubünden', JU: 'Jura', LU: 'Luzern', NE: 'Neuenburg', NW: 'Nidwalden',
    OW: 'Obwalden', SG: 'St. Gallen', SH: 'Schaffhausen', SO: 'Solothurn', SZ: 'Schwyz', TG: 'Thurgau', TI: 'Tessin', UR: 'Uri',
    VD: 'Waadt', VS: 'Wallis', ZG: 'Zug', ZH: 'Zürich',
  },
};

/** Names GeoNames gets wrong or leaves out, by GeoNames id. */
const NAME_FIXES = {
  2925177: { de: 'Freiburg im Breisgau' },
};

/**
 * International Dark Sky Places in Europe, each at a representative point. The German-speaking ones were checked
 * against darksky.org in November 2026. The others come from the Wikipedia article "Dark-sky preserve" (revision of
 * 19 June 2026); their points are approximate centres and they still have to be checked against darksky.org.
 */
const DARK_SKY_PLACES = [
  { name: 'Sternenpark Westhavelland', en: 'Westhavelland Dark Sky Reserve', cc: 'DE', region: 'Brandenburg', lat: 52.73, lon: 12.23, tz: 'Europe/Berlin' },
  { name: 'Sternenpark Rhön', en: 'Rhön Dark Sky Reserve', cc: 'DE', region: 'Hessen, Bayern, Thüringen', lat: 50.5, lon: 9.94, tz: 'Europe/Berlin' },
  { name: 'Sternenpark Nationalpark Eifel', en: 'Eifel National Park Dark Sky Park', cc: 'DE', region: 'Nordrhein-Westfalen', lat: 50.58, lon: 6.43, tz: 'Europe/Berlin' },
  { name: 'Sternenpark Winklmoosalm', en: 'Winklmoosalm Dark Sky Park', cc: 'DE', region: 'Bayern', lat: 47.66, lon: 12.52, tz: 'Europe/Berlin' },
  { name: 'Sternenpark Nossentiner/Schwinzer Heide', en: 'Nossentiner/Schwinzer Heide Dark Sky Park', cc: 'DE', region: 'Mecklenburg-Vorpommern', lat: 53.57, lon: 12.3, tz: 'Europe/Berlin' },
  { name: 'Sternenpark Kyritz-Ruppiner Heide', en: 'Kyritz-Ruppiner Heide Dark Sky Park', cc: 'DE', region: 'Brandenburg', lat: 53.05, lon: 12.75, tz: 'Europe/Berlin' },
  { name: 'Sternenpark Nationalpark Bayerischer Wald', en: 'Bavarian Forest National Park Dark Sky Park', cc: 'DE', region: 'Bayern', lat: 48.95, lon: 13.42, tz: 'Europe/Berlin' },
  { name: 'Sternenpark Attersee-Traunsee', en: 'Attersee-Traunsee Dark Sky Park', cc: 'AT', region: 'Oberösterreich', lat: 47.85, lon: 13.65, tz: 'Europe/Vienna' },
  { name: 'Sternenpark Eisenwurzen', en: 'Eisenwurzen Dark Sky Park', cc: 'AT', region: 'Oberösterreich, Niederösterreich, Steiermark', lat: 47.78, lon: 14.75, tz: 'Europe/Vienna' },
  { name: 'Naturpark Weißbach', en: 'Weißbach Nature Park', cc: 'AT', region: 'Salzburg', lat: 47.5, lon: 12.77, tz: 'Europe/Vienna' },
  { name: 'Petrova Gora-Biljeg', cc: 'HR', lat: 45.3, lon: 16.1, tz: 'Europe/Zagreb' },
  { name: 'Jelsa', cc: 'HR', lat: 43.17, lon: 16.69, tz: 'Europe/Zagreb', community: true },
  { name: 'Beskydy', cc: 'CZ', lat: 49.45, lon: 18.7, tz: 'Europe/Prague' },
  { name: 'Manětín', cc: 'CZ', lat: 49.99, lon: 13.23, tz: 'Europe/Prague' },
  { name: 'Jizerská oblast tmavé oblohy', en: 'Jizera Dark-Sky Park', cc: 'CZ', lat: 50.85, lon: 15.2, tz: 'Europe/Prague' },
  { name: 'Bulbjerg', cc: 'DK', lat: 57.15, lon: 8.97, tz: 'Europe/Copenhagen' },
  { name: 'Mandø', cc: 'DK', lat: 55.28, lon: 8.56, tz: 'Europe/Copenhagen' },
  { name: 'Møn og Nyord', en: 'Møn and Nyord', cc: 'DK', lat: 54.98, lon: 12.45, tz: 'Europe/Copenhagen' },
  { name: 'Pic du Midi', cc: 'FR', lat: 42.94, lon: 0.14, tz: 'Europe/Paris' },
  { name: 'Alpes Azur Mercantour', cc: 'FR', lat: 44.05, lon: 6.99, tz: 'Europe/Paris' },
  { name: 'Parc national des Cévennes', en: 'Cévennes National Park', cc: 'FR', lat: 44.25, lon: 3.6, tz: 'Europe/Paris' },
  { name: 'Millevaches en Limousin', cc: 'FR', lat: 45.65, lon: 2.0, tz: 'Europe/Paris' },
  { name: 'Ainos', en: 'Mount Aenos National Park', cc: 'GR', lat: 38.14, lon: 20.65, tz: 'Europe/Athens' },
  { name: 'Bükki Nemzeti Park', en: 'Bükk National Park', cc: 'HU', lat: 48.05, lon: 20.45, tz: 'Europe/Budapest' },
  { name: 'Hortobágy', cc: 'HU', lat: 47.6, lon: 21.15, tz: 'Europe/Budapest' },
  { name: 'Zselic', cc: 'HU', lat: 46.2, lon: 17.8, tz: 'Europe/Budapest' },
  { name: 'Kerry Dark Sky Reserve', cc: 'IE', lat: 51.9, lon: -10.1, tz: 'Europe/Dublin' },
  { name: 'De Boschplaat', cc: 'NL', lat: 53.43, lon: 5.42, tz: 'Europe/Amsterdam' },
  { name: 'Lauwersmeer', cc: 'NL', lat: 53.37, lon: 6.22, tz: 'Europe/Amsterdam' },
  { name: 'Sopotnia Wielka', cc: 'PL', lat: 49.6, lon: 19.3, tz: 'Europe/Warsaw', community: true },
  { name: 'Albanyà', cc: 'ES', lat: 42.31, lon: 2.72, tz: 'Europe/Madrid' },
  { name: 'Galloway Forest Park', cc: 'GB', lat: 55.07, lon: -4.45, tz: 'Europe/London' },
  { name: 'Tomintoul and Glenlivet', cc: 'GB', lat: 57.25, lon: -3.37, tz: 'Europe/London' },
  { name: 'Isle of Coll', cc: 'GB', lat: 56.62, lon: -6.56, tz: 'Europe/London', community: true },
  { name: 'Moffat', cc: 'GB', lat: 55.33, lon: -3.44, tz: 'Europe/London', community: true },
  { name: 'North Ronaldsay', cc: 'GB', lat: 59.37, lon: -2.43, tz: 'Europe/London', community: true },
  { name: 'Northumberland Dark Sky Park', cc: 'GB', lat: 55.25, lon: -2.4, tz: 'Europe/London' },
  { name: 'North York Moors', cc: 'GB', lat: 54.39, lon: -0.95, tz: 'Europe/London' },
  { name: 'Yorkshire Dales', cc: 'GB', lat: 54.22, lon: -2.2, tz: 'Europe/London' },
  { name: 'Exmoor', cc: 'GB', lat: 51.14, lon: -3.6, tz: 'Europe/London' },
  { name: 'Bodmin Moor', cc: 'GB', lat: 50.53, lon: -4.6, tz: 'Europe/London' },
  { name: 'West Penwith', cc: 'GB', lat: 50.12, lon: -5.62, tz: 'Europe/London' },
  { name: 'Cranborne Chase', cc: 'GB', lat: 50.98, lon: -2.05, tz: 'Europe/London' },
  { name: 'Bannau Brycheiniog', en: 'Brecon Beacons', cc: 'GB', lat: 51.88, lon: -3.43, tz: 'Europe/London' },
  { name: 'Eryri', en: 'Snowdonia', cc: 'GB', lat: 53.07, lon: -3.93, tz: 'Europe/London' },
  { name: 'Elan Valley', cc: 'GB', lat: 52.27, lon: -3.6, tz: 'Europe/London' },
  { name: 'Ynys Enlli', en: 'Bardsey Island', cc: 'GB', lat: 52.76, lon: -4.79, tz: 'Europe/London' },
  { name: 'Presteigne and Norton', cc: 'GB', lat: 52.28, lon: -3.0, tz: 'Europe/London', community: true },
  { name: 'OM Dark Sky Park', cc: 'GB', lat: 54.7, lon: -7.1, tz: 'Europe/London' },
  { name: 'Sark', cc: 'GG', lat: 49.43, lon: -2.36, tz: 'Europe/Guernsey', community: true },
];

const round = (v) => Math.round(v * 100) / 100;

const folder = process.argv[2];
if (!folder) {
  console.error('Usage: node scripts/build-places.mjs path/to/geonames-folder');
  process.exit(1);
}

/** English (GeoNames) names of the first-level regions: "DE.02" → "Bavaria". */
const admin1 = new Map(
  readFileSync(join(folder, 'admin1CodesASCII.txt'), 'utf8')
    .split('\n')
    .map((line) => line.split('\t'))
    .filter((f) => f.length > 1)
    .map((f) => [f[0], f[1]]),
);

const towns = readFileSync(join(folder, 'cities15000.txt'), 'utf8')
  .split('\n')
  .map((line) => line.split('\t'))
  .filter((f) => f.length > 17 && f[7] !== 'PPLX' && !f[1].includes('(Kreis') && Number(f[14]) >= minPopulation(f[8]))
  .map((f) => {
    const [id, country, code] = [Number(f[0]), f[8], f[10]];
    const regionEn = admin1.get(`${country}.${code}`) ?? '';
    const regionDe = REGIONS_DE[country]?.[code] ?? regionEn;
    return { id, name: f[1], cc: country, region: regionDe, regionEn, lat: round(Number(f[4])), lon: round(Number(f[5])), tz: f[17], pop: Number(f[14]) };
  });

// German and English names: preferred names first, then short names, never colloquial or historic ones.
const wanted = new Map(towns.map((t) => [t.id, t]));
const best = new Map();
const lines = createInterface({ input: createReadStream(join(folder, 'alternateNamesV2.txt'), 'utf8'), crlfDelay: Infinity });
for await (const line of lines) {
  const f = line.split('\t');
  const lang = f[2];
  if ((lang !== 'de' && lang !== 'en') || !wanted.has(Number(f[1])) || f[6] === '1' || f[7] === '1') {
    continue;
  }
  const key = `${f[1]}|${lang}`;
  const rank = f[4] === '1' ? 2 : f[5] === '1' ? 1 : 0;
  const current = best.get(key);
  if (!current || rank > current.rank) {
    best.set(key, { name: f[3], rank });
  }
}

const places = towns
  .map((t) => {
    const fix = NAME_FIXES[t.id] ?? {};
    const de = fix.de ?? best.get(`${t.id}|de`)?.name;
    const en = fix.en ?? best.get(`${t.id}|en`)?.name;
    const place = { name: t.name, cc: t.cc, region: t.region, lat: t.lat, lon: t.lon, tz: t.tz, pop: t.pop };
    if (de && de !== t.name) place.de = de;
    if (en && en !== t.name) place.en = en;
    if (t.regionEn && t.regionEn !== t.region) place.regionEn = t.regionEn;
    return place;
  })
  .sort((a, b) => b.pop - a.pop || a.name.localeCompare(b.name, 'de'));

const dark = DARK_SKY_PLACES.map(({ community, ...p }) => ({ ...p, region: p.region ?? '', pop: 0, dark: true, ...(community ? { community: true } : {}) }));
const all = [...places, ...dark];
const target = join(dirname(fileURLToPath(import.meta.url)), '../src/app/tonight/data/places.json');
writeFileSync(target, JSON.stringify(all) + '\n');
console.log(`${all.length} places (${places.length} towns, ${dark.length} dark-sky places) written to ${target}`);
