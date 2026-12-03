import { Lang } from './language';

/** Builds a value once per language and keeps it: for data that combines fixed facts with the texts of a language. */
export function perLanguage<T>(build: (lang: Lang) => T): (lang: Lang) => T {
  const cache = new Map<Lang, T>();
  return (lang) => {
    let value = cache.get(lang);
    if (value === undefined) {
      value = build(lang);
      cache.set(lang, value);
    }
    return value;
  };
}

/** The name of the app in each language. */
export const APP_NAME: Readonly<Record<Lang, string>> = { de: 'Die Milchstrasse erleben', en: 'Experience the Milky Way' };

/** The name shown in the browser tab, the same in every language. */
export const TAB_TITLE = 'Beyond Earth';

const de = {
  appName: APP_NAME.de,
  backToSky: 'Zurück zum Himmel',
  back: 'Zurück',
  close: 'Schliessen',
  settings: 'Einstellungen',
  comingSoon: 'Bald verfügbar. Dieser Teil der Reise entsteht gerade.',
  facts: { title: 'Wie genau weiss man das?', close: 'Fakten schliessen', credits: 'Bildnachweise' },
  pages: {
    journey: 'Die Reise',
    myStars: 'Meine Sterne',
    tonight: 'Heute Nacht',
    settings: 'Einstellungen',
  },
};

export type CommonTexts = typeof de;

const en: CommonTexts = {
  appName: APP_NAME.en,
  backToSky: 'Back to the sky',
  back: 'Back',
  close: 'Close',
  settings: 'Settings',
  comingSoon: 'Coming soon. This part of the journey is still being made.',
  facts: { title: 'How do we know this?', close: 'Close the facts', credits: 'Picture credits' },
  pages: {
    journey: 'The journey',
    myStars: 'My stars',
    tonight: 'Tonight',
    settings: 'Settings',
  },
};

/** Texts shared by many pages. */
export const COMMON: Readonly<Record<Lang, CommonTexts>> = { de, en };
