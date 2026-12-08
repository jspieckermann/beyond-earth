import { ModuleId } from '../../core/models';

/** The pictures of the tutorial: screenshots of the modules, made by scripts/build-journey-shots.mjs. */
export const PICTURE_IDS = [
  'a-erde',
  'a-sonnensystem',
  'a-milchstrasse',
  'b-proxima',
  'c-runde',
  'd-geburtsstern',
  'd-lichtleiste',
  'e-sichtbar',
  'e-nah-ir',
  'f-start',
  'f-klippen',
  'heute-nacht',
] as const;
export type PictureId = (typeof PICTURE_IDS)[number];

export type CardKind = 'module' | 'closing';

export interface JourneyCard {
  /** The address part after `/reise`; empty for card 1 (Modul A), which the tutorial starts with. */
  readonly slug: string;
  readonly kind: CardKind;
  /** The module a module card introduces. */
  readonly module?: ModuleId;
  /** Where „Eintauchen“ (module cards) or „Heute Nacht öffnen“ (closing card) leads. */
  readonly target?: string;
  readonly pictures: readonly PictureId[];
}

/** The seven cards of "Die Reise", in their order: Modul A at `/reise`, the other modules at their own slugs, then the closing card. */
export const CARDS: readonly JourneyCard[] = [
  { slug: '', kind: 'module', module: 'A', target: '/module/reise-nach-draussen', pictures: ['a-erde', 'a-sonnensystem', 'a-milchstrasse'] },
  { slug: 'lichtgeschwindigkeit', kind: 'module', module: 'B', target: '/module/lichtgeschwindigkeit', pictures: ['b-proxima'] },
  { slug: 'galaktisches-jahr', kind: 'module', module: 'C', target: '/module/galaktisches-jahr', pictures: ['c-runde'] },
  { slug: 'zeitmaschine', kind: 'module', module: 'D', target: '/module/zeitmaschine', pictures: ['d-geburtsstern', 'd-lichtleiste'] },
  { slug: 'das-unsichtbare', kind: 'module', module: 'E', target: '/module/das-unsichtbare', pictures: ['e-sichtbar', 'e-nah-ir'] },
  { slug: 'augen-im-all', kind: 'module', module: 'F', target: '/module/augen-im-all', pictures: ['f-start', 'f-klippen'] },
  { slug: 'heute-nacht', kind: 'closing', target: '/heute-nacht', pictures: ['heute-nacht'] },
];

/** The index of the card at an address part, or -1. */
export function cardIndex(slug: string | null | undefined): number {
  return CARDS.findIndex((c) => c.slug === (slug ?? ''));
}

/** The router link of a card. */
export function cardLink(card: JourneyCard): string {
  return card.slug ? `/reise/${card.slug}` : '/reise';
}
