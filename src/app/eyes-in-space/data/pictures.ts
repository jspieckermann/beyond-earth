import { CREDITS, EyesCredit } from './credits';
import MANIFEST from './pictures.json';

export const TELESCOPES = ['hubble', 'webb'] as const;
export type Telescope = (typeof TELESCOPES)[number];

/** Number of pictures in the gallery: ten of each telescope. */
export const GALLERY_SIZE = 20;

/** The two places both telescopes show; their comparison lays both pictures on top of each other. */
export const PAIRS = ['saeulen-der-schoepfung', 'krebsnebel'] as const;
export type PairId = (typeof PAIRS)[number];

export interface EyesPicture {
  /** The telescope that took the picture, named quietly in the line under its sentence. */
  readonly telescope: Telescope;
  /** 1–20, from near to far. */
  readonly n: number;
  /** File stem under public/eyes/img, also the key of its texts and credit. */
  readonly stem: string;
  /** The year the picture was taken or released, shown in the line under the sentence. */
  readonly year: number;
  /** The comparison this picture opens, if both telescopes show its place. */
  readonly pair?: PairId;
}

/** One file of a picture: its long side (the file name's number) and its real size. */
export interface PictureFile {
  readonly size: number;
  readonly width: number;
  readonly height: number;
}

export interface PictureFiles {
  /** Size of the largest file; gives the aspect ratio before anything loads. */
  readonly width: number;
  readonly height: number;
  readonly files: readonly PictureFile[];
}

/** The photos of the two telescopes on the start of the module. */
export const TELESCOPE_STEMS: Readonly<Record<Telescope, string>> = { hubble: 'hubble-teleskop', webb: 'webb-teleskop' };

/**
 * The gallery from near to far, Hubble's and Webb's pictures mixed: telescope, stem, year and the comparison a picture
 * opens. Where both show the same place, Hubble's picture comes first.
 */
const ORDER: readonly (readonly [Telescope, string, number, PairId?])[] = [
  ['webb', 'webb-jupiter', 2022],
  ['webb', 'webb-rho-ophiuchi', 2023],
  ['hubble', 'hubble-pferdekopfnebel', 2013],
  ['webb', 'webb-suedlicher-ringnebel', 2022],
  ['hubble', 'hubble-katzenaugennebel', 2004],
  ['hubble', 'hubble-krebsnebel', 2005, 'krebsnebel'],
  ['webb', 'webb-krebsnebel', 2023, 'krebsnebel'],
  ['hubble', 'hubble-saeulen-der-schoepfung', 2014, 'saeulen-der-schoepfung'],
  ['webb', 'webb-saeulen-der-schoepfung', 2022, 'saeulen-der-schoepfung'],
  ['hubble', 'hubble-blasennebel', 2016],
  ['hubble', 'hubble-mystic-mountain', 2010],
  ['webb', 'webb-kosmische-klippen', 2022],
  ['webb', 'webb-cassiopeia-a', 2023],
  ['hubble', 'hubble-v838-monocerotis', 2004],
  ['hubble', 'hubble-whirlpool-galaxie', 2005],
  ['hubble', 'hubble-antennengalaxien', 2006],
  ['webb', 'webb-stephans-quintett', 2022],
  ['webb', 'webb-wagenradgalaxie', 2022],
  ['hubble', 'hubble-ultra-deep-field', 2004],
  ['webb', 'webb-erstes-tiefes-feld', 2022],
];

/** The gallery, numbered from 1. */
export const GALLERY: readonly EyesPicture[] = ORDER.map(([telescope, stem, year, pair], i) => ({
  telescope,
  n: i + 1,
  stem,
  year,
  ...(pair ? { pair } : {}),
}));

export const isTelescope = (value: unknown): value is Telescope => value === 'hubble' || value === 'webb';

export const otherTelescope = (telescope: Telescope): Telescope => (telescope === 'hubble' ? 'webb' : 'hubble');

/** The picture with number n, or undefined for numbers outside 1–20. */
export function pictureAt(n: number): EyesPicture | undefined {
  return Number.isInteger(n) && n >= 1 ? GALLERY[n - 1] : undefined;
}

/** Whether a picture is its telescope's first in the gallery, where the colours are explained in full. */
export function isFirstOf(picture: EyesPicture): boolean {
  return GALLERY.find((p) => p.telescope === picture.telescope) === picture;
}

/** The picture of the other telescope that shows the same place. */
export function partnerOf(picture: EyesPicture): EyesPicture | undefined {
  return picture.pair ? GALLERY.find((p) => p.pair === picture.pair && p.telescope !== picture.telescope) : undefined;
}

/** The gallery picture of a telescope that shows a place of a comparison. */
export function pairPicture(pair: PairId, telescope: Telescope): EyesPicture {
  return GALLERY.find((p) => p.pair === pair && p.telescope === telescope)!;
}

/** The stems of the two files of a comparison. */
export const comparisonStems = (pair: PairId) => ({ hubble: `cmp-${pair}-hubble`, webb: `cmp-${pair}-webb` });

const manifest: Readonly<Record<string, PictureFiles>> = MANIFEST;

/** The files of a stem, from the manifest written by the asset script. */
export function filesOf(stem: string): PictureFiles {
  const files = manifest[stem];
  if (!files) {
    throw new Error(`No pictures for ${stem}`);
  }
  return files;
}

export function creditOf(stem: string): EyesCredit {
  return CREDITS[stem];
}

/** The URL of one file of a stem. */
export const pictureUrl = (stem: string, size: number) => `/eyes/img/${stem}-${size}.webp`;
