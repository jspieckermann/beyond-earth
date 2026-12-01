import { Service, signal } from '@angular/core';
import { LOCALE } from '../../core/format';
import { Lang } from '../../core/language';
import { DarknessLevel, PlaceLabel, StoredPlace } from '../../core/models';

/** A place from the shipped list (GeoNames towns and International Dark Sky Places). */
export interface ListedPlace {
  /** GeoNames' name (often the English or the local form). */
  readonly name: string;
  /** The German and English names, where they differ from `name`. */
  readonly de?: string;
  readonly en?: string;
  /** ISO country code. */
  readonly cc: string;
  /** State or province (German names for Germany, Austria and Switzerland); empty for some dark-sky places. */
  readonly region: string;
  /** The English name of the state, where it differs. */
  readonly regionEn?: string;
  readonly lat: number;
  readonly lon: number;
  /** IANA time zone. */
  readonly tz: string;
  readonly pop: number;
  /** An International Dark Sky Place. */
  readonly dark?: boolean;
  /** A dark-sky community: a town rather than a park. */
  readonly community?: boolean;
}

export type PlaceList = readonly ListedPlace[];

/** Most suggestions shown at a time. */
export const MAX_SUGGESTIONS = 8;

/** The list, in its own chunk: loaded in the background when „Heute Nacht“ opens. */
export const loadPlaceList = (): Promise<PlaceList> => import('./places.json').then((m) => m.default as PlaceList);

/** The place list once loaded; `list` stays `null` until then. */
@Service()
export class PlaceListLoader {
  private readonly state = signal<PlaceList | null>(null);
  private loading: Promise<PlaceList> | null = null;

  readonly list = this.state.asReadonly();

  load(): Promise<PlaceList> {
    this.loading ??= loadPlaceList().then((list) => {
      this.state.set(list);
      return list;
    });
    return this.loading;
  }
}

const WORDS: Readonly<Record<Lang, { readonly darkSky: string; readonly device: string; readonly deviceNear: (town: string) => string; readonly rounded: string }>> = {
  de: { darkSky: 'Sternenpark', device: 'Dein Standort', deviceNear: (town) => `Dein Standort (${town})`, rounded: 'Gerundeter Standort' },
  en: { darkSky: 'Dark-sky park', device: 'Your location', deviceNear: (town) => `Your location (${town})`, rounded: 'Rounded location' },
};

const countryNames = new Map<Lang, Intl.DisplayNames>();

/** A country's name in a language, from the browser ("DE" → "Deutschland" / "Germany"). */
export function countryName(cc: string, lang: Lang): string {
  let names = countryNames.get(lang);
  if (!names) {
    names = new Intl.DisplayNames([LOCALE[lang]], { type: 'region' });
    countryNames.set(lang, names);
  }
  return names.of(cc) ?? cc;
}

/** The name shown in a language: the German or English name where there is one, else GeoNames' name. */
export function placeName(p: ListedPlace, lang: Lang): string {
  return (lang === 'de' ? p.de : p.en) ?? p.name;
}

/** "Bayern" in Germany, "Oberösterreich, Österreich" / "Scotland, United Kingdom" elsewhere; dark-sky places marked. */
export function placeRegion(p: ListedPlace, lang: Lang): string {
  const state = lang === 'en' ? (p.regionEn ?? p.region) : p.region;
  const parts = p.cc === 'DE' && state ? [state] : [state, countryName(p.cc, lang)].filter(Boolean);
  const where = parts.join(', ');
  return p.dark && !p.community ? `${WORDS[lang].darkSky} · ${where}` : where;
}

/** Name and region in both languages, stored with a chosen place so every page can show it in either language. */
export function placeLabels(p: ListedPlace): Readonly<Record<Lang, PlaceLabel>> {
  return {
    de: { name: placeName(p, 'de'), region: placeRegion(p, 'de') },
    en: { name: placeName(p, 'en'), region: placeRegion(p, 'en') },
  };
}

/** The stored form of a listed place. */
export function storedPlace(p: ListedPlace): StoredPlace {
  const labels = placeLabels(p);
  return { name: labels.de.name, region: labels.de.region, labels, lat: p.lat, lon: p.lon, tz: p.tz, source: 'list' };
}

/** Lower case, umlauts and ß spelled out or dropped, other diacritics removed: "Zürich" matches "zurich" and "zuerich". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** "zürich" also as "zuerich". */
function spelledOut(text: string): string {
  return normalize(text.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue'));
}

interface Indexed {
  readonly place: ListedPlace;
  readonly keys: readonly string[];
}

const indexes = new WeakMap<PlaceList, readonly Indexed[]>();

/** Every name of every place, normalized and spelled out, built once per list. */
function indexed(list: PlaceList): readonly Indexed[] {
  let index = indexes.get(list);
  if (!index) {
    index = list.map((place) => {
      const names = [place.name, place.de, place.en].filter((n): n is string => !!n);
      return { place, keys: [...new Set(names.flatMap((n) => [normalize(n), spelledOut(n)]))] };
    });
    indexes.set(list, index);
  }
  return index;
}

/** 0 = the name starts with the query, 1 = a word of the name does, 2 = it contains it, -1 = no match. */
function rank(keys: readonly string[], query: string): number {
  let best = -1;
  for (const key of keys) {
    const r = key.startsWith(query) ? 0 : key.includes(` ${query}`) ? 1 : key.includes(query) ? 2 : -1;
    if (r >= 0 && (best < 0 || r < best)) {
      best = r;
    }
  }
  return best;
}

/** Places matching the query by any of their names: prefix matches first, then word starts, then any part; larger places first. */
export function searchPlaces(list: PlaceList, query: string, limit = MAX_SUGGESTIONS): ListedPlace[] {
  const q = normalize(query);
  const variants = [...new Set([q, spelledOut(query)])].filter((v) => v.length > 0);
  if (variants.length === 0) {
    return [];
  }
  const hits: { place: ListedPlace; rank: number }[] = [];
  for (const entry of indexed(list)) {
    const ranks = variants.map((v) => rank(entry.keys, v)).filter((r) => r >= 0);
    if (ranks.length) {
      hits.push({ place: entry.place, rank: Math.min(...ranks) });
    }
  }
  return hits
    .sort((a, b) => a.rank - b.rank || b.place.pop - a.place.pop || a.place.name.localeCompare(b.place.name, 'de'))
    .slice(0, limit)
    .map((h) => h.place);
}

/** From this population on, a town's darkness is suggested as „Mitten in der Stadt“. */
export const BIG_CITY = 500_000;

/** The darkness suggested for a place: 5 for a dark-sky place, 1 for a big city, 2 otherwise and for the device location. */
export function suggestedDarkness(place: ListedPlace | null): DarknessLevel {
  if (!place) {
    return 2;
  }
  if (place.dark) {
    return 5;
  }
  return place.pop >= BIG_CITY ? 1 : 2;
}

const REASONS: Readonly<Record<Lang, { readonly device: string; readonly dark: string; readonly big: string; readonly town: string }>> = {
  de: {
    device: 'Vorgeschlagen für deinen Standort.',
    dark: 'Vorgeschlagen für einen Sternenpark.',
    big: 'Vorgeschlagen für eine Grossstadt.',
    town: 'Vorgeschlagen für eine Stadt.',
  },
  en: {
    device: 'Suggested for your location.',
    dark: 'Suggested for a dark-sky place.',
    big: 'Suggested for a big city.',
    town: 'Suggested for a town.',
  },
};

/** Why a level is suggested, shown below the darkness choice: „Vorgeschlagen für eine Grossstadt.“ */
export function suggestionReason(place: ListedPlace | null, lang: Lang = 'de'): string {
  const r = REASONS[lang];
  if (!place) {
    return r.device;
  }
  if (place.dark) {
    return r.dark;
  }
  return place.pop >= BIG_CITY ? r.big : r.town;
}

const RAD = Math.PI / 180;
const EARTH_KM = 6371;

/** Distance between two points in km (equirectangular, good enough for "nearest"). */
function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const x = (b.lon - a.lon) * RAD * Math.cos(((a.lat + b.lat) / 2) * RAD);
  const y = (b.lat - a.lat) * RAD;
  return Math.hypot(x, y) * EARTH_KM;
}

/**
 * Suggestions before anything is typed: the two dark-sky places nearest to `near` (the stored place); without one,
 * nearest to the largest listed town in the device's time zone; without such a town, two in Germany.
 */
export function darkSkySuggestions(list: PlaceList, near: { lat: number; lon: number } | null, deviceTz: string, count = 2): ListedPlace[] {
  const dark = list.filter((p) => p.dark);
  const anchor = near ?? list.find((p) => !p.dark && p.tz === deviceTz) ?? null;
  if (!anchor) {
    return dark.filter((p) => p.cc === 'DE').slice(0, count);
  }
  return [...dark].sort((a, b) => km(anchor, a) - km(anchor, b)).slice(0, count);
}

/** The listed place a stored place came from: same coordinates (±0,001°) and one of its names, also a German one stored earlier. */
export function listedPlace(list: PlaceList, stored: StoredPlace): ListedPlace | null {
  const names = new Set([stored.name, stored.labels?.de.name, stored.labels?.en.name].filter(Boolean));
  return (
    list.find(
      (p) => Math.abs(p.lat - stored.lat) < 0.001 && Math.abs(p.lon - stored.lon) < 0.001 && [p.name, p.de, p.en].some((n) => !!n && names.has(n)),
    ) ?? null
  );
}

/** A town counts as „near“ the device location up to this distance. */
export const NEAR_KM = 25;

/**
 * The listed town nearest to a position, within `NEAR_KM`; dark-sky places are left out. Looked up in the shipped
 * list on the device, no service is asked.
 */
export function nearestTown(list: PlaceList, lat: number, lon: number): ListedPlace | null {
  let best: ListedPlace | null = null;
  let bestKm = NEAR_KM;
  for (const p of list) {
    if (p.dark) {
      continue;
    }
    const d = km({ lat, lon }, p);
    if (d <= bestKm) {
      best = p;
      bestKm = d;
    }
  }
  return best;
}

/** „Dein Standort (Hamburg)“ / "Your location (Hamburg)", or without a town when none is near; the region says it is rounded. */
export function deviceLabels(list: PlaceList, lat: number, lon: number): Readonly<Record<Lang, PlaceLabel>> {
  const town = nearestTown(list, lat, lon);
  const label = (lang: Lang): PlaceLabel => ({
    name: town ? WORDS[lang].deviceNear(placeName(town, lang)) : WORDS[lang].device,
    region: WORDS[lang].rounded,
  });
  return { de: label('de'), en: label('en') };
}

/** The stored form of the device location. */
export function devicePlace(list: PlaceList, lat: number, lon: number, tz: string): StoredPlace {
  const labels = deviceLabels(list, lat, lon);
  return { name: labels.de.name, labels, lat, lon, tz, source: 'device' };
}

/** A stored place's name and region in a language; places stored before both languages existed show their German label. */
export function labelOf(p: StoredPlace, lang: Lang): PlaceLabel {
  return p.labels?.[lang] ?? { name: p.name, region: p.region ?? '' };
}
