import { Lang } from '../../core/language';
import { FIGURE_NAME_EN } from './data.en';
import { FIGURES as TONIGHT_FIGURES, FigureId as TonightFigureId, StarId as TonightStarId, star as tonightStar } from '../../tonight/data/stars';

/**
 * Line figures of the constellations the birth stars belong to. Positions are J2000 right ascension and
 * declination in degrees from the Yale Bright Star Catalogue (public domain). Stars and lines that
 * "Heute Nacht" already has are taken from there, so both modules draw the same sky.
 */
export interface SkyStar {
  readonly id: string;
  readonly name: string;
  readonly ra: number;
  readonly dec: number;
  readonly mag: number;
}

export interface SkyFigure {
  readonly id: FigureId;
  readonly name: string;
  readonly stars: readonly SkyStar[];
  readonly lines: readonly (readonly [string, string])[];
}

export type FigureId =
  | 'grosser-hund'
  | 'kleiner-hund'
  | 'walfisch'
  | 'adler'
  | 'kassiopeia'
  | 'leier'
  | 'suedlicher-fisch'
  | 'zwillinge'
  | 'loewe'
  | 'bootes'
  | 'fuhrmann'
  | 'schlangentraeger'
  | 'grosser-wagen'
  | 'stier'
  | 'widder'
  | 'perseus'
  | 'andromeda';

const s = (id: string, name: string, ra: number, dec: number, mag: number): SkyStar => ({ id, name, ra, dec, mag });

/** A star "Heute Nacht" knows. */
const t = (id: TonightStarId): SkyStar => {
  const known = tonightStar(id);
  return { id: known.id, name: known.name, ra: known.ra, dec: known.dec, mag: known.mag };
};

/** A figure "Heute Nacht" knows, with its lines, plus stars of our own (e.g. Achird in Kassiopeia). */
function fromTonight(id: FigureId, tonightId: TonightFigureId, name: string, extra: readonly SkyStar[] = []): SkyFigure {
  const figure = TONIGHT_FIGURES.find((f) => f.id === tonightId) as (typeof TONIGHT_FIGURES)[number];
  const ids = [...new Set(figure.lines.flat())];
  return { id, name, stars: [...ids.map(t), ...extra], lines: figure.lines };
}

export const FIGURES: readonly SkyFigure[] = [
  {
    id: 'grosser-hund',
    name: 'Grosser Hund',
    stars: [t('sirius'), s('mirzam', 'Mirzam', 95.675, -17.956, 1.98), s('wezen', 'Wezen', 107.098, -26.393, 1.83), s('adhara', 'Adhara', 104.656, -28.972, 1.5), s('aludra', 'Aludra', 111.024, -29.303, 2.45)],
    lines: [
      ['mirzam', 'sirius'],
      ['sirius', 'wezen'],
      ['wezen', 'adhara'],
      ['wezen', 'aludra'],
    ],
  },
  {
    id: 'kleiner-hund',
    name: 'Kleiner Hund',
    stars: [t('prokyon'), s('gomeisa', 'Gomeisa', 111.788, 8.289, 2.89)],
    lines: [['prokyon', 'gomeisa']],
  },
  {
    id: 'walfisch',
    name: 'Walfisch',
    stars: [
      s('tau-ceti', 'Tau Ceti', 26.017, -15.937, 3.5),
      s('diphda', 'Diphda', 10.897, -17.987, 2.04),
      s('eta-cet', 'Eta Ceti', 17.147, -10.182, 3.45),
      s('theta-cet', 'Theta Ceti', 21.006, -8.183, 3.6),
      s('zeta-cet', 'Zeta Ceti', 27.865, -10.335, 3.73),
      s('mira', 'Mira', 34.837, -2.977, 3.04),
      s('gamma-cet', 'Gamma Ceti', 40.825, 3.236, 3.47),
      s('menkar', 'Menkar', 45.57, 4.09, 2.54),
    ],
    lines: [
      ['diphda', 'tau-ceti'],
      ['tau-ceti', 'zeta-cet'],
      ['zeta-cet', 'theta-cet'],
      ['theta-cet', 'eta-cet'],
      ['eta-cet', 'diphda'],
      ['zeta-cet', 'mira'],
      ['mira', 'gamma-cet'],
      ['gamma-cet', 'menkar'],
    ],
  },
  fromTonight('adler', 'adler', 'Adler'),
  fromTonight('kassiopeia', 'kassiopeia', 'Kassiopeia', [s('achird', 'Achird', 12.276, 57.815, 3.44)]),
  {
    id: 'leier',
    name: 'Leier',
    stars: [t('wega'), s('zeta-lyr', 'Zeta Lyrae', 281.193, 37.605, 4.36), s('delta-lyr', 'Delta Lyrae', 283.626, 36.899, 4.3), s('sulafat', 'Sulafat', 284.736, 32.69, 3.25), s('sheliak', 'Sheliak', 282.52, 33.363, 3.52)],
    lines: [
      ['wega', 'zeta-lyr'],
      ['zeta-lyr', 'delta-lyr'],
      ['delta-lyr', 'sulafat'],
      ['sulafat', 'sheliak'],
      ['sheliak', 'zeta-lyr'],
    ],
  },
  {
    id: 'suedlicher-fisch',
    name: 'Südlicher Fisch',
    stars: [
      s('fomalhaut', 'Fomalhaut', 344.413, -29.622, 1.16),
      s('epsilon-psa', 'Epsilon Piscis Austrini', 340.164, -27.044, 4.17),
      s('beta-psa', 'Beta Piscis Austrini', 337.876, -32.346, 4.29),
      s('gamma-psa', 'Gamma Piscis Austrini', 343.131, -32.875, 4.46),
      s('delta-psa', 'Delta Piscis Austrini', 343.987, -32.54, 4.21),
    ],
    lines: [
      ['fomalhaut', 'epsilon-psa'],
      ['epsilon-psa', 'beta-psa'],
      ['beta-psa', 'gamma-psa'],
      ['gamma-psa', 'delta-psa'],
      ['delta-psa', 'fomalhaut'],
    ],
  },
  fromTonight('zwillinge', 'zwillinge', 'Zwillinge'),
  {
    id: 'loewe',
    name: 'Löwe',
    stars: [
      t('regulus'),
      s('eta-leo', 'Eta Leonis', 151.833, 16.763, 3.49),
      s('algieba', 'Algieba', 154.993, 19.842, 2.08),
      s('adhafera', 'Adhafera', 154.173, 23.417, 3.44),
      s('mu-leo', 'Mu Leonis', 148.191, 26.007, 3.88),
      s('epsilon-leo', 'Epsilon Leonis', 146.463, 23.774, 2.98),
      s('zosma', 'Zosma', 168.527, 20.524, 2.56),
      s('chertan', 'Chertan', 168.56, 15.43, 3.33),
      s('denebola', 'Denebola', 177.265, 14.572, 2.13),
    ],
    lines: [
      ['regulus', 'eta-leo'],
      ['eta-leo', 'algieba'],
      ['algieba', 'adhafera'],
      ['adhafera', 'mu-leo'],
      ['mu-leo', 'epsilon-leo'],
      ['algieba', 'zosma'],
      ['zosma', 'denebola'],
      ['denebola', 'chertan'],
      ['chertan', 'regulus'],
    ],
  },
  {
    id: 'bootes',
    name: 'Bootes',
    stars: [
      t('arktur'),
      s('izar', 'Izar', 221.247, 27.074, 2.37),
      s('delta-boo', 'Delta Bootis', 228.876, 33.315, 3.47),
      s('nekkar', 'Nekkar', 225.487, 40.39, 3.49),
      s('seginus', 'Seginus', 218.02, 38.308, 3.03),
      s('rho-boo', 'Rho Bootis', 217.957, 30.371, 3.57),
      s('muphrid', 'Muphrid', 208.671, 18.398, 2.68),
    ],
    lines: [
      ['arktur', 'izar'],
      ['izar', 'delta-boo'],
      ['delta-boo', 'nekkar'],
      ['nekkar', 'seginus'],
      ['seginus', 'rho-boo'],
      ['rho-boo', 'arktur'],
      ['arktur', 'muphrid'],
    ],
  },
  fromTonight('fuhrmann', 'fuhrmann', 'Fuhrmann'),
  {
    id: 'schlangentraeger',
    name: 'Schlangenträger',
    stars: [
      s('rasalhague', 'Rasalhague', 263.734, 12.56, 2.08),
      s('kappa-oph', 'Kappa Ophiuchi', 254.417, 9.375, 3.2),
      s('yed-prior', 'Yed Prior', 243.586, -3.694, 2.74),
      s('zeta-oph', 'Zeta Ophiuchi', 249.29, -10.567, 2.56),
      s('sabik', 'Sabik', 257.595, -15.725, 2.43),
      s('cebalrai', 'Cebalrai', 265.868, 4.567, 2.77),
    ],
    lines: [
      ['rasalhague', 'kappa-oph'],
      ['kappa-oph', 'yed-prior'],
      ['yed-prior', 'zeta-oph'],
      ['zeta-oph', 'sabik'],
      ['sabik', 'cebalrai'],
      ['cebalrai', 'rasalhague'],
    ],
  },
  fromTonight('grosser-wagen', 'grosser-wagen', 'Grosser Wagen'),
  {
    id: 'stier',
    name: 'Stier',
    stars: [
      t('aldebaran'),
      t('elnath'),
      s('lambda-tau', 'Lambda Tauri', 60.17, 12.49, 3.41),
      s('gamma-tau', 'Gamma Tauri', 64.948, 15.628, 3.65),
      s('delta-tau', 'Delta Tauri', 65.734, 17.543, 3.76),
      s('epsilon-tau', 'Epsilon Tauri', 67.154, 19.18, 3.53),
      s('zeta-tau', 'Zeta Tauri', 84.411, 21.143, 3.0),
    ],
    lines: [
      ['lambda-tau', 'gamma-tau'],
      ['gamma-tau', 'delta-tau'],
      ['delta-tau', 'epsilon-tau'],
      ['epsilon-tau', 'elnath'],
      ['gamma-tau', 'aldebaran'],
      ['aldebaran', 'zeta-tau'],
    ],
  },
  {
    id: 'widder',
    name: 'Widder',
    stars: [s('hamal', 'Hamal', 31.793, 23.463, 2.0), s('sheratan', 'Sheratan', 28.66, 20.808, 2.64), s('mesarthim', 'Mesarthim', 28.383, 19.294, 3.88), s('41-ari', '41 Arietis', 42.496, 27.26, 3.63)],
    lines: [
      ['41-ari', 'hamal'],
      ['hamal', 'sheratan'],
      ['sheratan', 'mesarthim'],
    ],
  },
  fromTonight('perseus', 'perseus', 'Perseus'),
  {
    id: 'andromeda',
    name: 'Andromeda',
    stars: [s('alpheratz', 'Alpheratz', 2.097, 29.09, 2.06), s('delta-and', 'Delta Andromedae', 9.832, 30.861, 3.27), s('mirach', 'Mirach', 17.433, 35.621, 2.05), s('mu-and', 'Mu Andromedae', 14.188, 38.499, 3.87), s('almach', 'Almach', 30.975, 42.33, 2.26)],
    lines: [
      ['alpheratz', 'delta-and'],
      ['delta-and', 'mirach'],
      ['mirach', 'almach'],
      ['mirach', 'mu-and'],
    ],
  },
];

export function findFigure(id: FigureId): SkyFigure {
  return FIGURES.find((f) => f.id === id) as SkyFigure;
}

/** The name of a constellation figure in a language. */
export function figureName(id: FigureId, german: string, lang: Lang = 'de'): string {
  return lang === 'de' ? german : FIGURE_NAME_EN[id];
}
