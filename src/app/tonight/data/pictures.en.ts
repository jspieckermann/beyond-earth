import type { EyeKey } from './pictures';

/** English captions of the naked-eye photos, and the labels of their marks in the order of the German marks. */
export const EYE_VIEW_EN: Readonly<Record<EyeKey, { readonly caption: string; readonly labels: readonly string[] }>> = {
  mond: { caption: 'The full Moon on a clear night between birch trees. It outshines most of the stars.', labels: ['Moon'] },
  saturn: { caption: 'Saturn is the inconspicuous point at the top left. Below, the Moon, with Mars and Spica.', labels: ['Saturn', 'Moon', 'Mars', 'Spica'] },
  plejaden: { caption: 'Below and to the right of the bright Venus, the small cluster of the Pleiades; at the top right, Capella.', labels: ['Pleiades', 'Venus', 'Capella'] },
  kapella: { caption: 'Capella is the bright star above and to the right of Venus.', labels: ['Capella', 'Venus', 'Pleiades'] },
  kassiopeia: { caption: 'The W of Cassiopeia above bushes, at a dark place.', labels: ['Cassiopeia'] },
  sommerdreieck: {
    caption: 'The Summer Triangle on a dark summer night: Vega at the top right, Deneb at the top left, Altair at the bottom.',
    labels: ['Vega', 'Deneb', 'Altair'],
  },
  orion: { caption: 'Wide-angle photo of Orion. It shows a few more stars than the eye sees.', labels: ['Belt', 'Orion Nebula', 'Betelgeuse', 'Rigel'] },
  jupiter: {
    caption: 'Jupiter at the right edge, Mars just above it, on 15 November 2026. Below them to the left, Regulus in Leo.',
    labels: ['Jupiter', 'Mars', 'Regulus'],
  },
  mars: { caption: 'Mars at the right edge, the brighter Jupiter just below it, on 15 November 2026.', labels: ['Mars', 'Jupiter'] },
  'jupiter+mars': { caption: 'Jupiter and Mars on 15 November 2026, at the right edge. Below them to the left, Regulus in Leo.', labels: ['Jupiter', 'Mars', 'Regulus'] },
  venus: {
    caption: 'Venus as the brightest point to the left above the horizon, the Milky Way above it. Taken in the Atacama in Chile, where the sky is especially dark.',
    labels: ['Venus'],
  },
  wagen: {
    caption: 'The Plough above the Old Faithful geyser in Yellowstone. Polaris lies outside the picture, at the top, along the back edge extended.',
    labels: ['The Plough'],
  },
  arktur: {
    caption: 'Wide-angle photo with softened stars, so that the bright ones stand out. At the top right, the handle of the Plough.',
    labels: ['Arcturus', 'Handle of the Plough'],
  },
  sirius: { caption: 'Sirius at the bottom left, Orion to the right between bare trees, on a winter night.', labels: ['Sirius', 'Orion'] },
  skorpion: {
    caption:
      'Wide-angle photo from the south, with softened stars. From Central Europe, Scorpius stands low above the horizon, and you usually do not see its tail. Only the camera shows the coloured clouds.',
    labels: ['Antares'],
  },
  andromeda: {
    caption: 'The Andromeda Galaxy on a dark night in Sweden. The camera shows the bright core as a patch; to the eye it is paler.',
    labels: ['Andromeda'],
  },
  milchstrasse: {
    caption: 'The Milky Way above Lake Oeschinen in Switzerland. The photo is a longer exposure: to the eye the band is paler and without colours.',
    labels: ['Milky Way'],
  },
};
