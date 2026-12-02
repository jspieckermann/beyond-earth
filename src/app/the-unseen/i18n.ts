import { FactSheetContent } from '../core/fact-sheet';
import { Lang } from '../core/language';

const de = {
  lead: '„Dein Auge sieht nur eine Farbe des Himmels. Hier sind die anderen.“',
  explanation: [
    'Licht ist eine Welle, und diese Wellen gibt es in allen Längen: von kilometerlangen Radiowellen bis zu Gammastrahlen, die kürzer sind als ein Atomkern. Dein Auge sieht davon nur einen schmalen Streifen, vom Violett bis zum Rot.',
    'Der Himmel sieht aber in jedem Licht anders aus. Kalter Staub, aus dem neue Sterne entstehen, strahlt Wärme ab, schnelle Teilchen funken Radiowellen, und die heftigsten Ausbrüche der Galaxie senden Gammastrahlen. Das Zentrum der Milchstrasse verbirgt sich für das Auge sogar ganz hinter Staub.',
    'Was du nachts siehst, ist also nur eine Ansicht von vielen. Weiter unten kannst du zwischen fünf davon umschalten.',
  ] as readonly string[],
  explanationCompact:
    'Radiowellen, Wärme, Röntgen- und Gammastrahlen sind auch Licht. Dein Auge sieht nur einen schmalen Streifen davon. Vieles im All leuchtet aber fast nur im Unsichtbaren, und das Zentrum der Milchstrasse verbirgt sich hinter Staub.',
  parts: { lichter: 'Ein Band, viele Lichter' },
  views: {
    choose: 'Ansicht wählen',
    seen: 'Was du siehst',
    learned: 'Was nur dieses Licht verrät',
    limit: 'Wo dein Auge an seine Grenze stösst',
    credit: 'Bild',
  },
  closingMain: '„Und alles, was du hier siehst, ist alt. Licht braucht Zeit.“',
  next: 'Weiter',
  facts: {
    kicker: 'Das Unsichtbare',
    facts: [
      'Die Farben der unsichtbaren Ansichten sind übersetzt. Sie zeigen Unsichtbares in Farben, die wir sehen können: Hell heisst „viel von diesem Licht“.',
      'Aus Richtung Zentrum kommt im sichtbaren Licht nur etwa ein Billionstel des Lichts durch den Staub.',
      'Die ersten Radiowellen aus der Milchstrasse fing Karl Jansky Anfang der 1930er-Jahre auf, eigentlich auf der Suche nach Störungen im Telefonfunk.',
    ],
    sources: [
      { kind: 'Himmelsbilder', source: 'Gaia, 2MASS, IRIS, Haslam 408 MHz, Fermi; Nachweis unter jedem Bild' },
    ],
  } as FactSheetContent,
};

export type UnseenTexts = typeof de;

const en: UnseenTexts = {
  lead: '“Your eye sees only one colour of the sky. Here are the others.”',
  explanation: [
    'Light is a wave, and these waves come in every length: from radio waves kilometres long to gamma rays shorter than the nucleus of an atom. Your eye sees only a narrow strip of it, from violet to red.',
    'Yet the sky looks different in every kind of light. Cold dust, from which new stars are born, gives off heat, fast particles broadcast radio waves, and the most violent outbursts of the galaxy send out gamma rays. The centre of the Milky Way even hides from the eye entirely behind dust.',
    'So what you see at night is only one view of many. Further down you can switch between five of them.',
  ],
  explanationCompact:
    'Radio waves, heat, X-rays and gamma rays are light too. Your eye sees only a narrow strip of it. Yet much in space shines almost only in the invisible, and the centre of the Milky Way hides behind dust.',
  parts: { lichter: 'One band, many lights' },
  views: {
    choose: 'Choose a view',
    seen: 'What you see',
    learned: 'What only this light reveals',
    limit: 'Where your eye reaches its limit',
    credit: 'Image',
  },
  closingMain: '“And everything you see here is old. Light takes time.”',
  next: 'Continue',
  facts: {
    kicker: 'The unseen',
    facts: [
      'The colours of the invisible views are translated. They show the invisible in colours we can see: bright means “a lot of this light”.',
      'From the direction of the centre, only about a trillionth of the visible light gets through the dust.',
      'Karl Jansky caught the first radio waves from the Milky Way in the early 1930s, while actually looking for interference in radio telephony.',
    ],
    sources: [
      { kind: 'Sky pictures', source: 'Gaia, 2MASS, IRIS, Haslam 408 MHz, Fermi; credit below each picture' },
    ],
  } as FactSheetContent,
};

export const UNSEEN_TEXT: Readonly<Record<Lang, UnseenTexts>> = { de, en };
