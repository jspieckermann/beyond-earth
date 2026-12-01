import { Lang } from './language';

/** Letters that only German uses; in an English text they point to a text that was not translated. */
const GERMAN_LETTERS = /[äöüÄÖÜß]/;

/**
 * The problems of a pair of catalogs, empty when they are complete: the same keys and kinds of value in both
 * languages, no text empty in only one language, and no German letters in English texts (names that keep them are allowed by `keep`).
 */
export function catalogProblems(catalogs: Readonly<Record<Lang, unknown>>, keep: readonly string[] = []): string[] {
  const problems: string[] = [];
  const allowed = (text: string) => keep.some((k) => text.includes(k));
  const walk = (de: unknown, en: unknown, path: string): void => {
    if (typeof de !== typeof en || Array.isArray(de) !== Array.isArray(en)) {
      problems.push(`${path}: ${typeof de} in German, ${typeof en} in English`);
      return;
    }
    if (typeof de === 'string' && typeof en === 'string') {
      // A text left empty on purpose (no Aha for the Earth) is empty in both languages.
      if (!de.trim() !== !en.trim()) {
        problems.push(`${path}: empty text`);
      }
      if (GERMAN_LETTERS.test(en) && !allowed(en)) {
        problems.push(`${path}: German letters in English "${en}"`);
      }
      return;
    }
    if (Array.isArray(de) && Array.isArray(en)) {
      if (de.length !== en.length) {
        problems.push(`${path}: ${de.length} entries in German, ${en.length} in English`);
      }
      de.slice(0, en.length).forEach((d, i) => walk(d, en[i], `${path}[${i}]`));
      return;
    }
    if (de && en && typeof de === 'object' && typeof en === 'object') {
      const keys = new Set([...Object.keys(de), ...Object.keys(en)]);
      for (const key of keys) {
        if (!(key in de) || !(key in en)) {
          problems.push(`${path}.${key}: missing in ${key in de ? 'English' : 'German'}`);
          continue;
        }
        walk((de as Record<string, unknown>)[key], (en as Record<string, unknown>)[key], `${path}.${key}`);
      }
    }
  };
  walk(catalogs.de, catalogs.en, '');
  return problems;
}
