import { Lang } from '../../core/language';
import { formatNumber } from '../../core/format';

/** Metres in one light year (IAU, Julian year). */
export const LIGHT_YEAR_M = 9.4607304725808e15;
/** Speed of light in m/s. */
export const SPEED_OF_LIGHT = 299_792_458;

const SECONDS_PER_DAY = 86_400;
const DAYS_PER_YEAR = 365.25;
/** Age of the universe in years; light times beyond this are shown as "seit 13,8 Mrd. Jahren". */
const AGE_OF_UNIVERSE_YEARS = 13.8e9;

/** German number with at most `fraction` decimals (no trailing zeros). */
export function de(value: number, fraction = 0): string {
  return num('de', value, fraction);
}

/** A number in a language's format with at most `fraction` decimals (no trailing zeros). */
export function num(lang: Lang, value: number, fraction = 0): string {
  return formatNumber(lang, value, { minimumFractionDigits: 0, maximumFractionDigits: fraction });
}

/** Rounds to the nearest multiple of `step`. */
const roundTo = (value: number, step: number) => Math.round(value / step) * step;

const UNITS = {
  de: {
    million: 'Mio. km',
    billion: 'Mrd. km',
    lightYears: 'Lichtjahre',
    millionLightYears: 'Mio. Lichtjahre',
    billionLightYears: 'Mrd. Lichtjahre',
    days: 'Tage',
    years: (n: string) => `${n} Jahre`,
    millionYears: 'Mio. Jahre',
    sinceUniverse: 'seit 13,8 Mrd. Jahren',
  },
  en: {
    million: 'million km',
    billion: 'billion km',
    lightYears: 'light-years',
    millionLightYears: 'million light-years',
    billionLightYears: 'billion light-years',
    days: 'days',
    years: (n: string) => (n === '1' ? '1 year' : `${n} years`),
    millionYears: 'million years',
    sinceUniverse: 'for 13.8 billion years',
  },
} as const;

/** True when formatDistance gives this distance in light-years: its light time would only say the same again. */
export const isInLightYears = (metres: number): boolean => metres / LIGHT_YEAR_M >= 0.1;

/** True when a distance written as text is in light-years ("ca. 4,37 Lichtjahre", "2.5 million light-years"). */
export const namesLightYears = (distance: string): boolean => /lichtjahr|light-year/i.test(distance);

/** A distance in metres in its most familiar unit, in a language's format. */
export function formatDistance(metres: number, lang: Lang = 'de'): string {
  const u = UNITS[lang];
  const n = (value: number, fraction = 0) => num(lang, value, fraction);
  const km = metres / 1000;
  if (km < 1e6) {
    return `${n(Math.round(km))} km`;
  }
  if (km < 1e9) {
    const mio = km / 1e6;
    return `${n(mio, mio < 100 ? 1 : 0)} ${u.million}`;
  }
  const ly = metres / LIGHT_YEAR_M;
  if (ly < 0.1) {
    const mrd = km / 1e9;
    return `${n(mrd, mrd < 100 ? 1 : 0)} ${u.billion}`;
  }
  if (ly < 10) {
    return `${n(ly, 2)} ${u.lightYears}`;
  }
  if (ly < 1000) {
    return `${n(Math.round(ly))} ${u.lightYears}`;
  }
  if (ly < 1e6) {
    return `${n(roundTo(ly, 100))} ${u.lightYears}`;
  }
  if (ly < 1e9) {
    return `${n(ly / 1e6, 1)} ${u.millionLightYears}`;
  }
  return `${n(ly / 1e9)} ${u.billionLightYears}`;
}

/** How long light needs for a distance in metres, in a language's format. */
export function formatLightTime(metres: number, lang: Lang = 'de'): string {
  const u = UNITS[lang];
  const n = (value: number, fraction = 0) => num(lang, value, fraction);
  const s = metres / SPEED_OF_LIGHT;
  if (s < 60) {
    return `${n(s, s < 1 ? 2 : 1)} s`;
  }
  if (s < 3600) {
    const min = Math.floor(s / 60);
    const sec = Math.round(s % 60);
    return sec ? `${min} min ${sec} s` : `${min} min`;
  }
  if (s < 2 * SECONDS_PER_DAY) {
    const h = Math.floor(s / 3600);
    const min = Math.round((s % 3600) / 60);
    return `${h} h ${min} min`;
  }
  const days = s / SECONDS_PER_DAY;
  if (days < DAYS_PER_YEAR) {
    return `${n(Math.round(days))} ${u.days}`;
  }
  const years = days / DAYS_PER_YEAR;
  if (years < 10) {
    return u.years(n(years, 1));
  }
  if (years < 1e6) {
    return u.years(n(years < 1000 ? Math.round(years) : roundTo(years, 100)));
  }
  if (years < AGE_OF_UNIVERSE_YEARS) {
    return `${n(years / 1e6, 1)} ${u.millionYears}`;
  }
  return u.sinceUniverse;
}
