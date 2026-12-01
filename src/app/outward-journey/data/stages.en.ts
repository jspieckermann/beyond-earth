import type { StageId, StageText } from './stages';

/** English texts of the seven stages. */
export const STAGE_EN: Readonly<Record<StageId, StageText>> = {
  erde: {
    label: 'Earth',
    title: 'The Earth',
    line: '“Every person you have ever known has lived on this ball.”',
    aha: 'Light goes around the Earth 7.5 times in one second.',
    extra: 'If the Earth were an apple, the air we breathe would be thinner than its skin.',
    facts: [
      'Diameter 12,742 km, circumference 40,075 km',
      'Speed of light 299,792 km per second',
      'Day and night side show where the Sun is right now.',
      'The rotation runs in time-lapse: one turn in two minutes instead of 24 hours.',
    ],
    alt: 'The whole Earth. One side lies in daylight, on the night side the cities glow.',
  },
  mond: {
    label: 'Moon',
    title: 'Earth and Moon',
    line: '“People have never travelled further than just beyond the Moon.”',
    aha: 'All the other planets side by side almost fit into the gap between Earth and Moon.',
    facts: [
      'Average distance 384,400 km',
      'Light takes 1.3 seconds',
      'The planets only fit into the gap completely when the Moon is at its farthest.',
      'Earth and Moon are drawn just over six times larger here so that you can see them as spheres; their sizes relative to each other and the distance are true. With “Planets in the gap” they shrink to their real size.',
    ],
    alt: 'The Earth as a blue sphere with day and night side, far away on its orbit the Moon as a small grey sphere. The distance is real, the two spheres are enlarged.',
  },
  sonnensystem: {
    label: 'Solar system',
    title: 'The solar system',
    line: '“Eight worlds. And almost everything in between is empty.”',
    aha: 'By car at 100 km/h without a break, you would be on your way to the Sun for 171 years.',
    facts: [
      '1 astronomical unit = 149.6 million km; light takes 8 min 20 s',
      'The Sun has 109 times the diameter of the Earth and holds about 99.86 % of the mass of the solar system.',
      'Voyager 1 has been travelling since 1977 and in November 2026 became the first human-made object to reach a distance of one light-day.',
      'The Sun and planets are drawn much larger than the scale of the orbits: otherwise they would be invisibly small here.',
    ],
    alt: 'The Sun, around it the orbits of the eight planets with the planets as small spheres on them, each lit from the direction of the Sun. At the edge, the probe Voyager 1.',
    factBranches: ['Travel on at the speed of light'],
  },
  'alpha-centauri': {
    label: 'Neighbouring star systems',
    title: 'Neighbouring star systems',
    line: '“Our nearest neighbours. And in between: nothing.”',
    aha: 'Voyager 1, our fastest distant spacecraft, would need about 75,000 years to get here.',
    facts: [
      'Proxima Centauri is 4.24 light-years away, about 40 trillion km.',
      'Alpha Centauri A and B are about 4.37 light-years away.',
      'Proxima is a red dwarf and not visible to the naked eye.',
      'Up to Sirius at 8.6 light-years follow Barnard’s Star, Luhman 16, WISE 0855-0714, Wolf 359 and Lalande 21185. The distances from the Sun are to scale, the directions simplified.',
    ],
    alt: 'Darkness. The Sun is a bright point. Closest shine the double star Alpha Centauri and the faint red Proxima Centauri, further out Barnard’s Star, the brown dwarfs Luhman 16 and WISE 0855-0714, the red dwarfs Wolf 359 and Lalande 21185 and the bright Sirius. A ring marks a distance of 5 light-years from the Sun.',
  },
  milchstrasse: {
    label: 'Milky Way',
    title: 'The whole Milky Way',
    line: '“This is it. Our galaxy. And somewhere in it, far too small to see: the Earth.”',
    aha: 'If the Milky Way were as large as Europe, our whole solar system out to Neptune would be about the size of a bottle cap.',
    extra: 'Relative to its size, the disc is as flat as a CD.',
    facts: [
      'Diameter about 100,000 light-years, disc about 1,000 light-years thick, 100 to 400 billion stars',
      'In the Europe model, the nearest star would lie 170 m from the bottle cap.',
      'No one has ever photographed the Milky Way from outside. The image is a reconstruction from measurements.',
      'Exactly where the arms run is still being researched: we only see them from inside, through dust.',
    ],
    alt: 'Reconstruction: the Milky Way from above, a bright, elongated core with spiral arms. Labelled are the Scutum–Centaurus Arm, the Sagittarius Arm, the Orion Arm with the Earth and the Perseus Arm. In the middle the black hole Sagittarius A* is marked.',
    factBranches: ['How long does one lap around the galaxy take?', 'What does the dust hide?'],
  },
  'lokale-gruppe': {
    label: 'Local Group',
    title: 'The Local Group',
    line: '“Our neighbourhood. And for the first time, it is not empty here.”',
    aha: 'If the Milky Way were a coin, Andromeda would be just over half a metre away.',
    extra: 'If the Sun were a coin, the nearest star would be hundreds of kilometres away. Stars stand alone, galaxies almost close together.',
    facts: [
      'Diameter of the Local Group about 10 million light-years',
      'More than 80 known members, most of them dwarf galaxies',
      'The image is a schematic drawing, not a photograph.',
    ],
    alt: 'More than 80 galaxies as glowing patches, the Milky Way and Andromeda as the largest, along with the Triangulum Galaxy and the Magellanic Clouds.',
  },
  universum: {
    label: 'Universe',
    title: 'The whole universe',
    line: '“And that is only the part whose light has already reached us.”',
    aha: 'There are probably more galaxies in the universe than stars in the Milky Way.',
    facts: [
      'The observable universe has a diameter of about 93 billion light-years.',
      'It is only 13.8 billion years old, but space has expanded since then.',
      'The image is a simulation based on measurements.',
    ],
    alt: 'A web of glowing threads and knots of clusters of galaxies, with large voids in between. Marked are the Laniakea Supercluster, the Bullet Cluster, the Boötes Void, the Hercules–Corona Borealis Great Wall, Webb’s First Deep Field, the distant galaxy JADES-GS-z14-0, the quasar TON 618 and the cosmic microwave background.',
  },
};

/** The way-home line and the hand-over line, in English. */
export const LINES_EN = {
  home: '“All of this. And in the middle of it: us.”',
  handover: '“Now you fly yourself. As fast as anything can.”',
};
