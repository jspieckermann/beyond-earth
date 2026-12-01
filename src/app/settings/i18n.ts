import { Lang } from '../core/language';

const de = {
  heading: 'Einstellungen',
  back: 'Zurück',
  night: {
    name: 'Nachtmodus',
    description:
      'Färbt die ganze Anwendung dunkelrot auf Schwarz, ohne Weiss und Blau. So blendet das Handy draussen nicht, und deine Augen bleiben an die Dunkelheit gewöhnt.',
    hint: 'Dreh auch die Helligkeit deines Bildschirms herunter. Das kann die Anwendung nicht für dich tun.',
  },
  vibration: {
    name: 'Vibration',
    description: 'Ein kurzer Impuls, wenn die Reise nach draussen an einer Stufe einrastet. Nur auf Geräten, die vibrieren können.',
  },
  language: {
    name: 'Sprache',
    description: 'In welcher Sprache die Anwendung spricht. Die Wahl gilt sofort und bleibt auf diesem Gerät.',
  },
};

export type SettingsTexts = typeof de;

const en: SettingsTexts = {
  heading: 'Settings',
  back: 'Back',
  night: {
    name: 'Night mode',
    description:
      'Turns the whole app dark red on black, without white or blue. That way your phone does not dazzle you outdoors, and your eyes stay used to the dark.',
    hint: 'Turn down the brightness of your screen as well. The app cannot do that for you.',
  },
  vibration: {
    name: 'Vibration',
    description: 'A short pulse when the journey outwards snaps into a stage. Only on devices that can vibrate.',
  },
  language: {
    name: 'Language',
    description: 'The language the app speaks. Your choice applies at once and stays on this device.',
  },
};

export const SETTINGS_TEXT: Readonly<Record<Lang, SettingsTexts>> = { de, en };

/** Each language named in itself, as offered in the language choice. */
export const LANGUAGE_NAMES: Readonly<Record<Lang, string>> = { de: 'Deutsch', en: 'English' };
