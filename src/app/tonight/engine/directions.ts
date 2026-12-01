import { Lang } from '../../core/language';
import { SKY_WORDS } from '../i18n';
import { SkyPosition } from './ephemeris';
import { BandSample } from './band';

/** The eight compass directions. */
export type Compass = 'N' | 'NO' | 'O' | 'SO' | 'S' | 'SW' | 'W' | 'NW';

export interface CompassDirection {
  readonly id: Compass;
  /** "Westen" */
  readonly name: string;
  /** "nach Westen" */
  readonly towards: string;
  /** "im Westen" */
  readonly at: string;
  readonly az: number;
}

const IDS: readonly Compass[] = ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'];

/** The eight directions with their words in a language. */
export function compassIn(lang: Lang): readonly CompassDirection[] {
  return IDS.map((id, i) => {
    const [name, towards, at] = SKY_WORDS[lang].compass[i];
    return { id, name, towards, at, az: i * 45 };
  });
}

const COMPASS_BY_LANG: Readonly<Record<Lang, readonly CompassDirection[]>> = { de: compassIn('de'), en: compassIn('en') };

/** The eight directions in German. */
export const COMPASS: readonly CompassDirection[] = COMPASS_BY_LANG.de;

export function compass(id: Compass, lang: Lang = 'de'): CompassDirection {
  return COMPASS_BY_LANG[lang].find((c) => c.id === id) as CompassDirection;
}

/** The compass direction (of eight) an azimuth points to. */
export function compassWord(az: number, lang: Lang = 'de'): CompassDirection {
  return COMPASS_BY_LANG[lang][Math.round((((az % 360) + 360) % 360) / 45) % 8];
}

/** Band samples must be this high to count for a direction. */
export const MIN_BAND_ALTITUDE = 15;
/** The band "passes overhead" this close to the zenith. */
export const ZENITH_REACH = 30;
/** Half the width of a compass sector. */
export const VIEW_HALF_WIDTH = 45;
/** From this altitude on, an object stands „Fast genau über dir“. */
export const OVERHEAD_ALTITUDE = 70;

/** Angle from `centre` to `az`, −180 to 180; positive is to the right (clockwise) when facing `centre`. */
export function azimuthOffset(az: number, centre: number): number {
  return ((((az - centre) % 360) + 540) % 360) - 180;
}

/** How many band samples above 15° each compass direction sees within ±45°. */
export function sectorScores(samples: readonly BandSample[]): Map<Compass, number> {
  const scores = new Map<Compass, number>();
  for (const c of COMPASS) {
    scores.set(c.id, samples.filter((s) => s.alt >= MIN_BAND_ALTITUDE && Math.abs(azimuthOffset(s.az, c.az)) <= VIEW_HALF_WIDTH).length);
  }
  return scores;
}

export function bandNearZenith(samples: readonly BandSample[]): boolean {
  return samples.some((s) => s.alt >= 90 - ZENITH_REACH);
}

/** Fists at arm's length (one fist ≈ 10°), rounded to halves. */
export function fists(degrees: number): number {
  return Math.round(degrees / 5) / 2;
}

/** 1 → „eine Faust“, 1,5 → „gut eine Faust“, 3 → „drei Fäuste“, 3,5 → „gut drei Fäuste“, 0,5 → „eine halbe Faust“. */
export function fistWords(count: number, lang: Lang = 'de'): string {
  const w = SKY_WORDS[lang];
  return count <= 0 ? w.horizon : w.fistWords(count);
}

/** „gut drei Fäuste hoch“ */
export function heightWords(alt: number, lang: Lang = 'de'): string {
  const f = fists(alt);
  const w = SKY_WORDS[lang];
  return f <= 0 ? w.horizon : w.high(fistWords(f, lang));
}

/** Whole fists for the cards: 37° → „Vier Fäuste“, 12° → „Eine Faust“ (at least one). */
export function wholeFists(alt: number, lang: Lang = 'de'): string {
  return SKY_WORDS[lang].wholeFists(Math.min(9, Math.max(1, Math.round(alt / 10))));
}

/** „Süden · Vier Fäuste hoch“, or „Fast genau über dir“ from 70° on. */
export function positionWords(p: SkyPosition, lang: Lang = 'de'): string {
  const w = SKY_WORDS[lang];
  return p.alt >= OVERHEAD_ALTITUDE ? w.overhead : w.position(compassWord(p.az, lang).name, wholeFists(p.alt, lang));
}

/** From one star to the next: „zwei Fäuste höher, etwas nach links“. */
export function relativeStep(from: SkyPosition, to: SkyPosition, lang: Lang = 'de'): string {
  const w = SKY_WORDS[lang];
  const up = fists(to.alt - from.alt);
  const side = azimuthOffset(to.az, from.az) * Math.cos((((from.alt + to.alt) / 2) * Math.PI) / 180);
  const vertical = up === 0 ? w.sameHeight : w.vertical(fistWords(Math.abs(up), lang), up > 0);
  if (Math.abs(side) < 4) {
    return up === 0 ? w.rightNextToIt : w.straight(vertical, up > 0);
  }
  return w.sideways(vertical, Math.abs(side) < 15, side < 0);
}

/** Angular distance between two positions in the local sky, in degrees. */
export function separation(a: SkyPosition, b: SkyPosition): number {
  const r = Math.PI / 180;
  const c = Math.sin(a.alt * r) * Math.sin(b.alt * r) + Math.cos(a.alt * r) * Math.cos(b.alt * r) * Math.cos((a.az - b.az) * r);
  return Math.acos(Math.min(1, Math.max(-1, c))) / r;
}
