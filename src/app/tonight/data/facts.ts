import { FactSheetContent } from '../../core/fact-sheet';
import { Lang } from '../../core/language';
import { PICTURE_IDS, picture } from './pictures';

/** Every picture credit, once per author and licence. */
const PICTURE_CREDITS = [...new Set(PICTURE_IDS.map((id) => `${picture(id).author}, ${picture(id).licence}`))].join(' · ');

const FACTS: Readonly<Record<Lang, FactSheetContent>> = {
  de: {
    kicker: 'Heute Nacht',
    facts: [
      'Ganz dunkel ist es erst, wenn die Sonne 18 Grad unter dem Horizont steht. In Hamburg passiert das von etwa Ende Mai bis Ende Juli gar nicht: Dort bleibt es die ganze Nacht ein wenig hell. Planeten und die hellsten Sterne siehst du schon in der Dämmerung, wenn die Sonne 6 bis 10 Grad unter dem Horizont steht.',
      'Der Mond stört, weil sein Licht den ganzen Himmel aufhellt. Schon ein halber Mond verschluckt das schwache Band der Milchstrasse und blasse Nebel wie die Andromedagalaxie. Planeten und helle Sterne bleiben gut sichtbar.',
      'Sterne funkeln, weil ihr Licht als winziger Punkt durch die unruhige Luft kommt. Planeten sind kleine Scheiben, ihr Licht flackert kaum. So unterscheidest du sie.',
      'Wie dunkel es an deinem Ort ist, wählst du selbst. Die Anwendung schlägt eine Stufe nach der Art des Ortes vor, kennt aber keine Karte der Lichtverschmutzung und auch nicht die Strassenlaterne neben dir.',
      'Übers Jahr ändert sich das Band: Im Sommer schauen wir am Abend zum Zentrum der Milchstrasse, wo die meisten Sterne stehen. Im Winter schauen wir nach aussen, dort ist das Band dünner und blasser.',
      'An einem wirklich dunklen Ort siehst du mit blossem Auge etwa 2.000 bis 3.000 Sterne gleichzeitig, mitten in der Stadt nur wenige Dutzend.',
      'Eine Faust am ausgestreckten Arm deckt etwa 10 Grad des Himmels ab, vom Horizont bis über deinen Kopf sind es neun Fäuste.',
      'Alle Zeiten und Positionen sind für deinen Ort berechnet, nicht beobachtet. Wolken, Dunst, Berge und Häuser am Horizont kennt die Rechnung nicht.',
    ],
    sources: [
      { kind: 'Orte', source: 'GeoNames, CC BY 4.0' },
      { kind: 'Sternenparks', source: 'DarkSky International, International Dark Sky Places' },
      { kind: 'Sternpositionen', source: 'Yale Bright Star Catalogue' },
      { kind: 'Sonne, Mond und Planeten', source: 'Astronomy Engine, MIT-Lizenz' },
      { kind: 'Bilder (Wikimedia Commons)', source: PICTURE_CREDITS },
    ],
  },
  en: {
    kicker: 'Tonight',
    facts: [
      'It is only completely dark once the Sun is 18 degrees below the horizon. In Edinburgh that does not happen at all from about early May to mid-August: the whole night stays a little light. You can see planets and the brightest stars already in twilight, when the Sun is 6 to 10 degrees below the horizon.',
      'The Moon gets in the way because its light brightens the whole sky. Even a half moon swallows the faint band of the Milky Way and pale hazes like the Andromeda Galaxy. Planets and bright stars stay easy to see.',
      'Stars twinkle because their light comes through the restless air as a tiny point. Planets are small discs, and their light hardly flickers. That is how you tell them apart.',
      'You choose how dark it is at your place. The app suggests a level from the kind of place, but it knows no map of light pollution and not the street light next to you.',
      'The band changes over the year: in summer we look towards the centre of the Milky Way in the evening, where most of the stars are. In winter we look outwards, where the band is thinner and paler.',
      'At a really dark place you can see about 2,000 to 3,000 stars at once with the naked eye, in the middle of a city only a few dozen.',
      'A fist at arm’s length covers about 10 degrees of the sky; from the horizon to above your head it is nine fists.',
      'All times and positions are calculated for your place, not observed. The calculation knows nothing of clouds, haze, mountains or houses on the horizon.',
    ],
    sources: [
      { kind: 'Places', source: 'GeoNames, CC BY 4.0' },
      { kind: 'Dark-sky places', source: 'DarkSky International, International Dark Sky Places' },
      { kind: 'Star positions', source: 'Yale Bright Star Catalogue' },
      { kind: 'Sun, Moon and planets', source: 'Astronomy Engine, MIT licence' },
      { kind: 'Pictures (Wikimedia Commons)', source: PICTURE_CREDITS },
    ],
  },
};

/** „Wie genau weiss man das?“ for Heute Nacht, in a language. */
export const tonightFacts = (lang: Lang): FactSheetContent => FACTS[lang];

/** The German facts. */
export const TONIGHT_FACTS: FactSheetContent = FACTS.de;
