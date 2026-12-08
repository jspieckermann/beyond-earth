import { GALLERY_SIZE, pictureAt } from './pictures';

/** The base address of Modul F; the parts of the module follow it. */
export const EYES_BASE = '/module/augen-im-all';

/** The last part of a comparison's address. */
export const COMPARE_SEGMENT = 'vergleich';

/** What the module shows: the start with both telescopes, one picture of the gallery, or the comparison opened from a picture. */
export type View =
  | { readonly kind: 'start' }
  | { readonly kind: 'picture'; readonly n: number }
  | { readonly kind: 'compare'; readonly n: number };

export const START: View = { kind: 'start' };

/** Gallery numbers as they appear in an address: 1–20, without leading zeros. */
const NUMBER = /^[1-9]\d?$/;

/**
 * Reads the parts of an address after `/module/augen-im-all`; null when the address names no part of the module, such as
 * `/mars`, `/21` or `/3/vergleich` (picture 3 has no comparison).
 */
export function parseView(n?: string, compare?: string): View | null {
  if (n === undefined) {
    return compare === undefined ? START : null;
  }
  const number = NUMBER.test(n) ? Number(n) : NaN;
  const picture = number <= GALLERY_SIZE ? pictureAt(number) : undefined;
  if (!picture) {
    return null;
  }
  if (compare === undefined) {
    return { kind: 'picture', n: number };
  }
  return compare === COMPARE_SEGMENT && picture.pair ? { kind: 'compare', n: number } : null;
}

/** The address of a picture of the gallery; 0 is the start. */
export function picturePath(n: number): string {
  return n === 0 ? EYES_BASE : `${EYES_BASE}/${n}`;
}

/** The address of a view. */
export function viewPath(view: View): string {
  switch (view.kind) {
    case 'start':
      return EYES_BASE;
    case 'picture':
      return picturePath(view.n);
    case 'compare':
      return `${picturePath(view.n)}/${COMPARE_SEGMENT}`;
  }
}
