import { Lang } from '../core/language';

const de = {
  greeting: '„Du stehst inmitten der Milchstraße.“',
  hint: 'Wähle einen Stern am Band, um einzutauchen.',
  journey: 'Die Reise',
  myStars: 'Meine Sterne',
  savedMoments: ' gespeicherte Momente',
  explored: 'Schon vertieft',
  notExplored: 'Noch nicht vertieft',
  enter: 'Eintauchen',
  tonight: 'Heute Nacht',
  sky: 'Himmel',
  darkness: (level: number) => `Dunkelheit ${level} von 5`,
  whatYouSee: 'Was du heute siehst',
  question: 'Wo stehst du heute Nacht?',
  mission: 'Wähle einen Ort, dann zeigt dir der Himmel, was heute zu sehen ist.',
  choosePlace: 'Ort wählen',
};

export type HomeTexts = typeof de;

const en: HomeTexts = {
  greeting: '“You are standing in the midst of the Milky Way.”',
  hint: 'Choose a star on the band to dive in.',
  journey: 'The journey',
  myStars: 'My stars',
  savedMoments: ' saved moments',
  explored: 'Explored',
  notExplored: 'Not yet explored',
  enter: 'Dive in',
  tonight: 'Tonight',
  sky: 'Sky',
  darkness: (level: number) => `Darkness ${level} of 5`,
  whatYouSee: 'What you can see tonight',
  question: 'Where are you tonight?',
  mission: 'Choose a place, and the sky shows you what can be seen tonight.',
  choosePlace: 'Choose a place',
};

export const HOME_TEXT: Readonly<Record<Lang, HomeTexts>> = { de, en };
