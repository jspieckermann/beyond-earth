import type { ObjectId, ObjectText, StepContext } from './objects';

/** „Look south, four fists high.“, or overhead „Tilt your head back: almost straight above you.“ */
const lookAt = (c: StepContext) => (c.overhead ? 'Tilt your head back: almost straight above you.' : `Look ${c.towards}, ${c.fists.toLowerCase()} high.`);

function moonKind(c: StepContext): string {
  const f = c.moonFraction;
  if (f > 0.97) {
    return 'Full moon';
  }
  if (f > 0.6) {
    return 'nearly full';
  }
  return f > 0.4 ? 'Half moon' : 'Crescent';
}

/** English texts of the objects of „Heute Nacht“. */
export const OBJECT_EN: Readonly<Record<ObjectId, ObjectText>> = {
  mond: {
    name: 'Moon',
    kind: moonKind,
    eye: (c) =>
      c.moonFraction > 0.6
        ? 'A bright disc with dark patches, the “face in the Moon”. The patches are plains of solidified lava.'
        : 'A bright crescent. Often the rest of the disc glows faintly grey: that is light reflected back by the Earth.',
    steps: (c) => [
      `${lookAt(c)} You will find it at once, it is the brightest thing in the sky.`,
      'Look at the dark patches. With binoculars you can see craters along the line between light and dark.',
      'Each evening it rises about an hour later and moves on a little further among the stars.',
    ],
  },
  venus: {
    name: 'Venus',
    kind: (c) => (c.evening ? 'Planet · evening star' : 'Planet · morning star'),
    eye: 'The brightest point in the sky after the Moon. It shines so brightly that people mistake it for a plane.',
    steps: (c) => [
      `Turn ${c.towards}.`,
      `${c.fists} above the horizon: a brilliant, steady point. That is Venus.`,
      'A roof or a tree as a reference helps: Venus does not blink and does not cross the sky like a plane.',
    ],
    pairHint: 'a brilliant, steady point',
  },
  jupiter: {
    name: 'Jupiter',
    kind: 'Planet',
    eye: 'A very bright, steady point, brighter than any star. Only binoculars show its moons.',
    steps: (c) => [
      `Turn ${c.towards}.`,
      `${c.fists} high: a very bright, steady point. Only the Moon and Venus are brighter.`,
      'With binoculars held steady: up to four tiny dots next to Jupiter. Those are its large moons.',
    ],
    pairHint: 'a very bright, steady point',
    pairExtra: 'With binoculars held steady: up to four tiny dots next to Jupiter. Those are its large moons.',
  },
  mars: {
    name: 'Mars',
    kind: 'Planet',
    eye: 'A clearly reddish point. How bright it is changes a lot over the year.',
    steps: (c) => [
      `Turn ${c.towards}.`,
      `${c.fists} high: a point that shines clearly reddish. That is Mars.`,
      'It hardly twinkles. Stars flicker, planets shine steadily.',
    ],
    pairHint: 'a fainter, reddish point',
  },
  saturn: {
    name: 'Saturn',
    kind: 'Planet',
    eye: 'A steady, yellowish point. You need a small telescope to see the ring.',
    steps: (c) => [
      `Turn ${c.towards}.`,
      `${c.fists} high there is a yellowish point, the brightest far and wide. There are hardly any bright stars around it.`,
      'It does not twinkle. Stars flicker, planets shine steadily. That is how you can be sure.',
    ],
    pairHint: 'a yellowish, steady point',
  },
  wagen: {
    name: 'The Plough',
    kind: 'Big Dipper · with Polaris',
    eye: 'Seven bright stars: four form a box, three a curved handle. Polaris is not especially bright, but it always stands in the same place.',
    steps: (c) => [
      lookAt(c),
      'Look for seven bright stars in the shape of a big saucepan with a handle.',
      'Extend the back edge of the box, away from the box, about five times as far. Polaris stands there.',
      'Polaris always shows you exactly where north is.',
    ],
  },
  kassiopeia: {
    name: 'Cassiopeia',
    kind: 'Constellation · the “W in the sky”',
    eye: 'Five stars of about the same brightness that form a large W. Depending on the time it stands on its head, and then it is an M.',
    steps: (c) => [
      lookAt(c),
      'Look for five stars in a zigzag line, about as wide as your hand at arm’s length.',
      'A help: Polaris always stands exactly in the north, just over five fists high. The W lies on the other side of Polaris from the Plough.',
    ],
  },
  sommerdreieck: {
    name: 'Summer Triangle',
    kind: 'Vega, Deneb and Altair',
    eye: 'Three bright stars in a large triangle. Vega is the brightest, bluish white. Deneb sits at the top of a large cross.',
    steps: (c) => [
      c.overhead ? 'Tilt your head back.' : `Turn ${c.towards}.`,
      `${c.overhead ? 'Almost straight above you' : `${c.fists} high`}: the brightest star there is Vega.`,
      `${c.rel('wega', 'deneb')}: Deneb, at the top of a large cross of five stars, Cygnus the Swan.`,
      c.starAlt('atair') >= 10 ? `${c.rel('wega', 'atair')} from Vega: Altair, the third corner.` : 'The third corner, Altair, is too low right now.',
    ],
  },
  kapella: {
    name: 'Capella',
    kind: 'bright star in Auriga',
    eye: 'A bright, slightly yellowish star. Low on the horizon it sometimes flashes red and green.',
    steps: (c) => [
      lookAt(c),
      'There shines the brightest star far and wide. That is Capella.',
      'It is the top of a large pentagon of bright stars, Auriga the Charioteer.',
    ],
  },
  arktur: {
    name: 'Arcturus',
    kind: 'bright star in Boötes',
    eye: 'A bright, clearly orange star.',
    steps: (c) => [
      'First find the curved handle of the Plough.',
      'Follow its curve onwards, about three fists.',
      `There, ${c.at}, ${c.fists.toLowerCase()} high: a bright orange star. That is Arcturus. “Arc to Arcturus,” as stargazers say.`,
    ],
  },
  orion: {
    name: 'Orion',
    kind: (c) => (c.darkness >= 3 ? 'Constellation with the Orion Nebula' : 'Constellation'),
    eye: (c) =>
      c.darkness >= 3
        ? 'Three equally bright stars in a row, the belt. Below it a faint grey haze: the Orion Nebula.'
        : 'Three equally bright stars in a row, the belt, with four bright stars around it.',
    steps: (c) => [
      `Turn ${c.towards}.`,
      `${c.fists} high: three equally bright stars close together in a row. That is Orion’s belt.`,
      'On one side of the belt the reddish Betelgeuse, on the other the bluish Rigel.',
      c.darkness >= 3
        ? 'Three faint stars hang from the belt, the sword. The middle one is a nebula in which new suns are born.'
        : 'Three faint stars hang from the belt, the sword. You will only see the nebula in it from a darker place.',
    ],
  },
  sirius: {
    name: 'Sirius',
    kind: 'brightest star in the sky',
    eye: 'A very bright, white star. Low on the horizon it twinkles in all colours.',
    steps: (c) => [
      `Turn ${c.towards}.`,
      `${c.fists} high: the brightest star far and wide. That is Sirius.`,
      'To check: extend the row of Orion’s three belt stars, away from the reddish Aldebaran. It points to Sirius.',
    ],
  },
  plejaden: {
    name: 'Pleiades',
    kind: 'Star cluster · the Seven Sisters',
    eye: 'A tight little group of five to seven stars, like a tiny dipper. Only the camera shows the blue veils.',
    steps: (c) => [
      `Turn ${c.towards}.`,
      `${c.overhead ? 'Almost straight above you' : `${c.fists} high`}: a small, tight cluster of stars. At first glance it looks like a hazy patch.`,
      'Look just beside it. Then the patch breaks up into single stars. How many can you count?',
    ],
  },
  skorpion: {
    name: 'Scorpius',
    kind: 'Constellation with Antares · low in the south',
    eye: 'A bright, clearly reddish star low in the south: Antares, the “heart of the Scorpion”. Next to it a short arc of fainter stars.',
    steps: (c) => [
      `Look ${c.towards}, ${c.fists.toLowerCase()} high, just above trees and roofs.`,
      'There a bright, reddish star shines. That is Antares, the heart of the Scorpion. Its name means “rival of Mars”, because it is so red.',
      'To its upper right, three stars stand in a short, almost vertical arc: the head of the Scorpion.',
      'Behind the Scorpion to the left, lower still, lies the centre of our Milky Way.',
    ],
  },
  milchstrasse: {
    name: 'Milky Way',
    kind: 'our galaxy, from inside',
    eye: (c) =>
      c.darkness >= 5
        ? 'A bright band with structure: bright clouds and dark lanes of dust. Without colours, but impressive.'
        : c.darkness === 4
          ? 'A clear, bright band from horizon to horizon, without colours, like a long cloud.'
          : 'A pale, grey veil, like a thin cloud that does not move on. Without colours. It becomes clearer when you look just beside it.',
    steps: null,
  },
  andromeda: {
    name: 'Andromeda Galaxy',
    kind: 'Galaxy · 2.5 million light-years',
    eye: 'A small, elongated, grey hazy patch. You see it best when you look just beside it.',
    steps: (c) => [
      'First find the W of Cassiopeia.',
      'The deeper point of the W, at Schedar, points like an arrow to Andromeda, about one and a half fists further on.',
      `${c.overhead ? 'Almost straight above you' : `${c.at.charAt(0).toUpperCase()}${c.at.slice(1)}, ${c.fists.toLowerCase()} high`}: a small, elongated hazy patch. Its light was on its way for 2.5 million years.`,
    ],
  },
};
