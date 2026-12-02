import { Lang } from '../../core/language';
import { UnseenPictureId } from './credits';

/** The five kinds of light of "Ein Band, viele Lichter", in their order. */
export const VIEW_IDS = ['sichtbar', 'nah-ir', 'fern-ir', 'radio', 'gamma'] as const;
export type ViewId = (typeof VIEW_IDS)[number];

/** The views of the main-journey variant. */
export const MAIN_JOURNEY_VIEWS: readonly ViewId[] = ['sichtbar', 'nah-ir', 'radio'];

export interface View {
  readonly id: ViewId & UnseenPictureId;
  /** Label of the choice ("Nahes Infrarot"). */
  readonly name: string;
  /** The poetic sentence, with its quotation marks. */
  readonly line: string;
  /** One short sentence of why; shown in the main journey, where `seen` and `learned` are left out. */
  readonly explanation: string;
  /** What the picture shows compared with the eye ("Sichtbar": what the eye sees). */
  readonly seen: string;
  /** What only this kind of light reveals ("Sichtbar": where the eye reaches its limit). */
  readonly learned: string;
  /** Text alternative of the picture: what can be seen, and what changes compared with "Sichtbar". */
  readonly alt: string;
}

const de: readonly View[] = [
  {
    id: 'sichtbar',
    name: 'Sichtbar',
    line: '„So sieht dein Auge die Milchstrasse. Die dunklen Flecken sind keine Lücken, das ist Staub.“',
    explanation: 'Dunkle Wolken aus Staub verdecken das Zentrum.',
    seen: 'Sterne in unserer Nachbarschaft, höchstens einige Tausend Lichtjahre entfernt. Davor dunkle Wolken aus Staub.',
    learned: 'Hinter dem Staub endet der Blick. Das Zentrum, 26.000 Lichtjahre entfernt, und der grösste Teil der Milchstrasse bleiben verborgen.',
    alt: 'Das Band der Milchstrasse im sichtbaren Licht: ein heller Streifen, in der Mitte von dunklen Staubwolken zerrissen. Unten rechts die beiden Magellanschen Wolken.',
  },
  {
    id: 'nah-ir',
    name: 'Nahes Infrarot',
    line: '„Hinter dem Staub: Milliarden Sterne, die dein Auge nie sehen wird.“',
    explanation: 'Infrarot geht durch den Staub fast ungehindert hindurch.',
    seen: 'Der Staub wird fast durchsichtig. In der Mitte erscheint ein heller Bauch aus Sternen, und der ganze Himmel ist voller Sterne, die für das Auge zu schwach sind.',
    learned: 'Wie die Milchstrasse gebaut ist: eine flache Scheibe mit einem dicken Kern aus Milliarden alter Sterne. Nur in diesem Licht kann man die Sterne verfolgen, die um das Schwarze Loch kreisen.',
    alt: 'Der Staub verschwindet, in der Mitte leuchtet ein heller Bauch aus Sternen. Das Band ist schmal und gleichmässig.',
  },
  {
    id: 'fern-ir',
    name: 'Fernes Infrarot',
    line: '„Jetzt leuchtet der Staub selbst. Aus ihm entstehen neue Sterne.“',
    explanation: 'Der Staub ist kalt, aber nicht ganz kalt. Seine Wärme ist dieses Licht.',
    seen: 'Die Sterne verschwinden. Dafür leuchtet der Staub, genau dort, wo das Auge nur dunkle Flecken sieht.',
    learned: 'Wo gerade neue Sterne entstehen: tief in kalten Wolken aus Staub und Gas, durch die kein sichtbares Licht dringt.',
    alt: 'Statt Sternen glüht ein oranges Gespinst aus Staub, am hellsten entlang der Scheibe. Unten links eine dunkle Lücke in den Messdaten.',
  },
  {
    id: 'radio',
    name: 'Radio',
    line: '„Schnelle Teilchen in den Magnetfeldern der Galaxie. Und mittendrin etwas, das funkt.“',
    explanation:
      'Elektronen, fast so schnell wie das Licht, senden in den Magnetfeldern der Milchstrasse Radiowellen aus. Der grosse Bogen sind die Reste alter Sternexplosionen. Im hellen Zentrum liegt Sagittarius A*.',
    seen: 'Keine Sterne, kein Staub. Ein glattes Band, riesige blasse Bögen über den Himmel und am hellsten das Zentrum.',
    learned: 'Dass die ganze Galaxie von Magnetfeldern und schnellen Teilchen durchzogen ist. Die Bögen sind Spuren alter Sternexplosionen. In diesem Licht wurde 1974 Sagittarius A* entdeckt, das Schwarze Loch im Zentrum.',
    alt: 'Statt Sternen ein glattes blaues Band und ein riesiger, blasser Bogen nach oben links. Das Zentrum ist am hellsten.',
  },
  {
    id: 'gamma',
    name: 'Gamma',
    line: '„Spuren eines Ausbruchs aus dem Zentrum, grösser als die halbe Milchstrasse.“',
    explanation: 'Die Blasen wurden erst 2010 entdeckt. Woher sie genau kommen, wird noch erforscht.',
    seen: 'Über und unter dem Zentrum zwei riesige Blasen, je rund 25.000 Lichtjahre hoch. Im sichtbaren Licht ist dort nur dunkler Himmel.',
    learned: 'Dass das heute ruhige Zentrum vor einigen Millionen Jahren gewaltig ausgebrochen ist. Ob das Schwarze Loch die Ursache war oder viele Sternexplosionen auf einmal, wird noch erforscht. Die Blasen wurden erst 2010 entdeckt.',
    alt: 'Über und unter der grell leuchtenden Scheibe ragen zwei riesige, helle Blasen aus dem Zentrum.',
  },
];

const en: readonly View[] = [
  {
    id: 'sichtbar',
    name: 'Visible',
    line: '“This is how your eye sees the Milky Way. The dark patches are not gaps, they are dust.”',
    explanation: 'Dark clouds of dust hide the centre.',
    seen: 'Stars in our neighbourhood, at most a few thousand light-years away. In front of them, dark clouds of dust.',
    learned: 'Behind the dust the view ends. The centre, 26,000 light-years away, and most of the Milky Way stay hidden.',
    alt: 'The band of the Milky Way in visible light: a bright strip, torn in the middle by dark clouds of dust. At the lower right the two Magellanic Clouds.',
  },
  {
    id: 'nah-ir',
    name: 'Near infrared',
    line: '“Behind the dust: billions of stars your eye will never see.”',
    explanation: 'Infrared passes through the dust almost unhindered.',
    seen: 'The dust becomes almost transparent. In the middle a bright bulge of stars appears, and the whole sky is full of stars too faint for the eye.',
    learned: 'How the Milky Way is built: a flat disc with a thick core of billions of old stars. Only in this light can you follow the stars that circle the black hole.',
    alt: 'The dust disappears; in the middle a bright bulge of stars glows. The band is narrow and even.',
  },
  {
    id: 'fern-ir',
    name: 'Far infrared',
    line: '“Now the dust itself glows. New stars are born from it.”',
    explanation: 'The dust is cold, but not completely cold. Its warmth is this light.',
    seen: 'The stars disappear. Instead the dust glows, exactly where the eye sees only dark patches.',
    learned: 'Where new stars are being born right now: deep inside cold clouds of dust and gas that no visible light gets through.',
    alt: 'Instead of stars an orange web of dust glows, brightest along the disc. At the lower left a dark gap in the data.',
  },
  {
    id: 'radio',
    name: 'Radio',
    line: '“Fast particles in the galaxy’s magnetic fields. And in the middle of it, something that broadcasts.”',
    explanation:
      'Electrons, almost as fast as light, send out radio waves in the magnetic fields of the Milky Way. The huge arc is what is left of old star explosions. In the bright centre lies Sagittarius A*.',
    seen: 'No stars, no dust. A smooth band, huge faint arcs across the sky, and the centre brightest of all.',
    learned: 'That the whole galaxy is threaded with magnetic fields and fast particles. The arcs are traces of old star explosions. In this light Sagittarius A*, the black hole at the centre, was discovered in 1974.',
    alt: 'Instead of stars a smooth blue band and a huge, faint arc reaching up to the left. The centre is brightest.',
  },
  {
    id: 'gamma',
    name: 'Gamma',
    line: '“Traces of an outburst from the centre, larger than half the Milky Way.”',
    explanation: 'The bubbles were only discovered in 2010. Where exactly they come from is still being researched.',
    seen: 'Above and below the centre two huge bubbles, each about 25,000 light-years high. In visible light there is only dark sky there.',
    learned: 'That the centre, quiet today, erupted violently a few million years ago. Whether the black hole caused it or many star explosions at once is still being researched. The bubbles were only discovered in 2010.',
    alt: 'Above and below the glaring disc, two huge bright bubbles rise from the centre.',
  },
];

export const VIEWS: Readonly<Record<Lang, readonly View[]>> = { de, en };

export function findView(id: ViewId, lang: Lang): View {
  return VIEWS[lang].find((v) => v.id === id) as View;
}
