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
    E: { title: 'Das Unsichtbare', short: 'Das Unsichtbare', line: 'Was hinter dem Staub liegt.' },
  },
  en: {
    A: { title: 'The journey outwards', short: 'Journey outwards', line: 'From your front door to the edge of the galaxy.' },
    B: { title: 'Travelling at the speed of light', short: 'Speed of light', line: 'Eight minutes to the Sun. Then onwards.' },
    C: { title: 'The galactic year', short: 'The galactic year', line: 'One lap around the centre. Back then: the first dinosaurs.' },
    D: { title: 'Light as a time machine', short: 'Time machine', line: 'Your birth star is waiting for you.' },
    E: { title: 'The unseen', short: 'The unseen', line: 'What lies behind the dust.' },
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
 * The five modules along the Milky Way band, from lower left to upper right (A, B, C, D, E), spread evenly: the
 * places lie at equal distances along the band's path. On wide layouts the path starts a little further down the band and
 * ends a little lower, so that the label of B ends before the preview spot even on a 1024 px wide screen.
 */
const PLACES: readonly Omit<SkyModule, keyof ModuleText>[] = [
  {
    id: 'A',
    slug: 'reise-nach-draussen',
    x: 43,
    y: 531,
    labelSide: 'right',
    wide: { x: 0.04, y: 0.912 },
  },
  {
    id: 'B',
    slug: 'lichtgeschwindigkeit',
    x: 145,
    y: 477,
    labelSide: 'right',
    wide: { x: 0.212, y: 0.774 },
  },
  {
    id: 'C',
    slug: 'galaktisches-jahr',
    x: 215,
    y: 382,
    labelSide: 'right',
    wide: { x: 0.376, y: 0.622 },
  },
  {
    id: 'D',
    slug: 'zeitmaschine',
    x: 284,
    y: 300,
    labelSide: 'left',
    wide: { x: 0.515, y: 0.451 },
  },
  {
    id: 'E',
    slug: 'das-unsichtbare',
    x: 339,
    y: 209,
    labelSide: 'left',
    wide: { x: 0.677, y: 0.303 },
  },
];

/** The five modules with their texts in a language. */
export const skyModules = perLanguage((lang): readonly SkyModule[] => PLACES.map((m) => ({ ...m, ...MODULE_TEXT[lang][m.id] })));

/** The modules in German; for places that only need positions, ids and slugs. */
export const SKY_MODULES: readonly SkyModule[] = skyModules('de');

export function findModuleBySlug(slug: string | null | undefined, lang: Lang = 'de'): SkyModule | undefined {
  return skyModules(lang).find((module) => module.slug === slug);
}
