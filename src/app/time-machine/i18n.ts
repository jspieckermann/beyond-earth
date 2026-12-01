import { FactSheetContent } from '../core/fact-sheet';
import { Lang } from '../core/language';

const yearsDe = (n: number): string => (n === 1 ? 'ein Jahr' : `${n} Jahre`);
const yearsEn = (n: number): string => (n === 1 ? 'one year' : `${n} years`);

const de = {
  lead: '„Wenn du einen Stern siehst, siehst du ihn nicht so, wie er jetzt ist. Du siehst ihn so, wie er früher war.“',
  aha1:
    'Licht ist schnell, aber es braucht Zeit für seinen Weg. Vom Mond bis zu dir ist es gut eine Sekunde unterwegs, von den Sternen Jahre, Jahrhunderte oder noch viel länger. Das Licht, das jetzt in deinem Auge ankommt, ist also schon vor langer Zeit losgeflogen.',
  aha2:
    'Es ist wie bei einem Brief, der lange unterwegs war: Er erzählt, wie es beim Absender war, als er ihn abgeschickt hat. Jeder Blick zu den Sternen ist ein Blick in die Vergangenheit.',
  ahaCompact:
    'Licht braucht Zeit für seinen Weg: vom Mond gut eine Sekunde, von den Sternen Jahre bis Jahrtausende. Wie ein Brief, der lange unterwegs war, erzählt es, wie es dort war, als es losflog. Jeder Blick zu den Sternen ist ein Blick in die Vergangenheit.',
  parts: { geburtsstern: 'Dein Geburtsstern', leiste: 'Die Lichtleiste' },
  ladderIntro: 'Je weiter du scrollst, desto älter ist das Licht.',
  closingExplore: '„Weiter zurück kann niemand sehen.“',
  closingMain: '„Und manches Licht kommt nie bei uns an. Der Staub schluckt es.“',
  next: 'Weiter',
  birth: {
    kicker: 'Dein Geburtsstern',
    distance: (ly: string, constellation: string) => `${ly} Lichtjahre entfernt · im Sternbild ${constellation}`,
    moves: 'Dein Geburtsstern wandert mit dir. Mit jedem Geburtstag liegt er ein Lichtjahr weiter draussen.',
    nextYear: (name: string) => `Nächstes Jahr: ${name}.`,
    example: 'Zum Beispiel',
    exampleText: 'Das Licht, das heute von Arktur ankommt, ist um 1990 losgeflogen, kurz nachdem die Mauer gefallen war.',
    invite: '„Irgendwo am Himmel gibt es einen Stern, dessen Licht genau so alt ist wie du.“',
    label: 'Dein Geburtsjahr',
    forget: 'Vergessen',
    find: 'Stern finden',
    skip: 'Überspringen',
    error: (max: number) => `Bitte ein Jahr zwischen 1900 und ${max}.`,
    note: 'Dein Geburtsjahr bleibt auf diesem Gerät.',
    share: 'Bild teilen',
  },
  sentences: {
    same: (star: string) => `„Im Jahr deiner Geburt ist ein Lichtstrahl von ${star} aufgebrochen. Heute ist er angekommen.“`,
    younger: (star: string, years: number) => `„Das Licht, das heute von ${star} ankommt, ist losgeflogen, als du ${yearsDe(years)} alt warst.“`,
    older: (star: string, years: number) =>
      `„Das Licht, das heute von ${star} ankommt, ist ${yearsDe(years)} vor deiner Geburt losgeflogen. Es war schon zu dir unterwegs, bevor es dich gab.“`,
    coming: (star: string, arrives: number) =>
      `„Dein Licht ist noch unterwegs. Im Jahr ${arrives} kommt das Licht von ${star} an, das bei deiner Geburt losgeflogen ist.“`,
  },
  card: {
    same: 'Das Licht, das heute von ihm ankommt, ist im Jahr meiner Geburt losgeflogen.',
    younger: 'Das Licht, das heute von ihm ankommt, ist nach meiner Geburt losgeflogen.',
    older: 'Das Licht, das heute von ihm ankommt, war schon zu mir unterwegs, als ich geboren wurde.',
    coming: 'Sein Licht aus meinem Geburtsjahr ist noch zu mir unterwegs.',
    credit: 'Sternpositionen: Yale Bright Star Catalogue',
    picture: (star: string, constellation: string) => `${star} im Sternbild ${constellation}`,
  },
  ladder: {
    life: (year: number) => `Dein Leben beginnt · ${year}`,
    tag: 'dein Geburtsstern',
    then: 'Als dieses Licht losflog:',
    reverse: 'Und andersherum?',
    reversalYear: (name: string, year: number) =>
      `„Und andersherum: Wer heute auf ${name} stünde und mit einem riesigen Fernrohr zur Erde schaute, sähe die Erde von ${year}.“`,
    birthSentence: (constellation: string) => `„Dein Stern im Sternbild ${constellation}.“`,
    birthThen: (year: number) => `um ${year}.`,
    birthAlt: (name: string, constellation: string) => `${name}, ein heller Punkt im Sternbild ${constellation}.`,
    years: (shown: string) => `${shown} Jahre`,
  },
  pictureCredit: 'Bild',
  figure: (constellation: string, star: string) => `Das Sternbild ${constellation}. ${star} leuchtet hervorgehoben.`,
  facts: {
    kicker: 'Licht als Zeitmaschine',
    facts: [
      'Ein Lichtjahr ist die Strecke, die Licht in einem Jahr zurücklegt, rund 9,46 Billionen Kilometer. Ein Stern in 37 Lichtjahren schickt uns also Licht, das 37 Jahre alt ist.',
      'Die Entfernungen der nahen Sterne misst man über die Parallaxe: Wie ein Daumen vor dem Gesicht, der springt, wenn man abwechselnd ein Auge schliesst, verschieben sich nahe Sterne im Lauf eines Jahres ein winziges Stück vor den fernen. Der Satellit Gaia hat das für fast zwei Milliarden Sterne gemessen.',
      'Bei den Sternen der Liste liegen die Messungen meist auf ein Lichtjahr genau oder besser. Deshalb sagt die Anwendung „ungefähr“ und rechnet nur mit dem Geburtsjahr, nicht mit dem Geburtstag.',
      'Licht ist das Schnellste, was es gibt. Schneller kann keine Nachricht von einem Stern zu uns kommen.',
      'Dein Geburtsjahr bleibt auf diesem Gerät. Es ist dasselbe wie für dein Alter auf anderen Planeten in „Die Reise nach draussen“; „Vergessen“ löscht es für beide.',
      'Bei manchen Sternen ist die Entfernung unsicher, besonders bei Deneb (zwischen ca. 1.500 und 2.600 Lichtjahren) und beim Polarstern (zwischen ca. 320 und 450). Die Leiste zeigt den gebräuchlichsten Wert.',
      '„Der Stern ist vielleicht längst erloschen“: Bei den Sternen, die man mit blossem Auge sieht, ist das so gut wie nie der Fall. Sie leben Millionen bis Milliarden Jahre, ihr Licht ist höchstens ein paar tausend Jahre alt.',
      'Die Zeiten auf der Erde sind gerundete Lehrbuchwerte. „Als dieses Licht losflog“ heisst: ungefähr zu dieser Zeit.',
      'Das Zentrum der Milchstrasse liegt hinter dichtem Staub. Sein sichtbares Licht kommt gar nicht bei uns an, nur Infrarot, Radiowellen und Röntgenstrahlen.',
      'Bei den fernsten Orten steht die Zeit, die das Licht unterwegs war. Heute sind diese Orte viel weiter weg, weil sich das Universum unterwegs ausgedehnt hat.',
      'Voyager 1 ist kein Stern. Die Station zeigt, wie langsam alles ist, was wir selbst gebaut haben.',
    ],
    sources: [
      { kind: 'Sternpositionen', source: 'Yale Bright Star Catalogue' },
      { kind: 'Aufnahmen', source: 'wie in „Die Reise nach draussen“, Nachweis unter jedem Bild' },
    ],
  } as FactSheetContent,
};

export type TimeMachineTexts = typeof de;

const en: TimeMachineTexts = {
  lead: '“When you see a star, you do not see it as it is now. You see it as it once was.”',
  aha1:
    'Light is fast, but its journey takes time. From the Moon to you it travels for just over a second, from the stars for years, centuries or much longer still. So the light arriving in your eye right now set off a long time ago.',
  aha2:
    'It is like a letter that was a long time on its way: it tells you how things were with the sender when it was sent. Every look at the stars is a look into the past.',
  ahaCompact:
    'Light’s journey takes time: just over a second from the Moon, years to millennia from the stars. Like a letter that was a long time on its way, it tells you how things were there when it set off. Every look at the stars is a look into the past.',
  parts: { geburtsstern: 'Your birth star', leiste: 'The ladder of light' },
  ladderIntro: 'The further you scroll, the older the light.',
  closingExplore: '“No one can see further back.”',
  closingMain: '“And some light never reaches us. The dust swallows it.”',
  next: 'Continue',
  birth: {
    kicker: 'Your birth star',
    distance: (ly: string, constellation: string) => `${ly} light-years away · in the constellation ${constellation}`,
    moves: 'Your birth star moves with you. With every birthday it lies one light-year further out.',
    nextYear: (name: string) => `Next year: ${name}.`,
    example: 'For example',
    exampleText: 'The light arriving from Arcturus today set off around 1990, shortly after the Berlin Wall fell.',
    invite: '“Somewhere in the sky there is a star whose light is exactly as old as you.”',
    label: 'Your year of birth',
    forget: 'Forget',
    find: 'Find my star',
    skip: 'Skip',
    error: (max: number) => `Please enter a year between 1900 and ${max}.`,
    note: 'Your year of birth stays on this device.',
    share: 'Share a picture',
  },
  sentences: {
    same: (star: string) => `“In the year you were born, a ray of light set off from ${star}. Today it has arrived.”`,
    younger: (star: string, years: number) => `“The light arriving from ${star} today set off when you were ${yearsEn(years)} old.”`,
    older: (star: string, years: number) =>
      `“The light arriving from ${star} today set off ${yearsEn(years)} before you were born. It was already on its way to you before you existed.”`,
    coming: (star: string, arrives: number) =>
      `“Your light is still on its way. In ${arrives}, the light from ${star} that set off when you were born will arrive.”`,
  },
  card: {
    same: 'The light arriving from it today set off in the year I was born.',
    younger: 'The light arriving from it today set off after I was born.',
    older: 'The light arriving from it today was already on its way to me when I was born.',
    coming: 'Its light from the year I was born is still on its way to me.',
    credit: 'Star positions: Yale Bright Star Catalogue',
    picture: (star: string, constellation: string) => `${star} in the constellation ${constellation}`,
  },
  ladder: {
    life: (year: number) => `Your life begins · ${year}`,
    tag: 'your birth star',
    then: 'When this light set off:',
    reverse: 'And the other way round?',
    reversalYear: (name: string, year: number) =>
      `“And the other way round: someone standing on ${name} today and looking at the Earth through a giant telescope would see the Earth of ${year}.”`,
    birthSentence: (constellation: string) => `“Your star in the constellation ${constellation}.”`,
    birthThen: (year: number) => `around ${year}.`,
    birthAlt: (name: string, constellation: string) => `${name}, a bright point in the constellation ${constellation}.`,
    years: (shown: string) => `${shown} years`,
  },
  pictureCredit: 'Picture',
  figure: (constellation: string, star: string) => `The constellation ${constellation}. ${star} is highlighted.`,
  facts: {
    kicker: 'Light as a time machine',
    facts: [
      'A light-year is the distance light travels in one year, about 9.46 trillion kilometres. So a star 37 light-years away sends us light that is 37 years old.',
      'The distances of nearby stars are measured by parallax: like a thumb in front of your face that jumps when you close one eye and then the other, nearby stars shift a tiny bit against the distant ones over the course of a year. The Gaia satellite has measured this for almost two billion stars.',
      'For the stars on the list, the measurements are mostly accurate to one light-year or better. That is why the app says “about” and works only with the year of birth, not the birthday.',
      'Light is the fastest thing there is. No message from a star can reach us any faster.',
      'Your year of birth stays on this device. It is the same one used for your age on other planets in “The journey outwards”; “Forget” deletes it for both.',
      'For some stars the distance is uncertain, especially Deneb (between about 1,500 and 2,600 light-years) and Polaris (between about 320 and 450). The ladder shows the most commonly used value.',
      '“The star may have died long ago”: for the stars you can see with the naked eye, this is almost never the case. They live for millions to billions of years, and their light is at most a few thousand years old.',
      'The times on Earth are rounded textbook values. “When this light set off” means: at about that time.',
      'The centre of the Milky Way lies behind thick dust. Its visible light never reaches us at all, only infrared, radio waves and X-rays.',
      'For the most distant places, the time shown is how long the light was on its way. Today these places are much further away, because the universe expanded along the way.',
      'Voyager 1 is not a star. The station shows how slow everything is that we have built ourselves.',
    ],
    sources: [
      { kind: 'Star positions', source: 'Yale Bright Star Catalogue' },
      { kind: 'Photographs', source: 'as in “The journey outwards”, credited below each picture' },
    ],
  },
};

/** The texts of the time machine. */
export const TIME_MACHINE_TEXT: Readonly<Record<Lang, TimeMachineTexts>> = { de, en };
