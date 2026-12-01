import { perLanguage } from '../../core/i18n';
import { Lang } from '../../core/language';
import { BodyId } from '../../outward-journey/data/planets';
import { STATION_EN, UNIT_EN } from './data.en';

/** How long the light was under way, grouped by a quiet label in the light ladder. */
export type UnitGroup = 'Sekunden und Minuten' | 'Tage' | 'Jahre' | 'Jahrhunderte' | 'Jahrtausende' | 'Jahrmillionen' | 'Jahrmilliarden';

export const UNIT_GROUPS: readonly UnitGroup[] = ['Sekunden und Minuten', 'Tage', 'Jahre', 'Jahrhunderte', 'Jahrtausende', 'Jahrmillionen', 'Jahrmilliarden'];

/** A calm point or glow drawn on the device. */
export interface GlowPicture {
  readonly kind: 'glow';
  readonly shape: 'point' | 'disc' | 'pair' | 'cloud' | 'band';
  readonly color: string;
  /** Diameter of the point or disc, in CSS px. */
  readonly size: number;
}

/** The same photo as in Modul A, with its credit. */
export interface PhotoPicture {
  readonly kind: 'photo';
  readonly body: BodyId;
}

export type StationPicture = GlowPicture | PhotoPicture;

export interface Station {
  readonly id: string;
  /** Light travel time in years, for the order and the life line. */
  readonly years: number;
  /** The time as shown, large. */
  readonly time: string;
  readonly unit: UnitGroup;
  readonly name: string;
  readonly sentence: string;
  /** „Als dieses Licht losflog: …“ */
  readonly then: string;
  readonly picture: StationPicture;
  /** Text alternative of the picture: what can be seen. */
  readonly alt: string;
  /** The reversal "what someone there would see of the Earth", collapsed at first. */
  readonly reversal?: 'year' | string;
}

const YEAR_IN_SECONDS = 365.25 * 24 * 3600;
const glow = (shape: GlowPicture['shape'], color: string, size: number): GlowPicture => ({ kind: 'glow', shape, color, size });
const photo = (body: BodyId): PhotoPicture => ({ kind: 'photo', body });

/** The 17 stations of the light ladder, from the Moon to the oldest light. Texts from the concept, written for the late 2020s. */
export const STATIONS: readonly Station[] = [
  {
    id: 'mond',
    years: 1.3 / YEAR_IN_SECONDS,
    time: '1,3 Sekunden',
    unit: 'Sekunden und Minuten',
    name: 'Mond',
    sentence: '„Den Mond siehst du so, wie er vor einem Atemzug war.“',
    then: 'eben gerade.',
    picture: glow('disc', '#e8e4d8', 30),
    alt: 'Der Mond, hell und fast voll.',
  },
  {
    id: 'sonne',
    years: 500 / YEAR_IN_SECONDS,
    time: '8 Minuten 20 Sekunden',
    unit: 'Sekunden und Minuten',
    name: 'Sonne',
    sentence: '„Würde die Sonne jetzt erlöschen, wir merkten es erst in acht Minuten.“',
    then: 'vor acht Minuten. Fast nichts ist so frisch wie Sonnenlicht.',
    picture: glow('disc', '#ffe6a8', 26),
    alt: 'Die Sonne als heller, warmer Ball.',
  },
  {
    id: 'jupiter',
    years: (43 * 60) / YEAR_IN_SECONDS,
    time: 'ca. 43 Minuten',
    unit: 'Sekunden und Minuten',
    name: 'Jupiter',
    sentence: '„Das Licht von Jupiter braucht so lange wie eine Schulstunde.“',
    then: 'je nach Stand der Planeten vor 35 bis 52 Minuten.',
    picture: glow('point', '#f6ead0', 9),
    alt: 'Jupiter, ein ruhiger, heller Punkt.',
  },
  {
    id: 'voyager',
    years: (23 * 3600) / YEAR_IN_SECONDS,
    time: 'fast 1 Tag',
    unit: 'Tage',
    name: 'Voyager 1',
    sentence: '„Ein Funkspruch von Voyager 1 ist fast einen ganzen Tag unterwegs.“',
    then: 'gestern. Ende 2026 ist Voyager 1 als erstes Ding, das Menschen gebaut haben, einen Lichttag von uns entfernt.',
    picture: photo('voyager'),
    alt: 'Die Raumsonde Voyager 1 mit ihrer grossen Antennenschüssel.',
  },
  {
    id: 'alpha-centauri',
    years: 4.37,
    time: 'gut 4 Jahre',
    unit: 'Jahre',
    name: 'Alpha Centauri',
    sentence: '„Unsere nächsten Nachbarn. Ihr Licht ist ein paar Jahre alt.“',
    then: '2022. Von Mitteleuropa aus nicht zu sehen, nur von weiter südlich.',
    picture: glow('pair', '#fff0c8', 8),
    alt: 'Zwei helle, gelbliche Sterne dicht beieinander.',
  },
  {
    id: 'sirius',
    years: 8.6,
    time: '8,6 Jahre',
    unit: 'Jahre',
    name: 'Sirius',
    sentence: '„Der hellste Stern am Himmel. Sein Licht ging los, als du acht Jahre jünger warst.“',
    then: '2018.',
    picture: glow('point', '#dfe9ff', 10),
    alt: 'Ein sehr heller, bläulich weisser Punkt.',
  },
  {
    id: 'arktur',
    years: 37,
    time: '37 Jahre',
    unit: 'Jahre',
    name: 'Arktur',
    sentence: '„Ein oranger Riese im Frühlingshimmel.“',
    then: 'um 1990, kurz nachdem die Mauer gefallen war.',
    picture: glow('point', '#ffcf8a', 10),
    alt: 'Ein heller, oranger Punkt.',
    reversal: 'year',
  },
  {
    id: 'aldebaran',
    years: 65,
    time: '65 Jahre',
    unit: 'Jahre',
    name: 'Aldebaran',
    sentence: '„Das rote Auge des Stiers.“',
    then: '1961. Juri Gagarin fliegt als erster Mensch ins All.',
    picture: glow('point', '#ffb27a', 9),
    alt: 'Ein oranger Punkt.',
  },
  {
    id: 'polarstern',
    years: 430,
    time: 'ca. 430 Jahre',
    unit: 'Jahrhunderte',
    name: 'Polarstern',
    sentence: '„Er steht still, während sich der Himmel um ihn dreht.“',
    then: 'um 1600. Wenig später richtet Galilei zum ersten Mal ein Fernrohr zum Himmel.',
    picture: glow('point', '#fff4dc', 7),
    alt: 'Ein einzelner, mittelheller Stern.',
    reversal: '„Und andersherum: Wer heute auf dem Polarstern stünde und mit einem riesigen Fernrohr zur Erde schaute, sähe die Erde um 1600.“',
  },
  {
    id: 'rigel',
    years: 860,
    time: 'ca. 860 Jahre',
    unit: 'Jahrhunderte',
    name: 'Rigel',
    sentence: '„Der blaue Fuss des Orion.“',
    then: 'im Hochmittelalter. Barbarossa ist Kaiser.',
    picture: glow('point', '#cfe0ff', 9),
    alt: 'Ein blauweisser Stern.',
  },
  {
    id: 'deneb',
    years: 2600,
    time: 'ca. 2.600 Jahre',
    unit: 'Jahrtausende',
    name: 'Deneb',
    sentence: '„Einer der leuchtkräftigsten Sterne, die man mit blossem Auge sehen kann.“',
    then: 'Im alten Griechenland fragt Thales, woraus die Welt besteht.',
    picture: glow('point', '#f3f4ff', 8),
    alt: 'Ein weisser Stern.',
  },
  {
    id: 'h-chi-persei',
    years: 7500,
    time: 'ca. 7.500 Jahre',
    unit: 'Jahrtausende',
    name: 'Doppelsternhaufen h und χ Persei',
    sentence: '„Zwei Nebelflecken nebeneinander, jeder aus Hunderten Sternen.“',
    then: 'In Mitteleuropa bauen die ersten Bauern ihre Langhäuser.',
    picture: glow('cloud', '#c9cce0', 22),
    alt: 'Zwei kleine, neblige Flecken nebeneinander.',
  },
  {
    id: 'zentrum',
    years: 26_000,
    time: 'ca. 26.000 Jahre',
    unit: 'Jahrtausende',
    name: 'Zentrum der Milchstrasse',
    sentence: '„Dieses Licht ist losgeflogen, als Menschen ihre Hände an Höhlenwände malten.“',
    then: 'Mitten in der letzten Eiszeit. In Europa jagen Menschen Mammuts.',
    picture: glow('band', '#e9c98f', 30),
    alt: 'Ein heller, staubiger Lichtschleier.',
  },
  {
    id: 'lmc',
    years: 160_000,
    time: 'ca. 160.000 Jahre',
    unit: 'Jahrtausende',
    name: 'Grosse Magellansche Wolke',
    sentence: '„Eine kleine Galaxie, die die Milchstrasse begleitet.“',
    then: 'Unsere Art lebt nur in Afrika. Von Mitteleuropa aus nicht zu sehen, nur weiter südlich.',
    picture: photo('grosse-magellansche-wolke'),
    alt: 'Ein breites, bläuliches Sternenband mit rosa leuchtenden Gaswolken.',
  },
  {
    id: 'andromeda',
    years: 2_500_000,
    time: 'ca. 2,5 Mio. Jahre',
    unit: 'Jahrmillionen',
    name: 'Andromedagalaxie',
    sentence: '„Das älteste Licht, das du mit blossem Auge sehen kannst.“',
    then: 'Die ersten Menschen schlagen Werkzeuge aus Stein.',
    picture: photo('andromeda'),
    alt: 'Eine grosse, schräg liegende Spiralgalaxie mit hellem Kern.',
    reversal: '„Und andersherum: Wer heute in der Andromedagalaxie stünde und mit einem riesigen Fernrohr zur Erde schaute, sähe keine Menschen. Nur die ersten, die Steine bearbeiten.“',
  },
  {
    id: 'jades',
    years: 13.5e9,
    time: 'ca. 13,5 Mrd. Jahre',
    unit: 'Jahrmilliarden',
    name: 'JADES-GS-z14-0',
    sentence: '„Wir sehen sie so, wie sie kurz nach dem Urknall war.“',
    then: 'Die Erde gibt es noch lange nicht. Die Sonne auch nicht.',
    picture: photo('jades-gs-z14-0'),
    alt: 'Ein winziger, rötlicher Fleck zwischen vielen anderen Galaxien.',
  },
  {
    id: 'cmb',
    years: 13.8e9,
    time: 'ca. 13,8 Mrd. Jahre',
    unit: 'Jahrmilliarden',
    name: 'Kosmischer Mikrowellenhintergrund',
    sentence: '„Das älteste Licht, das es gibt.“',
    then: 'Es gibt noch keine Sterne.',
    picture: photo('mikrowellenhintergrund'),
    alt: 'Eine ovale Himmelskarte mit fleckigen warmen und kühlen Farben.',
  },
];

/** The stations of the main journey, around the birth star (or Arktur). */
export const MAIN_JOURNEY_STATIONS = ['sonne', 'zentrum', 'andromeda'] as const;

/** The light time of Arktur, used for the reversal. */
export const ARKTUR_YEARS = 37;

/** The texts of a station in one language; a written reversal, where the station has one. */
export type StationText = Pick<Station, 'time' | 'name' | 'sentence' | 'then' | 'alt'> & { readonly reversal?: string };

/** The stations with their texts in a language. A reversal by year stays "year": it is written when the ladder is built. */
export const stations = perLanguage((lang): readonly Station[] =>
  lang === 'de'
    ? STATIONS
    : STATIONS.map((s) => {
        const { reversal, ...text } = STATION_EN[s.id];
        return { ...s, ...text, ...(s.reversal && s.reversal !== 'year' ? { reversal } : {}) };
      }),
);

/** The quiet label of a unit group in a language. */
export function unitLabel(unit: UnitGroup, lang: Lang = 'de'): string {
  return lang === 'de' ? unit : UNIT_EN[unit];
}

export function findStation(id: string, lang: Lang = 'de'): Station | undefined {
  return stations(lang).find((s) => s.id === id);
}
