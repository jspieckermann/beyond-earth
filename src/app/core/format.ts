import { Lang } from './language';

/** The locale behind each language: German as in Germany, English with British (day-month, metric) habits. */
export const LOCALE: Readonly<Record<Lang, string>> = { de: 'de-DE', en: 'en-GB' };

const numberFormats = new Map<string, Intl.NumberFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();

/** A cached number format for a language: "1.234,5" in German, "1,234.5" in English. */
export function numberFormat(lang: Lang, options: Intl.NumberFormatOptions = {}): Intl.NumberFormat {
  const key = `${lang}|${JSON.stringify(options)}`;
  let format = numberFormats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(LOCALE[lang], options);
    numberFormats.set(key, format);
  }
  return format;
}

/** A cached date format for a language. */
export function dateFormat(lang: Lang, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${lang}|${JSON.stringify(options)}`;
  let format = dateFormats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(LOCALE[lang], options);
    dateFormats.set(key, format);
  }
  return format;
}

/** A number in the language's format. */
export function formatNumber(lang: Lang, value: number, options: Intl.NumberFormatOptions = {}): string {
  return numberFormat(lang, options).format(value);
}

/** Lower case by the language's rules, for searches and file names. */
export function lowerCase(lang: Lang, text: string): string {
  return text.toLocaleLowerCase(LOCALE[lang]);
}
