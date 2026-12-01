import { FactSheetContent } from '../../core/fact-sheet';
import { Lang } from '../../core/language';
import { credits } from '../../outward-journey/data/credits';
import { GALACTIC_TEXT } from '../i18n';

/** The parts of the page, from top to bottom. */
export const SECTIONS = ['runde', 'zurueck'] as const;
export type Section = (typeof SECTIONS)[number];

/** The titles of the parts in German. */
export const SECTION_TITLES: Readonly<Record<Section, string>> = GALACTIC_TEXT.de.parts;

/** "Wie genau weiss man das?" per part, in a language. The branch to "Das Unsichtbare" is offered in free exploration only. */
export function sectionFacts(lang: Lang): Readonly<Record<Section, FactSheetContent>> {
  const t = GALACTIC_TEXT[lang];
  const milkyWay = credits(lang)['milky-way'];
  const picture = { kind: t.facts.picture, source: `${milkyWay.source} · ${milkyWay.licence}` };
  return {
    runde: { kicker: t.parts.runde, facts: t.facts.runde, sources: [picture], branches: [{ label: t.facts.branch, slug: 'das-unsichtbare' }] },
    zurueck: { kicker: t.parts.zurueck, facts: t.facts.zurueck, sources: [picture] },
  };
}

/** The facts per part in German. */
export const SECTION_FACTS: Readonly<Record<Section, FactSheetContent>> = sectionFacts('de');

/** The facts of a part, without branches in the main journey. */
export function factsFor(section: Section, withBranches: boolean, lang: Lang = 'de'): FactSheetContent {
  const content = sectionFacts(lang)[section];
  return withBranches ? content : { ...content, branches: [] };
}
