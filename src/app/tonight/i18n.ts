import { Lang } from '../core/language';
import type { DarknessLevel } from '../core/models';

const NUMBERS_DE = ['null', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
const NUMBERS_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Words of the sky that the engine puts into sentences. */
const wordsDe = {
  /** name, towards ("nach Westen"), at ("im Westen") per compass direction N, NO, O, SO, S, SW, W, NW. */
  compass: [
    ['Norden', 'nach Norden', 'im Norden'],
    ['Nordosten', 'nach Nordosten', 'im Nordosten'],
    ['Osten', 'nach Osten', 'im Osten'],
    ['Südosten', 'nach Südosten', 'im Südosten'],
    ['Süden', 'nach Süden', 'im Süden'],
    ['Südwesten', 'nach Südwesten', 'im Südwesten'],
    ['Westen', 'nach Westen', 'im Westen'],
    ['Nordwesten', 'nach Nordwesten', 'im Nordwesten'],
  ] as readonly (readonly [string, string, string])[],
  horizon: 'knapp über dem Horizont',
  /** 1 → „eine Faust“, 1,5 → „gut eine Faust“, 0,5 → „eine halbe Faust“. */
  fistWords: (count: number): string => {
    if (count === 0.5) {
      return 'eine halbe Faust';
    }
    const whole = Math.floor(count);
    const unit = whole === 1 ? 'Faust' : 'Fäuste';
    const word = NUMBERS_DE[Math.min(whole, 9)];
    return count > whole ? `gut ${word} ${unit}` : `${word} ${unit}`;
  },
  high: (fists: string) => `${fists} hoch`,
  /** „Vier Fäuste“ */
  wholeFists: (n: number) => `${capital(NUMBERS_DE[n])} ${n === 1 ? 'Faust' : 'Fäuste'}`,
  overhead: 'Fast genau über dir',
  position: (direction: string, fists: string) => `${direction} · ${fists} hoch`,
  sameHeight: 'auf gleicher Höhe',
  vertical: (fists: string, up: boolean) => `${fists} ${up ? 'höher' : 'tiefer'}`,
  rightNextToIt: 'gleich daneben',
  straight: (vertical: string, up: boolean) => `${vertical}, fast genau ${up ? 'darüber' : 'darunter'}`,
  sideways: (vertical: string, little: boolean, left: boolean) => `${vertical}, ${little ? 'etwas ' : ''}nach ${left ? 'links' : 'rechts'}`,
  /** "23 Uhr" or "23:05 Uhr" */
  spoken: (hour: number, minute: number) => (minute === 0 ? `${hour} Uhr` : `${hour}:${String(minute).padStart(2, '0')} Uhr`),
  weekdays: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
  dayAndMonth: (day: number, month: number) =>
    `${day}. ${['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'][month - 1]}`,
  moments: { abends: 'Abends', mitternacht: 'Mitternacht', morgens: 'Morgens' },
  momentClock: (hour: number) => `${hour} Uhr`,
};

export type SkyWords = typeof wordsDe;

const wordsEn: SkyWords = {
  compass: [
    ['North', 'north', 'in the north'],
    ['North-east', 'north-east', 'in the north-east'],
    ['East', 'east', 'in the east'],
    ['South-east', 'south-east', 'in the south-east'],
    ['South', 'south', 'in the south'],
    ['South-west', 'south-west', 'in the south-west'],
    ['West', 'west', 'in the west'],
    ['North-west', 'north-west', 'in the north-west'],
  ],
  horizon: 'just above the horizon',
  fistWords: (count: number) => {
    if (count === 0.5) {
      return 'half a fist';
    }
    const whole = Math.floor(count);
    const unit = whole === 1 ? 'fist' : 'fists';
    const word = NUMBERS_EN[Math.min(whole, 9)];
    return count > whole ? `just over ${word} ${unit}` : `${word} ${unit}`;
  },
  high: (fists: string) => `${fists} high`,
  wholeFists: (n: number) => `${capital(NUMBERS_EN[n])} ${n === 1 ? 'fist' : 'fists'}`,
  overhead: 'Almost straight above you',
  position: (direction: string, fists: string) => `${direction} · ${fists} high`,
  sameHeight: 'at the same height',
  vertical: (fists: string, up: boolean) => `${fists} ${up ? 'higher' : 'lower'}`,
  rightNextToIt: 'right next to it',
  straight: (vertical: string, up: boolean) => `${vertical}, almost straight ${up ? 'above' : 'below'}`,
  sideways: (vertical: string, little: boolean, left: boolean) => `${vertical}, ${little ? 'a little ' : ''}to the ${left ? 'left' : 'right'}`,
  spoken: (hour: number, minute: number) => `${hour}:${String(minute).padStart(2, '0')}`,
  weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayAndMonth: (day: number, month: number) =>
    `${day} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][month - 1]}`,
  moments: { abends: 'Evening', mitternacht: 'Midnight', morgens: 'Morning' },
  momentClock: (hour: number) => `${hour}:00`,
};

export const SKY_WORDS: Readonly<Record<Lang, SkyWords>> = { de: wordsDe, en: wordsEn };

/** Sentences of the summary, the conditions, the reasons and the card on the home screen. */
const sentencesDe = {
  darknessNames: {
    1: 'Mitten in der Stadt',
    2: 'Stadtrand, Vorort',
    3: 'Land, nahe einer Stadt',
    4: 'Auf dem Land',
    5: 'Sehr dunkel: Sternenpark, Gebirge, Insel',
  } as Record<DarknessLevel, string>,
  darknessSentences: {
    1: 'Einige helle Sterne. Planeten und Mond gut.',
    2: 'Die Sternbilder. Vom Band höchstens eine Ahnung.',
    3: 'Das Band als blasser Schleier, hoch oben.',
    4: 'Das Band deutlich, von Horizont zu Horizont.',
    5: 'Das Band mit Struktur und dunklen Staubbändern.',
  } as Record<DarknessLevel, string>,
  phase: { new: 'Neumond', full: 'Vollmond', nearlyFull: 'fast voll', half: 'Halbmond', crescent: 'Sichel' },
  darkFrom: (time: string) => `Dunkel ab ${time} Uhr`,
  notQuiteDark: 'Nicht ganz dunkel',
  tonight: 'heute Nacht',
  moonNotUp: 'heute Nacht nicht am Himmel',
  moonFrom: (time: string) => `ab ${time} Uhr am Himmel`,
  moonUntil: (time: string) => `bis ${time} Uhr am Himmel`,
  moonAllNight: 'die ganze Nacht am Himmel',
  moonValue: (percent: number) => `Mond ${percent} %`,
  nothing: 'Zu dieser Zeit ist von hier kaum etwas zu sehen.',
  count: (clock: string, n: number) => `Um ${clock} siehst du ${n === 1 ? 'ein Ding' : `${n} Dinge`} mit blossem Auge.`,
  notDark: 'Ganz dunkel wird es hier heute nicht, Mond, Planeten und die hellsten Sterne siehst du trotzdem.',
  moonDisturbs: 'Der helle Mond schluckt heute alles Blasse, Planeten und helle Sterne strahlen trotzdem.',
  milkyWayNight: 'Heute ist eine Nacht für die Milchstrasse.',
  tooBright: 'Für die Milchstrasse ist dein Ort zu hell.',
  tomorrow: 'morgen',
  onWeekday: (day: string) => `am ${day}`,
  onDate: (date: string) => `am ${date}`,
  afterMidnight: 'Dann geht der Mond erst nach Mitternacht auf.',
  risesAt: (time: string) => `Dann geht der Mond erst um ${time} auf.`,
  setAt: (time: string) => `Dann ist der Mond um ${time} untergegangen.`,
  noMoon: 'Dann stört der Mond nicht.',
  driveOut: ' Fahr dafür aus der Stadt raus: Ab Dunkelheit 3 siehst du das Band.',
  noGoodNight: 'In den nächsten 30 Nächten gibt es hier keine gute Nacht für die Milchstrasse.',
  nextDate: (weekday: string, date: string, from: string, to: string) => `${weekday}, ${date}, ${from} bis ${to} Uhr.`,
  moonLine: {
    new: 'Der Mond ist neu. Er stört heute nicht.',
    notUp: 'Der Mond steht in der Nacht nicht am Himmel. Er stört heute nicht.',
    full: 'Vollmond. Er überstrahlt die Milchstrasse die ganze Nacht.',
    allNight: 'Der Mond steht die ganze Nacht am Himmel und überstrahlt das Band.',
    thinAllNight: 'Eine schmale Sichel steht die ganze Nacht am Himmel. Sie stört kaum.',
    thinSets: (t: string) => `Eine schmale Sichel geht um ${t} unter.`,
    setsDark: (t: string) => `Der Mond geht um ${t} unter. Danach ist es dunkel.`,
    sets: (t: string) => `Der Mond geht um ${t} unter. Danach stört er nicht mehr.`,
    thinRises: (t: string) => `Eine schmale Sichel geht um ${t} auf. Sie stört kaum.`,
    risesDark: (t: string) => `Der Mond geht um ${t} auf. Bis dahin ist es dunkel.`,
    rises: (t: string) => `Der Mond geht um ${t} auf. Bis dahin stört er nicht.`,
  },
  card: {
    things: (n: number) => (n === 1 ? 'Ein Ding' : `${n} Dinge`),
    example: (name: string, direction: string | null) => `, zum Beispiel ${name}${direction ? ` ${direction}` : ''}`,
    headline: (things: string, example: string) => `${things} mit blossem Auge${example}.`,
    nothing: 'Heute ist von hier kaum etwas zu sehen.',
    darkFrom: (time: string) => `Dunkel ab ${time}`,
    notDark: 'Heute wird es nicht ganz dunkel',
    milkyWayAgain: (when: string) => `Die Milchstrasse: wieder ${when}.`,
    milkyWayNot: 'Die Milchstrasse: in den nächsten 30 Nächten nicht.',
    theMilkyWay: 'die Milchstrasse',
  },
  span: {
    not: 'heute Nacht nicht',
    allNight: 'die ganze Nacht',
    until: (t: string) => `bis ${t}`,
    from: (t: string) => `ab etwa ${t}`,
    between: (a: string, b: string) => `von ${a} bis ${b}`,
  },
  ease: { sofort: 'Sofort', leicht: 'Leicht', uebung: 'Etwas Übung' },
  pair: {
    turn: (towards: string) => `Dreh dich ${towards}.`,
    first: (fists: string, hint: string, name: string) => `${fists} hoch: ${hint}. Das ist ${name}.`,
    second: (apart: string, hint: string, name: string) => `${apart} daneben ${hint}: ${name}.`,
    name: (a: string, b: string) => `${a} und ${b}`,
    kind: 'zwei Planeten nebeneinander',
  },
  hidden: {
    place: 'Dein Ort ist zu hell.',
    placeDetail: (level: number) => `Dafür braucht es Dunkelheit ${level} von 5.`,
    moon: (fraction: number) => `Der ${fraction > 0.97 ? 'volle' : fraction > 0.6 ? 'fast volle' : 'helle'} Mond überstrahlt sie.`,
    twilight: 'Noch zu hell.',
    twilightDetail: 'Erst wenn die Dämmerung vorbei ist.',
    notRisen: 'Noch nicht aufgegangen.',
    risesAt: (time: string, at: string) => `Kommt um ${time} ${at} hoch.`,
    set: 'Schon untergegangen.',
    setAt: (time: string) => `Unter dem Horizont seit ${time}.`,
    low: 'Zu tief am Horizont.',
    highEnoughAt: (time: string) => `Ab ${time} steht es hoch genug.`,
    hidden: 'Bäume und Dunst verdecken es.',
  },
};

export type TonightSentences = typeof sentencesDe;

const sentencesEn: TonightSentences = {
  darknessNames: {
    1: 'In the middle of a city',
    2: 'Edge of town, suburb',
    3: 'Countryside near a town',
    4: 'In the countryside',
    5: 'Very dark: dark-sky park, mountains, island',
  },
  darknessSentences: {
    1: 'A few bright stars. Planets and the Moon well.',
    2: 'The constellations. At most a hint of the band.',
    3: 'The band as a pale veil, high up.',
    4: 'The band clearly, from horizon to horizon.',
    5: 'The band with structure and dark lanes of dust.',
  },
  phase: { new: 'new moon', full: 'full moon', nearlyFull: 'nearly full', half: 'half moon', crescent: 'crescent' },
  darkFrom: (time: string) => `Dark from ${time}`,
  notQuiteDark: 'Not quite dark',
  tonight: 'tonight',
  moonNotUp: 'not in the sky tonight',
  moonFrom: (time: string) => `in the sky from ${time}`,
  moonUntil: (time: string) => `in the sky until ${time}`,
  moonAllNight: 'in the sky all night',
  moonValue: (percent: number) => `Moon ${percent} %`,
  nothing: 'At this time there is hardly anything to see from here.',
  count: (clock: string, n: number) => `At ${clock} you can see ${n === 1 ? 'one thing' : `${n} things`} with the naked eye.`,
  notDark: 'It does not get completely dark here tonight, but you can still see the Moon, the planets and the brightest stars.',
  moonDisturbs: 'Tonight the bright Moon swallows everything faint, but planets and bright stars still shine.',
  milkyWayNight: 'Tonight is a night for the Milky Way.',
  tooBright: 'Your place is too bright for the Milky Way.',
  tomorrow: 'tomorrow',
  onWeekday: (day: string) => `on ${day}`,
  onDate: (date: string) => `on ${date}`,
  afterMidnight: 'Then the Moon only rises after midnight.',
  risesAt: (time: string) => `Then the Moon only rises at ${time}.`,
  setAt: (time: string) => `Then the Moon has set by ${time}.`,
  noMoon: 'Then the Moon does not get in the way.',
  driveOut: ' Drive out of town for it: from darkness 3 on you can see the band.',
  noGoodNight: 'In the next 30 nights there is no good night for the Milky Way here.',
  nextDate: (weekday: string, date: string, from: string, to: string) => `${weekday}, ${date}, ${from} to ${to}.`,
  moonLine: {
    new: 'The Moon is new. It does not get in the way tonight.',
    notUp: 'The Moon is not in the sky during the night. It does not get in the way tonight.',
    full: 'Full moon. It outshines the Milky Way all night.',
    allNight: 'The Moon is in the sky all night and outshines the band.',
    thinAllNight: 'A thin crescent is in the sky all night. It hardly gets in the way.',
    thinSets: (t: string) => `A thin crescent sets at ${t}.`,
    setsDark: (t: string) => `The Moon sets at ${t}. After that it is dark.`,
    sets: (t: string) => `The Moon sets at ${t}. After that it no longer gets in the way.`,
    thinRises: (t: string) => `A thin crescent rises at ${t}. It hardly gets in the way.`,
    risesDark: (t: string) => `The Moon rises at ${t}. Until then it is dark.`,
    rises: (t: string) => `The Moon rises at ${t}. Until then it does not get in the way.`,
  },
  card: {
    things: (n: number) => (n === 1 ? 'One thing' : `${n} things`),
    example: (name: string, direction: string | null) => `, for example ${name}${direction ? ` ${direction}` : ''}`,
    headline: (things: string, example: string) => `${things} with the naked eye${example}.`,
    nothing: 'Tonight there is hardly anything to see from here.',
    darkFrom: (time: string) => `Dark from ${time}`,
    notDark: 'It does not get completely dark tonight',
    milkyWayAgain: (when: string) => `The Milky Way: again ${when}.`,
    milkyWayNot: 'The Milky Way: not in the next 30 nights.',
    theMilkyWay: 'the Milky Way',
  },
  span: {
    not: 'not tonight',
    allNight: 'all night',
    until: (t: string) => `until ${t}`,
    from: (t: string) => `from about ${t}`,
    between: (a: string, b: string) => `from ${a} to ${b}`,
  },
  ease: { sofort: 'At once', leicht: 'Easy', uebung: 'Takes practice' },
  pair: {
    turn: (towards: string) => `Turn ${towards}.`,
    first: (fists: string, hint: string, name: string) => `${fists} high: ${hint}. That is ${name}.`,
    second: (apart: string, hint: string, name: string) => `${apart} away, ${hint}: ${name}.`,
    name: (a: string, b: string) => `${a} and ${b}`,
    kind: 'two planets side by side',
  },
  hidden: {
    place: 'Your place is too bright.',
    placeDetail: (level: number) => `It needs darkness ${level} of 5.`,
    moon: (fraction: number) => `The ${fraction > 0.97 ? 'full' : fraction > 0.6 ? 'nearly full' : 'bright'} Moon outshines it.`,
    twilight: 'Still too bright.',
    twilightDetail: 'Only once twilight is over.',
    notRisen: 'Not risen yet.',
    risesAt: (time: string, at: string) => `Comes up at ${time} ${at}.`,
    set: 'Already set.',
    setAt: (time: string) => `Below the horizon since ${time}.`,
    low: 'Too low above the horizon.',
    highEnoughAt: (time: string) => `From ${time} it is high enough.`,
    hidden: 'Trees and haze hide it.',
  },
};

export const TONIGHT_SENTENCES: Readonly<Record<Lang, TonightSentences>> = { de: sentencesDe, en: sentencesEn };

/** The texts of the page and its parts. */
const uiDe = {
  title: 'Heute Nacht',
  closingTop: '„Und all das kannst du sehen. Heute Nacht, über dir.“',
  skippedLine: '„Such dir heute Nacht einen dunklen Platz, weg von Strassenlaternen, und schau nach oben.“',
  question: 'Wo stehst du heute Nacht?',
  skyLabel: 'Was du heute Nacht siehst',
  when: 'Wann schaust du?',
  visible: 'Mit dem Auge zu sehen',
  hidden: 'Heute nicht zu sehen',
  nextNight: 'Nächste gute Nacht für die Milchstrasse:',
  tips: 'Bevor du rausgehst',
  tipEyes: 'Gib deinen Augen 20 Minuten.',
  tipEyesMore: 'Jeder Blick aufs helle Handy setzt die Zeit zurück.',
  tipNight: 'Nachtmodus:',
  tipNightBefore: 'In den',
  tipNightLink: 'Einstellungen',
  tipNightAfter: 'färbst du die Anwendung rot, damit sie draussen nicht blendet.',
  tipFist: 'Eine Faust',
  tipFistMore: 'am ausgestreckten Arm sind etwa 10°. Vom Horizont bis über deinen Kopf sind es neun Fäuste.',
  tipMoon: 'Stell dich so, dass der Mond hinter dir steht',
  tipMoonMore: 'oder hinter einem Haus. Dann siehst du mehr.',
  closingEnd: '„Die Reise endet hier. Die Milchstrasse nicht.“',
  conditions: 'Bedingungen heute Nacht',
  darkness: { question: 'Wie dunkel ist es dort?', choose: 'Stufe wählen' },
  card: {
    eyePhoto: 'Mit dem blossen Auge',
    picture: 'Bild:',
    eye: 'Mit dem Auge:',
    find: 'So findest du es',
    noGuide: 'Eine Anleitung für diesen Ort gibt es noch nicht. Die Schritte sind bisher für Orte zwischen 45 und 56 Grad Nord geschrieben.',
  },
  photoAlt: (name: string, marked: string, help: string) => `Foto ohne Teleskop: ${name} am Nachthimmel. Markiert: ${marked}.${help ? ` Zur Orientierung: ${help}.` : ''}`,
  picker: {
    label: 'Stadt oder Ort suchen',
    placeholder: 'z. B. Hamburg, Rhön',
    clear: 'Eingabe löschen',
    suggestions: 'Vorschläge',
    places: 'Orte',
    loading: 'Orte werden geladen …',
    none: 'Kein Ort gefunden. Versuch es mit dem nächsten grösseren Ort.',
    status: (n: number): string => (n === 0 ? 'Kein Ort gefunden.' : n === 1 ? 'Ein Vorschlag' : `${n} Vorschläge`),
    privacy: 'Der Ort bleibt nur auf diesem Gerät, auf ein paar Kilometer gerundet.',
    deviceNote: 'Gerundeter Standort, bleibt nur auf diesem Gerät.',
    locating: 'Standort wird gesucht …',
    locate: 'Meinen Standort verwenden',
    refused: 'Dein Standort ist gerade nicht verfügbar. Such deinen Ort einfach oben.',
    skip: 'Überspringen',
  },
};

export type TonightUi = typeof uiDe;

const uiEn: TonightUi = {
  title: 'Tonight',
  closingTop: '“And you can see all of this. Tonight, above you.”',
  skippedLine: '“Find yourself a dark spot tonight, away from street lights, and look up.”',
  question: 'Where are you tonight?',
  skyLabel: 'What you can see tonight',
  when: 'When are you looking?',
  visible: 'Visible to the eye',
  hidden: 'Not visible tonight',
  nextNight: 'Next good night for the Milky Way:',
  tips: 'Before you go out',
  tipEyes: 'Give your eyes 20 minutes.',
  tipEyesMore: 'Every glance at a bright phone resets the clock.',
  tipNight: 'Night mode:',
  tipNightBefore: 'In the',
  tipNightLink: 'settings',
  tipNightAfter: 'you can turn the app red so that it does not dazzle you outdoors.',
  tipFist: 'One fist',
  tipFistMore: 'at arm’s length is about 10°. From the horizon to above your head it is nine fists.',
  tipMoon: 'Stand so that the Moon is behind you',
  tipMoonMore: 'or behind a house. Then you see more.',
  closingEnd: '“The journey ends here. The Milky Way does not.”',
  conditions: 'Conditions tonight',
  darkness: { question: 'How dark is it there?', choose: 'Choose a level' },
  card: {
    eyePhoto: 'With the naked eye',
    picture: 'Picture:',
    eye: 'To the eye:',
    find: 'How to find it',
    noGuide: 'There is no guide for this place yet. So far the steps are written for places between 45 and 56 degrees north.',
  },
  photoAlt: (name: string, marked: string, help: string) => `Photo without a telescope: ${name} in the night sky. Marked: ${marked}.${help ? ` For orientation: ${help}.` : ''}`,
  picker: {
    label: 'Search for a town or place',
    placeholder: 'e.g. London, Galloway',
    clear: 'Clear',
    suggestions: 'Suggestions',
    places: 'Places',
    loading: 'Loading places …',
    none: 'No place found. Try the nearest larger town.',
    status: (n: number) => (n === 0 ? 'No place found.' : n === 1 ? 'One suggestion' : `${n} suggestions`),
    privacy: 'The place stays only on this device, rounded to a few kilometres.',
    deviceNote: 'Rounded location, stays only on this device.',
    locating: 'Finding your location …',
    locate: 'Use my location',
    refused: 'Your location is not available right now. Just search for your place above.',
    skip: 'Skip',
  },
};

export const TONIGHT_UI: Readonly<Record<Lang, TonightUi>> = { de: uiDe, en: uiEn };
