/**
 * Credits of every picture of Modul F, word for word as the official page gives them (checked on 6 Dec 2026, see
 * credits-review.md in the change add-eyes-in-space). The files under public/eyes/img are made from these sources by
 * scripts/build-eyes-assets.mjs. Credits are the same in both languages: they are quoted, not translated.
 */

/** ESA/Hubble and ESA/Webb publish under CC BY 4.0; NASA photos carry no copyright and need no licence line. */
export type Licence = 'CC BY 4.0' | null;

export interface EyesCredit {
  /** The credit line exactly as the source gives it. */
  readonly text: string;
  readonly licence: Licence;
  /** The official page of the picture. */
  readonly url: string;
  /** A photo of a telescope, a scientific image, or an artist's illustration (labelled „Illustration“). */
  readonly kind: 'photo' | 'image' | 'illustration';
}

const ESA_HUBBLE = 'https://esahubble.org/images/';
const ESA_WEBB = 'https://esawebb.org/images/';
const CC = 'CC BY 4.0';

const hubble = (id: string, text: string): EyesCredit => ({ text, licence: CC, url: `${ESA_HUBBLE}${id}/`, kind: 'image' });
const webb = (id: string, text: string): EyesCredit => ({ text, licence: CC, url: `${ESA_WEBB}${id}/`, kind: 'image' });
const nasaPhoto = (id: string, text: string): EyesCredit => ({ text, licence: null, url: `https://images.nasa.gov/details/${id}`, kind: 'photo' });

const STSCI = 'NASA, ESA, CSA, and STScI';
const PILLARS_WEBB = 'NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI).';
const CRAB_WEBB = 'NASA, ESA, CSA, STScI, T. Temim (Princeton University)';

/** Credits by the stem of the picture files (see picture-sources.json and pictures.json). */
export const CREDITS: Readonly<Record<string, EyesCredit>> = {
  'hubble-teleskop': nasaPhoto('sts061-57-021', 'NASA'),
  'hubble-pferdekopfnebel': hubble('heic1307a', 'NASA, ESA, and the Hubble Heritage Team (AURA/STScI)'),
  'hubble-katzenaugennebel': hubble('heic0414a', 'ESA, NASA, HEIC and The Hubble Heritage Team (STScI/AURA)'),
  'hubble-krebsnebel': hubble(
    'heic0515a',
    'NASA, ESA and Allison Loll/Jeff Hester (Arizona State University). Acknowledgement: Davide De Martin (ESA/Hubble)',
  ),
  'hubble-saeulen-der-schoepfung': hubble('heic1501a', 'NASA, ESA/Hubble and the Hubble Heritage Team'),
  'hubble-blasennebel': hubble('heic1608a', 'NASA, ESA, Hubble Heritage Team'),
  'hubble-mystic-mountain': hubble('heic1007a', 'NASA, ESA, M. Livio and the Hubble 20th Anniversary Team (STScI)'),
  'hubble-v838-monocerotis': hubble('heic0405a', 'NASA, the Hubble Heritage Team (AURA/STScI) and ESA'),
  'hubble-whirlpool-galaxie': hubble('heic0506a', 'NASA, ESA, S. Beckwith (STScI), and The Hubble Heritage Team (STScI/AURA)'),
  'hubble-antennengalaxien': hubble(
    'heic0615a',
    'NASA, ESA, and the Hubble Heritage Team (STScI/AURA)-ESA/Hubble Collaboration. Acknowledgement: B. Whitmore (Space Telescope Science Institute) and James Long (ESA/Hubble)',
  ),
  'hubble-ultra-deep-field': hubble('heic0406a', 'NASA, ESA, and S. Beckwith (STScI) and the HUDF Team'),

  'webb-teleskop': nasaPhoto('GSFC_20171208_Archive_e000079', 'NASA/Goddard/Chris Gunn'),
  'webb-jupiter': webb('jupiter-auroras2', 'NASA, ESA, Jupiter ERS Team; image processing by Ricardo Hueso (UPV/EHU) and Judy Schmidt'),
  'webb-rho-ophiuchi': webb('weic2316a', 'NASA, ESA, CSA, STScI, K. Pontoppidan (STScI), A. Pagan (STScI)'),
  'webb-suedlicher-ringnebel': webb('weic2207b', 'NASA, ESA, CSA, STScI, and the Webb ERO Production Team'),
  'webb-saeulen-der-schoepfung': webb('weic2216b', PILLARS_WEBB),
  'webb-krebsnebel': webb('weic2326a', CRAB_WEBB),
  'webb-kosmische-klippen': webb('weic2205a', STSCI),
  'webb-cassiopeia-a': webb(
    'weic2330a',
    'NASA, ESA, CSA, STScI, D. Milisavljevic (Purdue University), T. Temim (Princeton University), I. De Looze (University of Gent)',
  ),
  'webb-stephans-quintett': webb('weic2208a', STSCI),
  'webb-wagenradgalaxie': webb('weic2211a', 'NASA, ESA, CSA, STScI'),
  'webb-erstes-tiefes-feld': webb('weic2209a', STSCI),

  'cmp-saeulen-der-schoepfung-hubble': webb('weic2216f', 'NASA, ESA/Hubble and the Hubble Heritage Team'),
  'cmp-saeulen-der-schoepfung-webb': webb('weic2216e', PILLARS_WEBB),
  'cmp-krebsnebel-hubble': webb('weic2326d', 'NASA, ESA, A. Loll/J. Hester (Arizona State University)'),
  'cmp-krebsnebel-webb': webb('weic2326e', CRAB_WEBB),
};

/** The credit as shown under a picture: the credit text, then the licence where it asks for one. */
export function creditLine(credit: EyesCredit): string {
  return credit.licence ? `${credit.text} · ${credit.licence}` : credit.text;
}
