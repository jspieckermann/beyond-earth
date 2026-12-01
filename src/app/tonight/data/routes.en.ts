import type { RouteContext, StepText } from './routes';
import type { FigureId, StarId } from './stars';

const turn = (c: RouteContext) => `Turn ${c.direction.towards}.`;
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** English steps of the compass routes, by route id. */
export const COMPASS_ROUTE_EN: Readonly<Record<string, (c: RouteContext) => readonly [StepText, StepText]>> = {
  schwan: (c) => [
    { title: turn(c), text: `The brightest star there, ${c.height('wega')}, is Vega.`, at: 'wega' },
    { title: `${c.step('wega', 'deneb')}.`, text: 'Five stars form a cross, Cygnus the Swan, with Deneb at the top. The band runs right through it.', at: 'deneb' },
  ],
  'perseus-kapella': (c) => [
    { title: turn(c), text: capital(`${c.height('kapella')} shines a bright, slightly yellowish star: Capella.`), at: 'kapella' },
    { title: `${c.step('kapella', 'mirfak')}: an arc of fainter stars.`, text: 'That is Perseus. The band runs right through it.', at: 'mirfak' },
  ],
  'zwillinge-fuhrmann': (c) => [
    { title: turn(c), text: `Two equally bright stars side by side, ${c.height('pollux')}: Castor and Pollux, the Twins.`, at: 'pollux' },
    {
      title: `${c.step('pollux', 'kapella')}: Capella.`,
      text: 'It is the brightest star in the pentagon of Auriga. The band runs between the Twins and Capella.',
      at: 'kapella',
    },
  ],
  orion: (c) => [
    { title: turn(c), text: `Three stars in a short row, ${c.height('alnilam')}: Orion’s belt. Above it shines the reddish Betelgeuse.`, at: 'beteigeuze' },
    {
      title: `${c.step('beteigeuze', 'kapella')}: Capella.`,
      text: 'The band passes right beside Betelgeuse and climbs up to Capella. Here it is pale, because you are looking out of the Milky Way.',
      at: 'kapella',
    },
  ],
  adler: (c) => [
    { title: turn(c), text: `A bright star with a fainter companion on each side, ${c.height('atair')}: Altair in Aquila.`, at: 'atair' },
    {
      title: `${c.step('atair', 'deneb')}: Deneb.`,
      text: 'It stands at the top of Cygnus. The band flows up from Altair to it, right through the Summer Triangle.',
      at: 'deneb',
    },
  ],
  schuetze: (c) => [
    {
      title: turn(c),
      text: `Low above the horizon, ${c.height('nunki')}, eight stars stand like a teapot: Sagittarius. Behind it lies the centre of the Milky Way.`,
      at: 'nunki',
    },
    { title: `${c.step('nunki', 'atair')}: Altair.`, text: 'The band rises like steam from the teapot and runs up past Altair on the left.', at: 'atair' },
  ],
  'kassiopeia-polarstern': (c) => [
    { title: turn(c), text: `A single star of medium brightness, ${c.height('polarstern')}: Polaris. It stays in its place all night.`, at: 'polarstern' },
    { title: `${c.step('polarstern', 'schedar')}: a large W.`, text: 'That is Cassiopeia. The band runs right through it.', at: 'schedar' },
  ],
  'kassiopeia-perseus': (c) => [
    { title: turn(c), text: `Five bright stars in the shape of a W, ${c.height('schedar')}: Cassiopeia.`, at: 'schedar' },
    { title: `${c.step('schedar', 'mirfak')}: an arc of fainter stars.`, text: 'That is Perseus. The band links the two constellations.', at: 'mirfak' },
  ],
};

/** English steps of the „Über dir“ routes, by route id. */
export const ZENITH_ROUTE_EN: Readonly<Record<string, (c: RouteContext) => readonly [StepText, StepText, StepText]>> = {
  'zenit-kassiopeia': (c) => [
    { title: 'Above you: a large W.', text: 'Five bright stars, Cassiopeia. The band runs right through it.', at: 'gamma-cas' },
    {
      title: 'Follow the veil across the sky above you.',
      text: `${c.towards('deneb')} to Deneb, ${c.towards('mirfak')} to Perseus. Up here the band is clearest, because there is no haze in front of it.`,
      at: 'deneb',
    },
    {
      title: `Just over a fist beside the W, ${c.towards('andromeda')}:`,
      text: 'a small, elongated hazy patch. That is Andromeda. You see it best when you look just beside it.',
      at: 'schedar',
    },
  ],
  'zenit-schwan': (c) => [
    { title: 'Above you: a large cross.', text: 'That is Cygnus with Deneb at the top. The band runs along its length.', at: 'sadr' },
    {
      title: 'Follow the veil across the sky above you.',
      text: `${c.towards('atair')} to Aquila, ${c.towards('schedar')} to Cassiopeia. Up here the band is clearest, because there is no haze in front of it.`,
      at: 'deneb',
    },
    { title: `Beside the cross, ${c.towards('wega')}:`, text: 'Vega, the brightest star up here. With Deneb and Altair it forms the Summer Triangle.', at: 'wega' },
  ],
  'zenit-fuhrmann': (c) => [
    { title: 'Above you: Capella.', text: 'The bright, yellowish star is the top of a pentagon, Auriga. The band runs through it.', at: 'kapella' },
    {
      title: 'Follow the veil across the sky above you.',
      text: `${c.towards('mirfak')} to Perseus, ${c.towards('beteigeuze')} to Orion. The winter band is paler, because you are looking out of the Milky Way.`,
      at: 'mirfak',
    },
    { title: `A little to one side, ${c.towards('plejaden')}:`, text: 'a small, dense cluster of stars. Those are the Pleiades, the Seven Sisters.', at: 'plejaden' },
  ],
  'zenit-perseus': (c) => [
    { title: 'Above you: an arc of stars.', text: 'That is Perseus with Mirfak in the middle. The band runs through it.', at: 'mirfak' },
    { title: 'Follow the veil across the sky above you.', text: `${c.towards('kapella')} to Capella, ${c.towards('schedar')} to the W of Cassiopeia.`, at: 'kapella' },
    { title: `A little to one side, ${c.towards('plejaden')}:`, text: 'a small, dense cluster of stars. Those are the Pleiades, the Seven Sisters.', at: 'plejaden' },
  ],
};

/** English names of stars that are spelt differently in English. */
export const STAR_NAME_EN: Readonly<Partial<Record<StarId, string>>> = {
  wega: 'Vega',
  atair: 'Altair',
  'gamma-cas': 'Cassiopeia',
  kapella: 'Capella',
  polarstern: 'Polaris',
  beteigeuze: 'Betelgeuse',
  prokyon: 'Procyon',
  plejaden: 'Pleiades',
  kastor: 'Castor',
  arktur: 'Arcturus',
};

/** How the English steps speak of the meeting figures. */
export const FIGURE_SPOKEN_EN: Readonly<Record<FigureId, string>> = {
  kassiopeia: 'the W of Cassiopeia',
  schwan: 'the cross of Cygnus',
  perseus: 'the arc of Perseus',
  fuhrmann: 'the pentagon of Auriga',
  'grosser-wagen': 'the Plough',
  sommerdreieck: 'the Summer Triangle',
  adler: 'Aquila',
  orion: 'Orion with its three belt stars',
  zwillinge: 'the twins Castor and Pollux',
  skorpion: 'Scorpius',
  schuetze: 'the Teapot of Sagittarius',
};

/** The texts around the routes in English. */
export const ROUTE_WORDS_EN = {
  towards: (direction: string) => `Towards the ${direction.toLowerCase()}`,
  overhead: 'Above you',
  rises: (spoken: string, height: string) => `The band rises up to ${spoken}, ${height}.`,
  standsOverhead: (where: string, spoken: string) => `${where} stands ${spoken}.`,
  almostOverhead: 'Almost straight above you',
  highOverhead: 'High above you',
  continueAbove: ' Continue under “Above you”.',
  followUp: 'Follow the band upwards.',
  tooLow: (clock: string, star: string) => `At ${clock}, ${star} is too low. Move the time back or choose another direction.`,
  fallback: 'Look for a pale, grey band high in the sky, away from the bright horizon. Look just beside it and it becomes clearer.',
};
