import { Lang } from '../core/language';
import { ModuleId } from '../core/models';
import { PictureId } from './data/cards';

const de = {
  descriptions: {
    A: 'Zoom selbst hinaus: von der Erde über das Sonnensystem und die Leere zwischen den Sternen bis zum ganzen Universum. Tippe einen Planeten an und sieh, wie alt du dort wärst.',
    B: 'Such dir ein Ziel und ein Tempo. Dann siehst du, wie lange die Reise dauert und wer ankommt: du, deine Urenkel oder niemand, den du je kennen wirst.',
    C: 'Dreh die Sonne auf ihrer Bahn um das Zentrum zurück, Runde um Runde. Eine kleine Erde zeigt, wie unser Planet zu jeder Zeit aussah, bis zu seiner Entstehung.',
    D: 'Gib dein Geburtsjahr ein und finde den Stern, dessen Licht damals losgeflogen ist. Dann scroll die Lichtleiste hinunter, vom Mond bis zum ältesten Licht des Universums.',
    E: 'Schalte das Band der Milchstrasse zwischen fünf Arten von Licht um, vom sichtbaren Licht bis zu Gammastrahlen. Jede zeigt etwas, das dein Auge nie sehen wird.',
    F: 'Blättere durch die schönsten Bilder von Hubble und Webb, vom Nächsten bis zum Fernsten. Zoom hinein in die Details, und leg an zwei Orten die Bilder beider Teleskope übereinander.',
  } as Readonly<Record<ModuleId, string>>,
  closing: {
    title: 'Und jetzt: raus',
    line: '„Und all das kannst du sehen. Heute Nacht, über dir.“',
    text: 'Heute Nacht zeigt dir, was du von deinem Ort aus mit blossem Auge sehen kannst, und wo es steht.',
    open: 'Heute Nacht öffnen',
    toSky: 'Zum Himmel',
  },
  moduleLabel: (letter: string, n: number, total: number) => `Modul ${letter} · ${n} von ${total}`,
  closingLabel: (n: number, total: number) => `${n} von ${total}`,
  quote: (text: string) => `„${text}“`,
  dive: 'Eintauchen',
  explored: 'Schon vertieft',
  back: 'Zurück',
  next: 'Weiter',
  pictures: 'Bilder',
  previousPicture: 'Vorheriges Bild',
  nextPicture: 'Nächstes Bild',
  pictureOf: (n: number, total: number) => `Bild ${n} von ${total}`,
  cards: 'Karten der Reise',
  card: (n: number, total: number, title: string) => `Karte ${n} von ${total}: ${title}`,
  alt: {
    'a-erde': 'Modul A zu Beginn: die ganze Erde mit Tag- und Nachtseite.',
    'a-sonnensystem': 'Modul A: das Sonnensystem mit allen Planeten und ihren Bahnen.',
    'a-milchstrasse': 'Modul A: die ganze Milchstrasse, die Erde als kleine leuchtende Kugel darin.',
    'b-proxima': 'Modul B: die Reise nach Proxima Centauri mit 1 % der Lichtgeschwindigkeit, mit der Dauer auf der Erde und an Bord und den Generationen.',
    'c-runde': 'Modul C: die Milchstrasse von oben, die Sonne eine Runde zurückgedreht, vor 230 Millionen Jahren, mit der Erde jener Zeit.',
    'd-geburtsstern': 'Modul D: Arktur als Geburtsstern in seinem Sternbild.',
    'd-lichtleiste': 'Modul D: ein Teil der Lichtleiste mit ihren Stationen.',
    'e-sichtbar': 'Modul E: das Band der Milchstrasse im sichtbaren Licht, mit dunklen Staubwolken.',
    'e-nah-ir': 'Modul E: dasselbe Band im nahen Infrarot, der Staub ist fast verschwunden.',
    'f-start': 'Modul F zu Beginn: Hubble und James Webb auf einer Seite, mit ihren Fotos und einer Tabelle, die beide vergleicht.',
    'f-klippen': 'Modul F: Webbs Bild der Kosmischen Klippen im Carinanebel, mit Name, Satz, Teleskop und Entfernung.',
    'heute-nacht': 'Heute Nacht für Hamburg: die Bedingungen der Nacht und was mit blossem Auge zu sehen ist.',
  } as Readonly<Record<PictureId, string>>,
};

export type JourneyTexts = typeof de;

const en: JourneyTexts = {
  descriptions: {
    A: 'Zoom out yourself: from the Earth through the solar system and the emptiness between the stars to the whole universe. Tap a planet and see how old you would be there.',
    B: 'Choose a destination and a speed. Then you see how long the journey takes and who arrives: you, your great-grandchildren or no one you will ever know.',
    C: 'Turn the Sun back on its orbit around the centre, round by round. A small Earth shows what our planet looked like at each time, back to its birth.',
    D: 'Enter your birth year and find the star whose light set off back then. Then scroll down the light ladder, from the Moon to the oldest light in the universe.',
    E: 'Switch the band of the Milky Way between five kinds of light, from visible light to gamma rays. Each shows something your eye will never see.',
    F: 'Page through the most beautiful pictures of Hubble and Webb, from the nearest to the most distant. Zoom into the details, and at two places lay the pictures of both telescopes on top of each other.',
  },
  closing: {
    title: 'And now: outside',
    line: '“And you can see all of this. Tonight, above you.”',
    text: 'Tonight shows you what you can see with the naked eye from where you are, and where it stands.',
    open: 'Open Tonight',
    toSky: 'To the sky',
  },
  moduleLabel: (letter: string, n: number, total: number) => `Module ${letter} · ${n} of ${total}`,
  closingLabel: (n: number, total: number) => `${n} of ${total}`,
  quote: (text: string) => `“${text}”`,
  dive: 'Dive in',
  explored: 'Explored',
  back: 'Back',
  next: 'Continue',
  pictures: 'Pictures',
  previousPicture: 'Previous picture',
  nextPicture: 'Next picture',
  pictureOf: (n: number, total: number) => `Picture ${n} of ${total}`,
  cards: 'Cards of the journey',
  card: (n: number, total: number, title: string) => `Card ${n} of ${total}: ${title}`,
  alt: {
    'a-erde': 'Module A at the start: the whole Earth with its day and night side.',
    'a-sonnensystem': 'Module A: the solar system with all planets and their orbits.',
    'a-milchstrasse': 'Module A: the whole Milky Way, the Earth a small glowing sphere in it.',
    'b-proxima': 'Module B: the journey to Proxima Centauri at 1 % of the speed of light, with the time on Earth and on board and the generations.',
    'c-runde': 'Module C: the Milky Way from above, the Sun turned back one round, 230 million years ago, with the Earth of that time.',
    'd-geburtsstern': 'Module D: Arcturus as birth star in its constellation.',
    'd-lichtleiste': 'Module D: a part of the light ladder with its stations.',
    'e-sichtbar': 'Module E: the band of the Milky Way in visible light, with dark clouds of dust.',
    'e-nah-ir': 'Module E: the same band in near infrared; the dust has almost vanished.',
    'f-start': 'Module F at the start: Hubble and James Webb on one page, with their photos and a table that compares them.',
    'f-klippen': 'Module F: Webb’s picture of the Cosmic Cliffs in the Carina Nebula, with its name, sentence, telescope and distance.',
    'heute-nacht': 'Tonight for Hamburg: the conditions of the night and what can be seen with the naked eye.',
  },
};

export const JOURNEY_TEXT: Readonly<Record<Lang, JourneyTexts>> = { de, en };
