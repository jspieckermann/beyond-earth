import { Lang } from '../core/language';

const de = {
  factsQuestion: 'Wie genau weiss man das?',
  planetsIn: 'Planeten in die Lücke',
  planetsBack: 'Planeten zurücknehmen',
  goHome: 'Und jetzt zurück. Nach Hause.',
  zoomHint: 'Zum Hinauszoomen scrollen, nach oben ziehen oder ↑ drücken',
  homeTitle: 'Zurück bei der Erde',
  end: {
    label: 'Wie geht es weiter?',
    again: 'Nochmal reisen',
    jump: 'Zu einer Stufe springen',
    share: 'Bild teilen',
    next: 'Weiter',
  },
  credits: {
    title: 'Bildnachweise',
    close: 'Bildnachweise schliessen',
  },
  closeup: {
    light: 'Licht',
    rotatable: 'drehbarer Planet',
    rotateKeys: ' Mit Pfeil links und rechts drehen.',
    drag: 'Ziehen zum Drehen',
    moonsOf: (name: string) => `Grosse Monde von ${name}`,
    travel: 'Wie lange bräuchte ich dorthin?',
  },
  birth: {
    ageBefore: 'Hier wärst du ',
    ageAfter: (age: string): string => (age === '1' ? ' Jahr alt.' : ' Jahre alt.'),
    share: (dative: string, age: string) => `Als Bild teilen: Auf ${dative} wäre ich ${age}`,
    change: (year: number | null) => `Jahrgang ${year} ändern`,
    label: 'Dein Geburtsjahr',
    submit: 'Alter berechnen',
    remove: 'Jahrgang löschen',
    error: (max: number) => `Bitte ein Jahr zwischen 1900 und ${max} eingeben.`,
    note: 'Bleibt nur auf diesem Gerät.',
    ask: 'Wie alt wäre ich hier?',
  },
  scale: {
    label: 'Massstab',
    stages: 'Stufen',
    slider: 'Zoom von der Erde bis zum Universum',
  },
  light: 'Licht',
  earth: {
    view: 'Erde ansehen',
    name: 'Erde',
    offscreen: ', ausserhalb des Bildes',
  },
  scene: {
    picture: 'Bild',
    view: (name: string) => `${name} ansehen`,
    ring: '5 Lichtjahre',
    localGroup: 'Lokale Gruppe',
  },
};

export type JourneyTexts = typeof de;

const en: JourneyTexts = {
  factsQuestion: 'How do we know this?',
  planetsIn: 'Planets in the gap',
  planetsBack: 'Take the planets back',
  goHome: 'And now back. Home.',
  zoomHint: 'Scroll, drag upwards or press ↑ to zoom out',
  homeTitle: 'Back at the Earth',
  end: {
    label: 'What next?',
    again: 'Travel again',
    jump: 'Jump to a stage',
    share: 'Share a picture',
    next: 'Continue',
  },
  credits: {
    title: 'Picture credits',
    close: 'Close picture credits',
  },
  closeup: {
    light: 'Light',
    rotatable: 'rotatable planet',
    rotateKeys: ' Turn it with the left and right arrow keys.',
    drag: 'Drag to turn',
    moonsOf: (name: string) => `Large moons of ${name}`,
    travel: 'How long would it take me to get there?',
  },
  birth: {
    ageBefore: 'Here you would be ',
    ageAfter: (age: string) => (age === '1' ? ' year old.' : ' years old.'),
    share: (dative: string, age: string) => `Share as a picture: On ${dative} I would be ${age}`,
    change: (year: number | null) => `Change birth year ${year}`,
    label: 'Your year of birth',
    submit: 'Work out my age',
    remove: 'Delete birth year',
    error: (max: number) => `Please enter a year between 1900 and ${max}.`,
    note: 'Stays on this device only.',
    ask: 'How old would I be here?',
  },
  scale: {
    label: 'Scale',
    stages: 'Stages',
    slider: 'Zoom from the Earth to the universe',
  },
  light: 'Light',
  earth: {
    view: 'View the Earth',
    name: 'Earth',
    offscreen: ', outside the picture',
  },
  scene: {
    picture: 'picture',
    view: (name: string) => `View ${name}`,
    ring: '5 light-years',
    localGroup: 'Local Group',
  },
};

/** The texts of the journey outwards. */
export const JOURNEY_TEXT: Readonly<Record<Lang, JourneyTexts>> = { de, en };
