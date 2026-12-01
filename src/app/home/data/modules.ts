import { perLanguage } from '../../core/i18n';
import { Lang } from '../../core/language';
import { ModuleId } from '../../core/models';

/** Width and height of the sky stage the module positions are expressed in. */
export const SKY_WIDTH = 390;
export const SKY_HEIGHT = 600;

/** The texts of a module in one language. */
export interface ModuleText {
  /** Full title, also the star's accessible name. */
  readonly title: string;
  /** Short label shown next to the star. */
  readonly short: string;
  /** One poetic line for the preview. */
  readonly line: string;
}

/** The modules' texts in both languages. */
export const MODULE_TEXT: Readonly<Record<Lang, Readonly<Record<ModuleId, ModuleText>>>> = {
  de: {
    A: { title: 'Die Reise nach draussen', short: 'Reise nach draussen', line: 'Von deiner Haustür bis an den Rand der Galaxie.' },
    B: { title: 'Reisen mit Lichtgeschwindigkeit', short: 'Lichtgeschwindigkeit', line: 'Acht Minuten bis zur Sonne. Dann weiter.' },
    C: { title: 'Das galaktische Jahr', short: 'Das galaktische Jahr', line: 'Eine Runde um das Zentrum. Damals: die ersten Dinosaurier.' },
    D: { title: 'Licht als Zeitmaschine', short: 'Zeitmaschine', line: 'Dein Geburtsstern wartet auf dich.' },
    E: { title: 'Sterne zählen', short: 'Sterne zählen', line: 'Eins. Zwei. Drei. Und dann noch Tausende Jahre lang.' },
    F: { title: 'Das Unsichtbare', short: 'Das Unsichtbare', line: 'Was hinter dem Staub liegt.' },
  },
  en: {
    A: { title: 'The journey outwards', short: 'Journey outwards', line: 'From your front door to the edge of the galaxy.' },
    B: { title: 'Travelling at the speed of light', short: 'Speed of light', line: 'Eight minutes to the Sun. Then onwards.' },
    C: { title: 'The galactic year', short: 'The galactic year', line: 'One lap around the centre. Back then: the first dinosaurs.' },
    D: { title: 'Light as a time machine', short: 'Time machine', line: 'Your birth star is waiting for you.' },
    E: { title: 'Counting stars', short: 'Counting stars', line: 'One. Two. Three. And then for thousands of years more.' },
    F: { title: 'The unseen', short: 'The unseen', line: 'What lies behind the dust.' },
  },
};

/** A module's title in a language, for page titles and headings. */
export const moduleTitle = (id: ModuleId) => (lang: Lang) => MODULE_TEXT[lang][id].title;

export interface SkyModule extends ModuleText {
  readonly id: ModuleId;
  /** URL segment of the module destination. */
  readonly slug: string;
  /** Star position in sky-stage coordinates (SKY_WIDTH × SKY_HEIGHT). */
  readonly x: number;
  readonly y: number;
  /** Which side of the star its label sits on. */
  readonly labelSide: 'left' | 'right';
  /** Star position on tablet and desktop, normalized (0–1) to the sky region; labels sit to the right. */
  readonly wide: { readonly x: number; readonly y: number };
}

/** On tablet and desktop the preview always opens here (normalized), in the empty sky below the band. */
export const WIDE_PREVIEW_ANCHOR = { x: 0.6, y: 0.655 } as const;

/**
 * The six modules along the Milky Way band, from lower left to upper right (A, B, C, E, D, F). The places along
 * the band stay fixed; "Das galaktische Jahr" sits between "Lichtgeschwindigkeit" and "Sterne zählen".
 */
const PLACES: readonly Omit<SkyModule, keyof ModuleText>[] = [
  {
    id: 'A',
    slug: 'reise-nach-draussen',
    x: 43,
    y: 531,
    labelSide: 'right',
    wide: { x: 0.09, y: 0.87 },
  },
  {
    id: 'B',
    slug: 'lichtgeschwindigkeit',
    x: 123,
    y: 505,
    labelSide: 'right',
    wide: { x: 0.2, y: 0.785 },
  },
  {
    id: 'C',
    slug: 'galaktisches-jahr',
    // A little further left than the other places along the band, so its long label fits on a 320 px phone.
    x: 210,
    y: 398,
    labelSide: 'right',
    wide: { x: 0.4, y: 0.6 },
  },
  {
    id: 'E',
    slug: 'sterne-zaehlen',
    x: 238,
    y: 314,
    labelSide: 'right',
    wide: { x: 0.48, y: 0.47 },
  },
  {
    id: 'D',
    slug: 'zeitmaschine',
    x: 319,
    y: 290,
    labelSide: 'left',
    wide: { x: 0.6, y: 0.405 },
  },
  {
    id: 'F',
    slug: 'das-unsichtbare',
    x: 339,
    y: 209,
    labelSide: 'left',
    wide: { x: 0.71, y: 0.26 },
  },
];

/** The six modules with their texts in a language. */
export const skyModules = perLanguage((lang): readonly SkyModule[] => PLACES.map((m) => ({ ...m, ...MODULE_TEXT[lang][m.id] })));

/** The modules in German; for places that only need positions, ids and slugs. */
export const SKY_MODULES: readonly SkyModule[] = skyModules('de');

export function findModuleBySlug(slug: string | null | undefined, lang: Lang = 'de'): SkyModule | undefined {
  return skyModules(lang).find((module) => module.slug === slug);
}
