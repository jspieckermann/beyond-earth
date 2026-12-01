import { FactSheetContent } from '../../core/fact-sheet';
import { TIME_MACHINE_TEXT } from '../i18n';

export type Part = 'geburtsstern' | 'leiste';

export const PART_TITLES: Readonly<Record<Part, string>> = TIME_MACHINE_TEXT.de.parts;

/** One "Wie genau weiss man das?" for the whole module, in German: first the birth star, then the light ladder. */
export const TIME_MACHINE_FACTS: FactSheetContent = TIME_MACHINE_TEXT.de.facts;
