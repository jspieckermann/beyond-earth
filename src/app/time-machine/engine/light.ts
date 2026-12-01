import { Lang } from '../../core/language';
import { BIRTH_STARS, BirthStar, findBirthStar } from '../data/birth-stars';
import { TIME_MACHINE_TEXT } from '../i18n';

/** Below this age, the birth star's light has not arrived yet: the nearest birth star, Sirius, is 8,6 light-years away. */
export const COMING_BELOW_AGE = 8;
/** "Im Jahr deiner Geburt" holds while age and light-years lie at most this far apart. */
export const SAME_YEAR_TOLERANCE = 1;

/** How the birth star's light relates to the birth. */
export type Relation =
  | { readonly kind: 'same' }
  | { readonly kind: 'younger'; readonly years: number }
  | { readonly kind: 'older'; readonly years: number }
  | { readonly kind: 'coming'; readonly arrives: number };

export interface BirthStarResult {
  readonly star: BirthStar;
  readonly relation: Relation;
}

/** Age by the birth year only; the birthday is never asked. */
export function ageIn(year: number, birthYear: number): number {
  return year - birthYear;
}

/** The star whose light-years lie closest to the age; ties go to a star of "Heute Nacht", then to the brighter one. */
export function closestStar(age: number): BirthStar {
  let best = BIRTH_STARS[0];
  for (const star of BIRTH_STARS) {
    const d = Math.abs(star.lightYears - age);
    const b = Math.abs(best.lightYears - age);
    if (d < b - 1e-9 || (Math.abs(d - b) < 1e-9 && better(star, best))) {
      best = star;
    }
  }
  return best;
}

function better(a: BirthStar, b: BirthStar): boolean {
  if (a.inTonight !== b.inTonight) {
    return a.inTonight;
  }
  return a.mag < b.mag;
}

/** The birth star for a birth year in a given year, and how its light relates to the birth. */
export function birthStarFor(year: number, birthYear: number, lang: Lang = 'de'): BirthStarResult {
  const age = ageIn(year, birthYear);
  if (age < COMING_BELOW_AGE) {
    const sirius = findBirthStar('sirius', lang);
    return { star: sirius, relation: { kind: 'coming', arrives: birthYear + Math.round(sirius.lightYears) } };
  }
  const star = findBirthStar(closestStar(age).id, lang);
  const difference = star.lightYears - age;
  if (Math.abs(difference) <= SAME_YEAR_TOLERANCE) {
    return { star, relation: { kind: 'same' } };
  }
  const years = Math.round(Math.abs(difference));
  return { star, relation: difference < 0 ? { kind: 'younger', years } : { kind: 'older', years } };
}

/** The sentence of the birth star, as the module shows it. */
export function birthSentence({ star, relation }: BirthStarResult, lang: Lang = 'de'): string {
  const s = TIME_MACHINE_TEXT[lang].sentences;
  switch (relation.kind) {
    case 'same':
      return s.same(star.name);
    case 'younger':
      return s.younger(star.name, relation.years);
    case 'older':
      return s.older(star.name, relation.years);
    case 'coming':
      return s.coming(star.name, relation.arrives);
  }
}

/** The second paragraph of the birth-star card: never the birth year, never the age. */
export function cardSentence({ relation }: BirthStarResult, lang: Lang = 'de'): string {
  return TIME_MACHINE_TEXT[lang].card[relation.kind];
}

/** Next year's birth star, when it is a different star from this year's. */
export function nextYearStar(year: number, birthYear: number, lang: Lang = 'de'): BirthStar | null {
  const now = birthStarFor(year, birthYear, lang).star;
  const next = birthStarFor(year + 1, birthYear, lang).star;
  return next.id === now.id ? null : next;
}

/** Where the life line crosses the ladder: before the first entry whose light set off before the birth. */
export function lifeLineIndex(lightYears: readonly number[], age: number): number {
  const index = lightYears.findIndex((ly) => ly > age);
  return index < 0 ? lightYears.length : index;
}

/** The year whose Earth someone at a given distance would see today. */
export function reversalYear(year: number, lightYears: number): number {
  return year - Math.round(lightYears);
}
