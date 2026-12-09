import type { CardKind } from './share-card';
import type { Lang } from './language';

const de = {
  kronkorken: 'Wäre die Milchstrasse so gross wie Europa, wäre unser Sonnensystem ein Kronkorken.',
  muenze: 'Wäre die Milchstrasse eine Münze, läge Andromeda einen halben Meter entfernt.',
  age: (dative: string, age: string) => `Auf ${dative} wäre ich ${age}.`,
  ageFallback: 'dem Mars',
  journey: (destination: string, percent: string, min: string, duration: string) => `Nach ${destination} mit ${percent} % der Lichtgeschwindigkeit: ${min}${duration}.`,
  oneGeneration: 'An Bord vergeht dabei eine Generation.',
  generations: (min: string, count: string) => `An Bord vergehen dabei ${min}${count} Generationen.`,
  atLeast: 'mindestens ',
  journeyTitle: 'Reisen mit Lichtgeschwindigkeit',
  birthStar: (name: string) => `Mein Geburtsstern: ${name}.`,
  birthStarTitle: 'Mein Geburtsstern',
  birthStarFile: 'geburtsstern',
  telescopePictureTitle: 'Teleskopbild',
  defaultFile: 'milchstrasse.png',
  /** Label of the credit line under a card's picture. */
  pictureCredit: 'Bild',
  kinds: {
    kronkorken: 'Kronkorken',
    muenze: 'Münze',
    alter: 'Mein Alter',
    reise: 'Reise',
    geburtsstern: 'Mein Geburtsstern',
    teleskopbild: 'Teleskopbild',
  } as Record<CardKind, string>,
  dialog: {
    title: 'Bild teilen',
    choose: 'Karte wählen',
    note: 'Das Bild entsteht auf deinem Gerät. Nichts wird hochgeladen.',
    share: 'Teilen',
    download: 'Herunterladen',
    shared: 'Geteilt.',
    downloaded: 'Das Bild wurde gespeichert.',
    failed: 'Teilen hat nicht geklappt. Du kannst das Bild herunterladen.',
    altWith: (name: string) => `Bildkarte mit einem Bild von ${name}: `,
    alt: 'Bildkarte: ',
  },
};

export type ShareTexts = typeof de;

const en: ShareTexts = {
  kronkorken: 'If the Milky Way were as large as Europe, our solar system would be a bottle cap.',
  muenze: 'If the Milky Way were a coin, Andromeda would be half a metre away.',
  age: (dative: string, age: string) => `On ${dative} I would be ${age}.`,
  ageFallback: 'Mars',
  journey: (destination: string, percent: string, min: string, duration: string) => `To ${destination} at ${percent} % of the speed of light: ${min}${duration}.`,
  oneGeneration: 'One generation passes on board.',
  generations: (min: string, count: string) => `${min ? 'At least ' : ''}${count} generations pass on board.`,
  atLeast: 'at least ',
  journeyTitle: 'Travelling at the speed of light',
  birthStar: (name: string) => `My birth star: ${name}.`,
  birthStarTitle: 'My birth star',
  birthStarFile: 'birth-star',
  telescopePictureTitle: 'Telescope picture',
  defaultFile: 'milky-way.png',
  pictureCredit: 'Picture',
  kinds: {
    kronkorken: 'Bottle cap',
    muenze: 'Coin',
    alter: 'My age',
    reise: 'Journey',
    geburtsstern: 'My birth star',
    teleskopbild: 'Telescope picture',
  },
  dialog: {
    title: 'Share a picture',
    choose: 'Choose a card',
    note: 'The picture is made on your device. Nothing is uploaded.',
    share: 'Share',
    download: 'Download',
    shared: 'Shared.',
    downloaded: 'The picture has been saved.',
    failed: 'Sharing did not work. You can download the picture.',
    altWith: (name: string) => `Picture card with a picture of ${name}: `,
    alt: 'Picture card: ',
  },
};

/** The texts of the picture cards and their dialog. */
export const SHARE_TEXT: Readonly<Record<Lang, ShareTexts>> = { de, en };
