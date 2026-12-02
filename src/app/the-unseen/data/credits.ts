import { perLanguage } from '../../core/i18n';
import { Lang } from '../../core/language';
import { Credit } from '../../outward-journey/data/credits';

/** The pictures of Modul E that need a credit line. */
export type UnseenPictureId = 'sichtbar' | 'nah-ir' | 'fern-ir' | 'radio' | 'gamma';

const SKYVIEW = 'https://skyview.gsfc.nasa.gov';

/**
 * Sources of every picture of Modul E. The files under public/unseen/img are made from these sources by
 * scripts/build-unseen-assets.mjs; review notes: credits-review.md in the change add-the-unseen.
 */
const CREDITS_DE: Readonly<Record<UnseenPictureId, Credit>> = {
  sichtbar: {
    title: 'Die Milchstrasse im sichtbaren Licht (Gaia DR3)',
    source: 'ESA/Gaia/DPAC, Dank an A. Moitinho',
    licence: 'CC BY-SA 3.0 IGO',
    url: 'https://noirlab.edu/public/images/AllSky-18_Optical330-1100nm-Gaia-DR3-StarMap/',
    kind: 'data',
  },
  'nah-ir': {
    title: 'Die Milchstrasse im nahen Infrarot (2MASS, 2 µm)',
    source: '2MASS/J. Carpenter/T. H. Jarrett/R. Hurt/FLWO/CTIO',
    licence: 'CC BY 4.0',
    url: 'https://noirlab.edu/public/images/AllSky-14_IR2%CE%BCm-2mass/',
    kind: 'data',
  },
  'fern-ir': {
    title: 'Die Milchstrasse im fernen Infrarot (IRIS, 100 µm)',
    source: 'IRAS: NASA/JPL-IPAC; IRIS: CITA/IAS (Miville-Deschênes & Lagache); über NASA SkyView',
    licence: 'Gemeinfrei',
    url: SKYVIEW,
    kind: 'data',
  },
  radio: {
    title: 'Die Milchstrasse bei 408 MHz (Radio)',
    source: 'Haslam et al. / Max-Planck-Institut für Radioastronomie; über NASA SkyView',
    licence: 'Frei für nicht-kommerzielle Bildung',
    url: SKYVIEW,
    kind: 'data',
  },
  gamma: {
    title: 'Die Fermi-Blasen im Gammalicht (1–10 GeV)',
    source: 'NASA/DOE/Fermi LAT/D. Finkbeiner et al.',
    licence: 'Gemeinfrei',
    url: 'https://commons.wikimedia.org/wiki/File:Fermi_all-sky_survey,_1-10_GeV,_revealing_Fermi_Bubbles.jpg',
    kind: 'data',
  },
};

/** English titles, and sources or licences where they contain German words. */
const CREDITS_EN: Readonly<Record<UnseenPictureId, Partial<Credit>>> = {
  sichtbar: { title: 'The Milky Way in visible light (Gaia DR3)', source: 'ESA/Gaia/DPAC, acknowledgement A. Moitinho' },
  'nah-ir': { title: 'The Milky Way in near infrared (2MASS, 2 µm)' },
  'fern-ir': {
    title: 'The Milky Way in far infrared (IRIS, 100 µm)',
    source: 'IRAS: NASA/JPL-IPAC; IRIS: CITA/IAS (Miville-Deschênes & Lagache); via NASA SkyView',
    licence: 'Public domain',
  },
  radio: {
    title: 'The Milky Way at 408 MHz (radio)',
    source: 'Haslam et al. / Max Planck Institute for Radio Astronomy; via NASA SkyView',
    licence: 'Free for non-commercial education',
  },
  gamma: { title: 'The Fermi bubbles in gamma rays (1–10 GeV)', licence: 'Public domain' },
};

/** The credits of Modul E's pictures in a language. */
export const unseenCredits = perLanguage(
  (lang: Lang): Readonly<Record<UnseenPictureId, Credit>> =>
    Object.fromEntries(
    (Object.keys(CREDITS_DE) as (keyof typeof CREDITS_DE)[]).map((id) => [id, lang === 'de' ? CREDITS_DE[id] : { ...CREDITS_DE[id], ...CREDITS_EN[id] }]),
    ) as Record<UnseenPictureId, Credit>,
);

/** The files under public/unseen/img each picture stands for (checked by a unit test against the manifest). */
export const UNSEEN_FILES: Readonly<Record<UnseenPictureId, readonly string[]>> = {
  sichtbar: ['sichtbar-480.webp', 'sichtbar-960.webp', 'sichtbar-1920.webp'],
  'nah-ir': ['nah-ir-480.webp', 'nah-ir-960.webp', 'nah-ir-1920.webp'],
  'fern-ir': ['fern-ir-480.webp', 'fern-ir-960.webp', 'fern-ir-1920.webp'],
  radio: ['radio-480.webp', 'radio-960.webp', 'radio-1920.webp'],
  gamma: ['gamma-480.webp', 'gamma-960.webp', 'gamma-1920.webp'],
};
