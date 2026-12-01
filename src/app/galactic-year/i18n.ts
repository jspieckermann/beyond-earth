import { Lang } from '../core/language';

const de = {
  parts: { runde: 'Eine Runde', zurueck: 'Zurückdrehen' },
  big: '230 Millionen Jahre',
  line: '„Die Sonne zieht mit allen Planeten um das Zentrum der Milchstrasse. Für eine Runde braucht sie 230 Millionen Jahre.“',
  aha1:
    'Eine Runde, ein galaktisches Jahr, ist der Weg unseres ganzen Sonnensystems einmal um das Zentrum der Milchstrasse. Dabei rast es mit rund 230 Kilometern pro Sekunde: in einer Sekunde fast von Hamburg nach Berlin, Luftlinie.',
  aha2: 'Seit ihrer Geburt hat die Sonne rund zwanzig Runden gedreht. Ein Mensch, der 80 wird, erlebt von einer einzigen Runde gut ein Dreimillionstel.',
  aside: 'Dabei schwingt die Sonne langsam auf und ab, wie ein Pferd auf einem Karussell.',
  quote: (text: string) => `„${text}“`,
  earthThen: 'Die Erde damals: ',
  slider: 'Zieh die Sonne zurück auf ihrer Bahn',
  unit: 'Runden · 1 Runde = 230 Mio. Jahre',
  closing: '„Und all das kannst du sehen. Heute Nacht, über dir.“',
  next: 'Weiter: Rausgehen',
  back: (text: string) => `${text} zurück`,
  globe: {
    today: 'Die Erde heute',
    at: (time: string) => `Die Erde ${time}`,
    atStation: (time: string, caption: string) => `Die Erde ${time}: ${caption}`,
  },
  picture: {
    today:
      'Die Milchstrasse von oben mit der Bahn der Sonne als Kreis um das Zentrum. Ein Pfeil an der Markierung der Erde zeigt, in welche Richtung die Sonne zieht.',
    back: (time: string) => `Die Milchstrasse von oben mit der Bahn der Sonne. Die Sonne steht ${time} auf ihrer Bahn.`,
  },
  sun: (time: string) => `Sonne, ${time}`,
  earth: 'Erde',
  rulerToday: 'heute',
  time: {
    today: 'heute',
    million: (n: string, long: boolean) => `vor ${n} ${long ? 'Millionen' : 'Mio.'} Jahren`,
    billion: (n: string, long: boolean) => `vor ${n} ${long ? 'Milliarden' : 'Mrd.'} Jahren`,
  },
  rounds: {
    onTheWay: 'auf dem Weg',
    count: (n: number, shown: string): string => (n === 1 ? '1 Runde' : `${shown} Runden`),
    soFar: (n: number) => `Bis heute: rund ${n} Runden um das Zentrum`,
    none: 'Bis dahin: noch keine Runde',
    byThen: (rounds: string) => `Bis dahin: ${rounds} um das Zentrum`,
  },
  km: (billions: string) => `${billions} Milliarden Kilometer`,
  facts: {
    picture: 'Bild (Rekonstruktion)',
    branch: 'Was hält die Sonne auf ihrer Bahn?',
    runde: [
      'Die Sonne zieht mit allen Planeten, also mit dem ganzen Sonnensystem, um das Zentrum der Milchstrasse, mit rund 230 Kilometern pro Sekunde.',
      'Alles um uns fliegt mit: die Erde, die Luft, die Nachbarsterne. Ohne Ruck und ohne Bremsen spürt man keine Geschwindigkeit, wie in einem ruhig fliegenden Flugzeug.',
      'Die Sonne ist ca. 26.000 Lichtjahre vom Zentrum der Milchstrasse entfernt.',
      'Ein galaktisches Jahr dauert je nach Messung etwa 210 bis 250 Millionen Jahre. Die Anwendung rechnet mit 230 Millionen Jahren.',
      'Die Bahn ist im Bild als Kreis vereinfacht. Die Sonne kreuzt dabei alle 30 bis 40 Millionen Jahre die Mitte der Scheibe.',
      'Eigentlich ist die Sonne zu schnell: Die sichtbaren Sterne und das Gas reichen nicht aus, um sie auf ihrer Bahn zu halten.',
    ],
    zurueck: [
      'Die Runden sind die Zeitspanne geteilt durch 230 Millionen Jahre.',
      'Die feinen Ringe zeigen, wie viele Runden die Sonne zu der Zeit schon gedreht hatte. Sie ist rund 4,6 Milliarden Jahre alt: Mit 230 Millionen Jahren pro Runde sind das rund 20 Runden, mit den gemessenen 210 bis 250 Millionen Jahren wären es 18 bis 22.',
      'Im Bild stehen die Spiralarme still, nur die Sonne wandert. In Wirklichkeit drehen sich die Arme langsamer mit.',
      'Die kleine Erdkugel ist eine vereinfachte Zeichnung, keine Rekonstruktion: Sie zeigt nur ungefähr, wo Land, Meer und Eis lagen.',
      'Menschen unserer Art gibt es seit rund 300.000 Jahren: gut ein Achtel Prozent einer Runde, ein halbes Grad auf der Bahn.',
      'Die Nachbarsterne fliegen fast im selben Tempo mit. Darum ist Proxima Centauri trotzdem noch unser nächster Nachbar.',
      'Das Bild der Milchstrasse ist eine Rekonstruktion aus Messdaten. Niemand hat die Milchstrasse je von aussen fotografiert.',
    ],
  },
};

export type GalacticTexts = typeof de;

const en: GalacticTexts = {
  parts: { runde: 'One round', zurueck: 'Turning back' },
  big: '230 million years',
  line: '“The Sun travels with all its planets around the centre of the Milky Way. One round takes it 230 million years.”',
  aha1:
    'One round, a galactic year, is the journey of our whole solar system once around the centre of the Milky Way. It races along at about 230 kilometres per second: in one second, almost from London to Manchester as the crow flies.',
  aha2: 'Since it was born, the Sun has gone round about twenty times. A person who lives to 80 sees just over a three-millionth of a single round.',
  aside: 'Along the way the Sun slowly bobs up and down, like a horse on a carousel.',
  quote: (text: string) => `“${text}”`,
  earthThen: 'The Earth back then: ',
  slider: 'Drag the Sun back along its orbit',
  unit: 'rounds · 1 round = 230 million years',
  closing: '“And you can see all of this. Tonight, above you.”',
  next: 'Continue: go outside',
  back: (text: string) => `${text} back`,
  globe: {
    today: 'The Earth today',
    at: (time: string) => `The Earth ${time}`,
    atStation: (time: string, caption: string) => `The Earth ${time}: ${caption}`,
  },
  picture: {
    today:
      'The Milky Way from above with the orbit of the Sun as a circle around the centre. An arrow at the mark of the Earth shows the direction in which the Sun travels.',
    back: (time: string) => `The Milky Way from above with the orbit of the Sun. The Sun stands where it was ${time}.`,
  },
  sun: (time: string) => `Sun, ${time}`,
  earth: 'Earth',
  rulerToday: 'today',
  time: {
    today: 'today',
    million: (n: string) => `${n} million years ago`,
    billion: (n: string) => `${n} billion years ago`,
  },
  rounds: {
    onTheWay: 'on the way',
    count: (n: number, shown: string) => (n === 1 ? '1 round' : `${shown} rounds`),
    soFar: (n: number) => `So far: about ${n} rounds around the centre`,
    none: 'By then: not a single round yet',
    byThen: (rounds: string) => `By then: ${rounds} around the centre`,
  },
  km: (billions: string) => `${billions} billion kilometres`,
  facts: {
    picture: 'Picture (reconstruction)',
    branch: 'What keeps the Sun on its orbit?',
    runde: [
      'The Sun travels with all its planets, that is with the whole solar system, around the centre of the Milky Way, at about 230 kilometres per second.',
      'Everything around us flies along: the Earth, the air, the neighbouring stars. Without jolts or braking you feel no speed, as in a plane flying smoothly.',
      'The Sun is about 26,000 light-years from the centre of the Milky Way.',
      'Depending on the measurement, a galactic year lasts about 210 to 250 million years. The app works with 230 million years.',
      'The orbit is simplified to a circle in the picture. Along it, the Sun crosses the middle of the disc every 30 to 40 million years.',
      'Actually the Sun is too fast: the visible stars and the gas are not enough to hold it on its orbit.',
    ],
    zurueck: [
      'The rounds are the span of time divided by 230 million years.',
      'The fine rings show how many rounds the Sun had already gone by that time. It is about 4.6 billion years old: at 230 million years per round that is about 20 rounds; with the measured 210 to 250 million years it would be 18 to 22.',
      'In the picture the spiral arms stand still and only the Sun moves. In reality the arms turn along, more slowly.',
      'The small globe of the Earth is a simplified drawing, not a reconstruction: it shows only roughly where land, sea and ice lay.',
      'People of our species have existed for about 300,000 years: just over an eighth of a percent of a round, half a degree along the orbit.',
      'The neighbouring stars travel along at almost the same speed. That is why Proxima Centauri is still our nearest neighbour.',
      'The picture of the Milky Way is a reconstruction from measurements. No one has ever photographed the Milky Way from outside.',
    ],
  },
};

/** The texts of the galactic year. */
export const GALACTIC_TEXT: Readonly<Record<Lang, GalacticTexts>> = { de, en };
