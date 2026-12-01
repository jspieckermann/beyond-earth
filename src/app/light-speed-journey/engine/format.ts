import { formatNumber } from '../../core/format';
import { Lang } from '../../core/language';
import { LIGHT_SPEED_TEXT } from '../i18n';

/** Formatting of the travel planner's numbers, in German or English. */

const SECONDS_PER_YEAR = 365.25 * 86400;
const SPEED_OF_LIGHT_KMS = 299_792.458;
/** Kilometres per light-year. */
export const KM_PER_LIGHT_YEAR = 9.4607e12;

function num(lang: Lang, value: number, maxFraction = 0): string {
  return formatNumber(lang, value, { maximumFractionDigits: maxFraction });
}

/** A duration given in years, in its most familiar unit: seconds, minutes, hours, days, years, million or billion years. */
export function formatDuration(years: number, lang: Lang = 'de'): string {
  const u = LIGHT_SPEED_TEXT[lang].units;
  const seconds = years * SECONDS_PER_YEAR;
  if (seconds < 60) {
    return `${num(lang, seconds, seconds < 10 ? 1 : 0)} ${u.seconds}`;
  }
  if (seconds < 3600) {
    const minutes = Math.round(seconds / 60);
    return `${num(lang, minutes)} ${u.minutes(minutes)}`;
  }
  if (seconds < 86_400) {
    return `${num(lang, seconds / 3600, 1)} ${u.hours}`;
  }
  if (years < 1) {
    const days = Math.round(seconds / 86_400);
    return `${num(lang, days)} ${u.days(days)}`;
  }
  if (years < 100) {
    return u.years(num(lang, years, 1));
  }
  if (years < 1e6) {
    return u.years(num(lang, Math.round(years)));
  }
  if (years < 1e9) {
    return `${num(lang, years / 1e6, 1)} ${u.millionYears}`;
  }
  return `${num(lang, years / 1e9, 1)} ${u.billionYears}`;
}

/**
 * A speed as a fraction of c, shown as a percentage without the sign: two significant digits below 1 % ("0,0057"),
 * three up to 99 % ("10,4"), and up to four decimals above ("99,9999"), so every slider step shows.
 */
export function formatPercent(beta: number, lang: Lang = 'de'): string {
  const percent = beta * 100;
  if (percent >= 99) {
    return num(lang, Number(percent.toFixed(4)), 4);
  }
  return formatNumber(lang, percent, { maximumSignificantDigits: percent < 1 ? 2 : 3 });
}

/** A speed as a fraction of c, in km per second: "17", "29.979" (German) or "29,979" (English). */
export function formatKms(beta: number, lang: Lang = 'de'): string {
  const kms = beta * SPEED_OF_LIGHT_KMS;
  return num(lang, kms, kms < 10 ? 1 : 0);
}

/** A whole count with thousands separators: "2.991" (German), "2,991" (English). */
export function formatCount(value: number, lang: Lang = 'de'): string {
  return num(lang, value);
}

/** A distance given in light-years, for the destination list: km for the solar system, light-years beyond. */
export function formatDistance(lightYears: number, lang: Lang = 'de'): string {
  const u = LIGHT_SPEED_TEXT[lang].units;
  if (lightYears < 0.01) {
    const km = lightYears * KM_PER_LIGHT_YEAR;
    if (km < 1e6) {
      return `${num(lang, km)} km`;
    }
    if (km < 1e9) {
      return `${num(lang, km / 1e6)} ${u.millionKm}`;
    }
    return `${num(lang, km / 1e9, 1)} ${u.billionKm}`;
  }
  if (lightYears < 10) {
    return `${num(lang, lightYears, 2)} ${u.lightYears}`;
  }
  if (lightYears < 1e6) {
    return `${u.about}${num(lang, lightYears)} ${u.lightYears}`;
  }
  if (lightYears < 1e9) {
    return `${u.about}${num(lang, lightYears / 1e6, 1)} ${u.millionLightYears}`;
  }
  return `${u.about}${num(lang, lightYears / 1e9, 1)} ${u.billionLightYears}`;
}
