import { perLanguage } from '../../core/i18n';
import { Lang } from '../../core/language';
import { BIRTH_STAR_EN } from './data.en';
import { FigureId } from './figures';

/** A star that can be someone's birth star: found with the naked eye from Central Europe. */
export interface BirthStar {
  readonly id: string;
  readonly name: string;
  /** Distance in light-years, as in the concept (rounded); also the age of its light in years. */
  readonly lightYears: number;
  /** The constellation as said in "im Sternbild …". */
  readonly constellation: string;
  readonly figure: FigureId;
  /** Apparent brightness; smaller is brighter. Breaks ties. */
  readonly mag: number;
  /** The star is also shown in "Heute Nacht"; wins a tie first. */
  readonly inTonight: boolean;
}

/** The 26 birth stars of the concept, sorted by distance. Values go to the subject review. */
export const BIRTH_STARS: readonly BirthStar[] = [
  { id: 'sirius', name: 'Sirius', lightYears: 8.6, constellation: 'Grosser Hund', figure: 'grosser-hund', mag: -1.46, inTonight: true },
  { id: 'prokyon', name: 'Prokyon', lightYears: 11.5, constellation: 'Kleiner Hund', figure: 'kleiner-hund', mag: 0.34, inTonight: false },
  { id: 'tau-ceti', name: 'Tau Ceti', lightYears: 11.9, constellation: 'Walfisch', figure: 'walfisch', mag: 3.5, inTonight: false },
  { id: 'atair', name: 'Atair', lightYears: 16.7, constellation: 'Adler', figure: 'adler', mag: 0.77, inTonight: true },
  { id: 'achird', name: 'Achird', lightYears: 19.4, constellation: 'Kassiopeia', figure: 'kassiopeia', mag: 3.44, inTonight: true },
  { id: 'wega', name: 'Wega', lightYears: 25, constellation: 'Leier', figure: 'leier', mag: 0.03, inTonight: true },
  { id: 'fomalhaut', name: 'Fomalhaut', lightYears: 25, constellation: 'Südlicher Fisch', figure: 'suedlicher-fisch', mag: 1.16, inTonight: false },
  { id: 'pollux', name: 'Pollux', lightYears: 34, constellation: 'Zwillinge', figure: 'zwillinge', mag: 1.14, inTonight: false },
  { id: 'denebola', name: 'Denebola', lightYears: 36, constellation: 'Löwe', figure: 'loewe', mag: 2.13, inTonight: false },
  { id: 'arktur', name: 'Arktur', lightYears: 37, constellation: 'Bootes', figure: 'bootes', mag: -0.05, inTonight: true },
  { id: 'kapella', name: 'Kapella', lightYears: 43, constellation: 'Fuhrmann', figure: 'fuhrmann', mag: 0.08, inTonight: true },
  { id: 'rasalhague', name: 'Rasalhague', lightYears: 49, constellation: 'Schlangenträger', figure: 'schlangentraeger', mag: 2.08, inTonight: false },
  { id: 'kastor', name: 'Castor', lightYears: 51, constellation: 'Zwillinge', figure: 'zwillinge', mag: 1.58, inTonight: false },
  { id: 'caph', name: 'Caph', lightYears: 55, constellation: 'Kassiopeia', figure: 'kassiopeia', mag: 2.27, inTonight: true },
  { id: 'megrez', name: 'Megrez', lightYears: 58, constellation: 'Grosser Wagen', figure: 'grosser-wagen', mag: 3.31, inTonight: true },
  { id: 'aldebaran', name: 'Aldebaran', lightYears: 65, constellation: 'Stier', figure: 'stier', mag: 0.85, inTonight: false },
  { id: 'hamal', name: 'Hamal', lightYears: 66, constellation: 'Widder', figure: 'widder', mag: 2.0, inTonight: false },
  { id: 'regulus', name: 'Regulus', lightYears: 79, constellation: 'Löwe', figure: 'loewe', mag: 1.36, inTonight: false },
  { id: 'merak', name: 'Merak', lightYears: 80, constellation: 'Grosser Wagen', figure: 'grosser-wagen', mag: 2.37, inTonight: true },
  { id: 'alioth', name: 'Alioth', lightYears: 83, constellation: 'Grosser Wagen', figure: 'grosser-wagen', mag: 1.77, inTonight: true },
  { id: 'mizar', name: 'Mizar', lightYears: 83, constellation: 'Grosser Wagen', figure: 'grosser-wagen', mag: 2.27, inTonight: true },
  { id: 'algol', name: 'Algol', lightYears: 90, constellation: 'Perseus', figure: 'perseus', mag: 2.12, inTonight: false },
  { id: 'alpheratz', name: 'Alpheratz', lightYears: 97, constellation: 'Andromeda', figure: 'andromeda', mag: 2.06, inTonight: true },
  { id: 'ruchbah', name: 'Ruchbah', lightYears: 99, constellation: 'Kassiopeia', figure: 'kassiopeia', mag: 2.68, inTonight: true },
  { id: 'alkaid', name: 'Alkaid', lightYears: 104, constellation: 'Grosser Wagen', figure: 'grosser-wagen', mag: 1.86, inTonight: true },
  { id: 'dubhe', name: 'Dubhe', lightYears: 123, constellation: 'Grosser Wagen', figure: 'grosser-wagen', mag: 1.79, inTonight: true },
];

/** The star shown as the example without a birth year, and in the main journey without one. */
export const EXAMPLE_STAR_ID = 'arktur';

/** The name and constellation of a birth star in one language. */
export type BirthStarText = Pick<BirthStar, 'name' | 'constellation'>;

/** The birth stars with their names in a language. */
export const birthStars = perLanguage((lang): readonly BirthStar[] =>
  lang === 'de' ? BIRTH_STARS : BIRTH_STARS.map((s) => ({ ...s, ...BIRTH_STAR_EN[s.id] })),
);

export function findBirthStar(id: string, lang: Lang = 'de'): BirthStar {
  return birthStars(lang).find((s) => s.id === id) as BirthStar;
}
