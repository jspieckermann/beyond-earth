import { Lang } from '../core/language';
import { PairId, Telescope } from './data/pictures';

/** The start: both telescopes on one page. */
export interface StartText {
  /** What the two telescopes are, together, and what follows. */
  readonly lead: string;
  /** The link to picture 1. */
  readonly begin: string;
  /** Opens the sheet with both stories and fact tables. */
  readonly more: string;
  /** Kicker of that sheet. */
  readonly both: string;
  /** Caption of the comparison table (read by screen readers). */
  readonly table: string;
  /** Rows of the comparison table: label, Hubble, Webb; in the order since, mirror, light, place, operators (see VERSUS_ROWS). */
  readonly rows: readonly (readonly [string, string, string])[];
  /** Labels on the line from the Earth past the Moon. */
  readonly earth: string;
  readonly moon: string;
  /** Below the table: what the drawings show. */
  readonly scaleNote: string;
}

/** The texts of one gallery picture. */
export interface PictureText {
  readonly name: string;
  /** One or two sentences: what one sees. */
  readonly sentence: string;
  /** Distance, without the year: „ca. 6.500 Lichtjahre“. */
  readonly distance: string;
  /** The instrument, with the kind of light where it matters. */
  readonly instrument: string;
  /** One more fact. */
  readonly fact: string;
  /** Text alternative: what can be seen, not only the name. */
  readonly alt: string;
}

export interface TelescopeText {
  /** „Hubble“, „James Webb“ */
  readonly name: string;
  /** Short name: in the line under a picture and in the comparison link. */
  readonly short: string;
  /** „seit 1990“, beside its name on the start. */
  readonly since: string;
  /** Its story, in the sheet on the start. */
  readonly story: string;
  /** The rows of the telescope's fact table, in the sheet on the start. */
  readonly facts: readonly (readonly [string, string])[];
  /** Text alternative of the telescope's photo. */
  readonly alt: string;
  /** The full explanation of the colours, at the telescope's first picture of the gallery. */
  readonly colours: string;
  /** The short line about the colours on every other picture. */
  readonly coloursShort: string;
}

const de = {
  title: 'Die Augen im All',
  start: {
    lead: 'Zwei Teleskope schauen für uns ins All. Hubble kreist seit 1990 um die Erde und sieht ungefähr, was unsere Augen sähen, wären sie gross genug. Webb steht seit 2021 weit draussen und sieht Wärme: durch den Staub hindurch und bis zu den ersten Galaxien. Hier zeigen beide je zehn Bilder, von nah nach fern.',
    begin: 'Zu den 20 Bildern',
    more: 'Mehr über die beiden',
    both: 'Hubble und Webb',
    table: 'Hubble und Webb im Vergleich',
    rows: [
      ['Im All seit', '24. April 1990', '25. Dezember 2021'],
      ['Spiegel', '2,4 Meter', '6,5 Meter, 18 goldene Waben'],
      ['Licht', 'Ultraviolett, sichtbares Licht, nahes Infrarot', 'nahes und mittleres Infrarot'],
      ['Ort', 'ca. 540 km über der Erde', 'ca. 1,5 Millionen km von der Erde'],
      ['Betrieben von', 'NASA und ESA', 'NASA, ESA und CSA'],
    ],
    earth: 'Erde',
    moon: 'Mond',
    scaleNote: 'Spiegel im selben Massstab, daneben ein Mensch von 1,8 m. Das Licht von Ultraviolett bis Infrarot; das Auge markiert, was wir sehen. Der Weg von der Erde am Mond vorbei bis zu Webb.',
  } as StartText,
  telescopes: {
    hubble: {
      name: 'Hubble',
      short: 'Hubble',
      since: 'seit 1990',
      story:
        'Seit dem 24. April 1990 kreist Hubble um die Erde, einmal alle 95 Minuten. Zuerst sah es unscharf: Sein Spiegel war um ein Fünfzigstel einer Haaresbreite falsch geschliffen. 1993 setzten Astronauten ihm eine Brille auf. Fünfmal kamen sie und reparierten es, zuletzt 2009. Seitdem schaut es weiter, viel länger als geplant.',
      facts: [
        ['Betrieben von', 'NASA und ESA'],
        ['Benannt nach', 'Edwin Hubble, der zeigte, dass es andere Galaxien gibt und dass sich das Universum ausdehnt'],
        ['Spiegel', '2,4 Meter'],
        ['Ort', 'ca. 540 km über der Erde'],
        ['Licht', 'Ultraviolett, sichtbares Licht, nahes Infrarot'],
        ['Start', '24. April 1990 mit dem Space Shuttle Discovery'],
        ['Besonderes', 'fünf Reparaturflüge mit Astronauten, 1993 bis 2009'],
      ],
      alt: 'Das Teleskop Hubble als kleiner heller Punkt mit goldenen Solarflügeln im dunkelblauen All, links unten eine schmale Mondsichel. Aufgenommen 1993 aus dem Space Shuttle.',
      colours:
        'Viele Bilder von Hubble kommen dem nahe, was ein riesiges Auge sähe. Jede Farbe steht aber für einen bestimmten Filter, und manchmal zeigen die Farben auch Gase, die das Auge nicht unterscheiden kann.',
      coloursShort: 'Jede Farbe steht für einen Filter. Viele Bilder kommen dem nahe, was ein riesiges Auge sähe.',
    },
    webb: {
      name: 'James Webb',
      short: 'Webb',
      since: 'seit 2021',
      story:
        'Von der ersten Idee bis zum Start vergingen fast 25 Jahre. Am 25. Dezember 2021 flog Webb los, zusammengefaltet, denn sein Spiegel aus 18 goldenen Waben ist 6,5 Meter breit, zu gross für jede Rakete. Im All entfaltete er sich, dazu ein Sonnenschild so gross wie ein Tennisplatz. Nun steht Webb 1,5 Millionen Kilometer von uns entfernt, kälter als minus 230 Grad. Kein Astronaut kann ihn dort reparieren.',
      facts: [
        ['Betrieben von', 'NASA, ESA und der kanadischen CSA'],
        ['Benannt nach', 'James E. Webb, Chef der NASA in den Jahren des Apollo-Programms'],
        ['Spiegel', '6,5 Meter, 18 Segmente aus vergoldetem Beryllium'],
        ['Ort', 'ca. 1,5 Millionen km von der Erde, an einem Punkt, an dem Erde und Sonne immer auf derselben Seite stehen'],
        ['Licht', 'nahes und mittleres Infrarot'],
        ['Start', '25. Dezember 2021 mit einer Ariane 5 aus Kourou'],
        ['Besonderes', 'erste Bilder am 12. Juli 2022, vier Instrumente, ein Sonnenschild aus fünf Lagen'],
      ],
      alt: 'Der goldene Hauptspiegel von Webb aus 18 sechseckigen Waben, darüber die Arme des zweiten Spiegels, in einer hellen Halle vor dem Start.',
      colours:
        'Infrarot ist für das Auge unsichtbar. Für die Bilder wird es übersetzt: das kürzeste Infrarot in Blau, das längste in Rot. Hell heisst „viel von diesem Licht“.',
      coloursShort: 'Übersetztes Infrarot: das kürzeste in Blau, das längste in Rot.',
    },
  } as Readonly<Record<Telescope, TelescopeText>>,
  pictures: {
    'webb-jupiter': {
      name: 'Jupiter',
      sentence: 'Polarlichter an beiden Polen, feine Ringe und kleine Monde, alles im Licht der Wärme.',
      distance: 'ca. 750 Millionen Kilometer',
      instrument: 'Kamera NIRCam',
      fact: 'Der Grosse Rote Fleck erscheint im Infrarot hell, weil er Sonnenlicht hoch über den Wolken zurückwirft.',
      alt: 'Jupiter in Blau und Weiss mit leuchtenden Polen, daneben ein feiner, schwacher Ring und zwei winzige Monde vor schwarzem Grund mit fernen Galaxien.',
    },
    'webb-rho-ophiuchi': {
      name: 'Rho Ophiuchi',
      sentence: 'Die nächste Kinderstube von Sternen. Rund 50 junge Sterne, so gross wie unsere Sonne oder kleiner, sprengen ihre Wolke.',
      distance: 'ca. 390 Lichtjahre',
      instrument: 'Kamera NIRCam',
      fact: 'Bild zu Webbs erstem Geburtstag. Die roten Strahlen sind Gas, das junge Sterne ausstossen.',
      alt: 'Leuchtende Wolken in Orange und Weiss, darin helle junge Sterne mit Strahlenspitzen und rote Gasstrahlen.',
    },
    'hubble-pferdekopfnebel': {
      name: 'Pferdekopfnebel im Infrarot',
      sentence: 'Eine dunkle Staubwolke in Form eines Pferdekopfs. Im Infrarot wird sie durchsichtig und leuchtet von innen.',
      distance: 'ca. 1.500 Lichtjahre',
      instrument: 'Kamera WFC3, nahes Infrarot',
      fact: 'Im sichtbaren Licht ist der Kopf ein schwarzer Schatten. Bild zu Hubbles 23. Geburtstag.',
      alt: 'Ein hoher, durchscheinender Kopf aus Gas und Staub in Violett und Rosa ragt aus einer Wolke, dahinter viele Sterne und ferne Galaxien.',
    },
    'webb-suedlicher-ringnebel': {
      name: 'Südlicher Ringnebel',
      sentence: 'Ein sterbender Stern in den Schalen aus Gas und Staub, die er selbst abgestossen hat.',
      distance: 'ca. 2.500 Lichtjahre',
      instrument: 'Kamera NIRCam',
      fact: 'Erst Webb zeigte mit seinem Instrument MIRI, dass in der Mitte zwei Sterne stehen. Der sterbende ist hinter Staub verborgen.',
      alt: 'Ein ovaler Nebel mit einem blauen Inneren und orangefarbenen, fein gezackten Schalen, in der Mitte ein heller Stern.',
    },
    'hubble-katzenaugennebel': {
      name: 'Katzenaugennebel',
      sentence: 'Ein sterbender Stern hat Schale um Schale seiner Hülle abgestossen. So wird auch unsere Sonne in fünf Milliarden Jahren enden.',
      distance: 'ca. 3.300 Lichtjahre',
      instrument: 'Kamera ACS',
      fact: 'Die Ringe zeigen, dass der Stern seine Hülle in Abständen von etwa 1.500 Jahren abwarf.',
      alt: 'Ein verschlungener Knoten aus rötlichen und grünlichen Gasbögen um einen hellen Stern in der Mitte, umgeben von feinen, konzentrischen Ringen.',
    },
    'hubble-krebsnebel': {
      name: 'Krebsnebel',
      sentence: 'Die Trümmer eines Sterns, dessen Explosion Menschen im Jahr 1054 sahen, wochenlang sogar am Tag.',
      distance: 'ca. 6.500 Lichtjahre',
      instrument: 'Mosaik aus 24 Aufnahmen der Kamera WFPC2',
      fact: 'In der Mitte dreht sich der Rest des Sterns 30 Mal pro Sekunde.',
      alt: 'Eine ovale Wolke aus orangeroten Fäden um einen bläulichen Kern, wie ein zerrissenes Netz.',
    },
    'webb-krebsnebel': {
      name: 'Krebsnebel',
      sentence: 'Derselbe Rest eines Sterns wie bei Hubble. Webb zeigt die Fäden aus Staub und das Netz aus heissem Gas.',
      distance: 'ca. 6.500 Lichtjahre',
      instrument: 'Kameras NIRCam und MIRI',
      fact: 'Seit Hubbles Aufnahme von 2005 ist der Nebel weiter gewachsen, darum passen nicht alle Fäden genau übereinander.',
      alt: 'Eine ovale Wolke aus orangeroten und gelben Fäden, innen gefüllt mit weissem, rauchigem Gas.',
    },
    'hubble-saeulen-der-schoepfung': {
      name: 'Säulen der Schöpfung',
      sentence: 'Drei Säulen aus Gas und Staub im Adlernebel, die grösste vier Lichtjahre hoch. In ihrem Inneren entstehen neue Sterne.',
      distance: 'ca. 6.500 Lichtjahre',
      instrument: 'Kamera WFC3',
      fact: 'Die erste Aufnahme von 1995 wurde eines der bekanntesten Bilder der Wissenschaft.',
      alt: 'Drei dunkle Säulen aus Staub ragen in einen blaugrünen Himmel, an ihren Spitzen leuchtet es rötlich.',
    },
    'webb-saeulen-der-schoepfung': {
      name: 'Säulen der Schöpfung',
      sentence: 'Dieselben Säulen wie bei Hubble. Webb blickt durch den Staub und zeigt Tausende Sterne darin.',
      distance: 'ca. 6.500 Lichtjahre',
      instrument: 'Kamera NIRCam',
      fact: 'An den Rändern der Säulen leuchten rote Knoten: Dort stossen gerade entstehende Sterne Gas aus.',
      alt: 'Drei durchscheinende, orangebraune Säulen vor einem Himmel voller kleiner Sterne, ihre Ränder glühen rot.',
    },
    'hubble-blasennebel': {
      name: 'Blasennebel',
      sentence: 'Ein riesiger junger Stern bläst mit seinem Wind eine Blase aus Gas, sieben Lichtjahre breit.',
      distance: 'ca. 7.100 Lichtjahre',
      instrument: 'Kamera WFC3',
      fact: 'Der Stern ist etwa 45-mal so schwer wie die Sonne. Bild zu Hubbles 26. Geburtstag.',
      alt: 'Eine zarte, bläuliche Blase aus Gas in einer orangeroten Wolke, nahe ihrem Rand ein heller Stern.',
    },
    'hubble-mystic-mountain': {
      name: 'Mystic Mountain im Carinanebel',
      sentence: 'Ein Berg aus Staub, drei Lichtjahre hoch. Aus seinen Gipfeln schiessen junge Sterne Strahlen aus Gas.',
      distance: 'ca. 7.500 Lichtjahre',
      instrument: 'Kamera WFC3',
      fact: 'Bild zu Hubbles 20. Geburtstag.',
      alt: 'Ein zerklüfteter Turm aus braunem Staub in leuchtendem blauem und violettem Gas, aus seinen Spitzen ragen feine Strahlen.',
    },
    'webb-kosmische-klippen': {
      name: 'Kosmische Klippen im Carinanebel',
      sentence: 'Ein Gebirge aus Gas und Staub, die höchsten Gipfel sieben Lichtjahre hoch, angestrahlt von jungen Sternen.',
      distance: 'ca. 7.600 Lichtjahre',
      instrument: 'Kamera NIRCam',
      fact: 'Eines von Webbs ersten Bildern vom 12. Juli 2022.',
      alt: 'Eine orangebraune Landschaft aus Gas und Staub wie eine Bergkette, darüber ein blauer Himmel mit hellen Sternen.',
    },
    'webb-cassiopeia-a': {
      name: 'Cassiopeia A',
      sentence: 'Die leuchtende Hülle eines explodierten Sterns. Das Licht der Explosion erreichte die Erde vor rund 340 Jahren.',
      distance: 'ca. 11.000 Lichtjahre',
      instrument: 'Kamera NIRCam',
      fact: 'Damals hat vermutlich niemand die Explosion bemerkt. Gestartet ist ihr Licht schon vor rund 11.000 Jahren.',
      alt: 'Eine runde Hülle aus orangefarbenen und rosa Knoten und Fäden, innen dunkel und mit feinen Schleiern.',
    },
    'hubble-v838-monocerotis': {
      name: 'Lichtecho von V838 Monocerotis',
      sentence: 'Ein Stern blitzte 2002 auf. Sein Licht wandert seitdem durch den Staub um ihn herum und macht ihn sichtbar, Schicht um Schicht.',
      distance: 'ca. 20.000 Lichtjahre',
      instrument: 'Kamera ACS',
      fact: 'Der Stern war für kurze Zeit einer der hellsten der Milchstrasse. Warum, ist bis heute nicht ganz geklärt.',
      alt: 'Wirbelnde Schleier aus Staub in Braun, Orange und Blau um einen roten Stern in der Mitte, wie die Maserung von Holz.',
    },
    'hubble-whirlpool-galaxie': {
      name: 'Whirlpool-Galaxie',
      sentence: 'Eine Spiralgalaxie wie aus dem Lehrbuch. An ihrem Arm zieht eine kleinere Galaxie.',
      distance: 'ca. 31 Millionen Lichtjahre',
      instrument: 'Kamera ACS',
      fact: 'Die erste Galaxie, deren Spirale ein Mensch erkannte, 1845 durch ein Fernrohr in Irland.',
      alt: 'Eine grosse Spiralgalaxie, von oben gesehen, mit rosa Sternentstehungsgebieten in den Armen; am Ende eines Arms eine kleinere, gelbliche Galaxie.',
    },
    'hubble-antennengalaxien': {
      name: 'Antennengalaxien',
      sentence: 'Zwei Galaxien prallen ineinander. Wo sie sich treffen, entstehen Milliarden neuer Sterne.',
      distance: 'ca. 45 Millionen Lichtjahre',
      instrument: 'Kamera ACS',
      fact: 'In einigen hundert Millionen Jahren werden die Kerne zu einer Galaxie verschmelzen.',
      alt: 'Zwei ineinander verschlungene Galaxien mit orange leuchtenden Kernen, durchsetzt von dunklem Staub, rosa Gas und blauen Sternhaufen.',
    },
    'webb-stephans-quintett': {
      name: 'Stephans Quintett',
      sentence: 'Fünf Galaxien, vier davon im Tanz. Die fünfte steht nur scheinbar dabei, sie ist viel näher.',
      distance: 'ca. 290 Millionen Lichtjahre',
      instrument: 'Kameras NIRCam und MIRI',
      fact: 'Bei Erscheinen Webbs grösstes Bild, aus fast 1.000 Aufnahmen.',
      alt: 'Fünf Galaxien dicht beieinander, umgeben von roten Staubwolken und Schockwellen; links eine grössere, bläuliche Galaxie.',
    },
    'webb-wagenradgalaxie': {
      name: 'Wagenradgalaxie',
      sentence: 'Eine kleinere Galaxie hat sie durchschlagen. Seitdem breiten sich zwei Ringe aus wie Wellen auf einem Teich.',
      distance: 'ca. 500 Millionen Lichtjahre',
      instrument: 'Kameras NIRCam und MIRI',
      fact: 'Hubble sah hier vor allem Staub, Webb sieht durch ihn hindurch.',
      alt: 'Eine Galaxie mit einem hellen inneren Ring und einem breiten äusseren Ring aus rosa und blauen Knoten, verbunden durch Speichen, daneben zwei kleinere Galaxien.',
    },
    'hubble-ultra-deep-field': {
      name: 'Hubble Ultra Deep Field',
      sentence: 'Ein Fleck am Himmel, ein Zehntel so breit wie der Vollmond. Darin rund 10.000 Galaxien. Ihr Licht ist bis zu 13 Milliarden Jahre alt.',
      distance: 'bis ca. 13 Milliarden Lichtjahre',
      instrument: 'Kameras ACS und NICMOS',
      fact: 'Hubble schaute über drei Monate verteilt rund elf Tage lang auf diesen einen Fleck, der zuvor leer aussah.',
      alt: 'Tausende kleine Galaxien in allen Formen und Farben auf schwarzem Grund, Spiralen, Ellipsen und rötliche Pünktchen.',
    },
    'webb-erstes-tiefes-feld': {
      name: 'Webbs erstes tiefes Feld',
      sentence: 'Webbs erstes Bild überhaupt. Ein Fleck so klein wie ein Sandkorn auf Armeslänge, voller Galaxien. Manches Licht hier ist über 13 Milliarden Jahre alt.',
      distance: 'Haufen ca. 4,6 Milliarden Lichtjahre, dahinter bis über 13 Milliarden',
      instrument: 'Kamera NIRCam, Galaxienhaufen SMACS 0723',
      fact: 'Webb brauchte dafür nur einen halben Tag, Hubble für sein tiefes Feld Wochen.',
      alt: 'Tausende Galaxien auf schwarzem Grund, dazwischen helle Sterne mit Strahlenspitzen und orange gebogene Lichtbögen um einen Haufen in der Mitte.',
    },
  } as Readonly<Record<string, PictureText>>,
  compare: {
    open: (other: string) => `Mit ${other} vergleichen`,
    hubbleLabel: 'Hubble · sichtbares Licht',
    webbLabel: 'Webb · Infrarot',
    slider: 'Trennlinie zwischen Hubble und Webb',
    close: 'Schliessen',
    sentences: {
      'saeulen-der-schoepfung': 'Wo Hubble Staub sieht, sieht Webb die Sterne darin.',
      krebsnebel: 'Wo Hubble glühendes Gas sieht, zeigt Webb die Fäden aus Staub darin.',
    } as Readonly<Record<PairId, string>>,
  },
  gallery: {
    previous: 'Vorheriges Bild',
    next: 'Nächstes Bild',
    toStart: 'Zum Anfang',
    howDoWeKnow: 'Wie genau weiss man das?',
    progress: (n: number) => `${n} / 20`,
    announce: (n: number, name: string, telescope: string, sentence: string) => `Bild ${n} von 20: ${name}, ${telescope}. ${sentence}`,
    line: (telescope: string, distance: string, year: number) => `${telescope} · ${distance} · ${year}`,
    credit: 'Bild',
    illustration: 'Illustration',
    zoomIn: 'Vergrössern',
    zoomOut: 'Verkleinern',
  },
  facts: {
    instrument: 'Instrument',
    colours: 'Farben',
    more: 'Ausserdem',
    share: 'Bild teilen',
  },
};

export type EyesTexts = typeof de;

const en: EyesTexts = {
  title: 'Eyes in space',
  start: {
    lead: 'Two telescopes look into space for us. Hubble has circled the Earth since 1990 and sees roughly what our eyes would see, if they were big enough. Webb has stood far out since 2021 and sees warmth: through the dust and back to the first galaxies. Here each shows ten pictures, from near to far.',
    begin: 'On to the 20 pictures',
    more: 'More about the two',
    both: 'Hubble and Webb',
    table: 'Hubble and Webb compared',
    rows: [
      ['In space since', '24 April 1990', '25 December 2021'],
      ['Mirror', '2.4 metres', '6.5 metres, 18 golden hexagons'],
      ['Light', 'ultraviolet, visible light, near infrared', 'near and mid infrared'],
      ['Location', 'about 540 km above the Earth', 'about 1.5 million km from the Earth'],
      ['Operated by', 'NASA and ESA', 'NASA, ESA and CSA'],
    ],
    earth: 'Earth',
    moon: 'Moon',
    scaleNote: 'Mirrors to the same scale, beside them a person of 1.8 m. The light from ultraviolet to infrared; the eye marks what we see. The way from the Earth past the Moon to Webb.',
  },
  telescopes: {
    hubble: {
      name: 'Hubble',
      short: 'Hubble',
      since: 'since 1990',
      story:
        'Since 24 April 1990 Hubble has circled the Earth, once every 95 minutes. At first it saw blurred: its mirror had been ground wrong by a fiftieth of the width of a hair. In 1993 astronauts gave it glasses. Five times they came and repaired it, the last time in 2009. Since then it has kept on looking, much longer than planned.',
      facts: [
        ['Run by', 'NASA and ESA'],
        ['Named after', 'Edwin Hubble, who showed that there are other galaxies and that the universe is expanding'],
        ['Mirror', '2.4 metres'],
        ['Place', 'about 540 km above the Earth'],
        ['Light', 'ultraviolet, visible light, near infrared'],
        ['Launch', '24 April 1990 on the Space Shuttle Discovery'],
        ['Special', 'five repair flights with astronauts, 1993 to 2009'],
      ],
      alt: 'The Hubble telescope as a small bright dot with golden solar wings in dark blue space, a thin crescent Moon at the lower left. Taken in 1993 from the Space Shuttle.',
      colours:
        'Many of Hubble’s pictures come close to what a giant eye would see. But each colour stands for a particular filter, and sometimes the colours also show gases that the eye cannot tell apart.',
      coloursShort: 'Each colour stands for a filter. Many pictures come close to what a giant eye would see.',
    },
    webb: {
      name: 'James Webb',
      short: 'Webb',
      since: 'since 2021',
      story:
        'From the first idea to the launch, almost 25 years passed. On 25 December 2021 Webb set off, folded up, because its mirror of 18 golden hexagons is 6.5 metres wide, too big for any rocket. In space it unfolded, together with a sunshield the size of a tennis court. Now Webb stands 1.5 million kilometres away from us, colder than minus 230 degrees. No astronaut can repair it there.',
      facts: [
        ['Run by', 'NASA, ESA and the Canadian CSA'],
        ['Named after', 'James E. Webb, head of NASA during the years of the Apollo programme'],
        ['Mirror', '6.5 metres, 18 segments of gold-coated beryllium'],
        ['Place', 'about 1.5 million km from the Earth, at a point where Earth and Sun always stand on the same side'],
        ['Light', 'near and mid infrared'],
        ['Launch', '25 December 2021 on an Ariane 5 from Kourou'],
        ['Special', 'first pictures on 12 July 2022, four instruments, a sunshield of five layers'],
      ],
      alt: 'Webb’s golden primary mirror of 18 hexagonal segments, the arms of the secondary mirror above it, in a bright hall before launch.',
      colours:
        'Infrared is invisible to the eye. For the pictures it is translated: the shortest infrared into blue, the longest into red. Bright means “a lot of this light”.',
      coloursShort: 'Translated infrared: the shortest into blue, the longest into red.',
    },
  },
  pictures: {
    'webb-jupiter': {
      name: 'Jupiter',
      sentence: 'Auroras at both poles, faint rings and small moons, all in the light of warmth.',
      distance: 'about 750 million kilometres',
      instrument: 'NIRCam camera',
      fact: 'The Great Red Spot appears bright in infrared because it reflects sunlight high above the clouds.',
      alt: 'Jupiter in blue and white with glowing poles, beside it a thin faint ring and two tiny moons against black with distant galaxies.',
    },
    'webb-rho-ophiuchi': {
      name: 'Rho Ophiuchi',
      sentence: 'The nearest nursery of stars. About 50 young stars, as big as our Sun or smaller, burst their cloud apart.',
      distance: 'about 390 light-years',
      instrument: 'NIRCam camera',
      fact: 'Picture for Webb’s first birthday. The red jets are gas thrown out by young stars.',
      alt: 'Glowing clouds in orange and white with bright young stars with spikes and red jets of gas.',
    },
    'hubble-pferdekopfnebel': {
      name: 'Horsehead Nebula in infrared',
      sentence: 'A dark cloud of dust in the shape of a horse’s head. In infrared it becomes transparent and glows from inside.',
      distance: 'about 1,500 light-years',
      instrument: 'WFC3 camera, near infrared',
      fact: 'In visible light the head is a black shadow. Picture for Hubble’s 23rd birthday.',
      alt: 'A tall, translucent head of gas and dust in violet and pink rises from a cloud, with many stars and distant galaxies behind it.',
    },
    'webb-suedlicher-ringnebel': {
      name: 'Southern Ring Nebula',
      sentence: 'A dying star in the shells of gas and dust it has thrown off itself.',
      distance: 'about 2,500 light-years',
      instrument: 'NIRCam camera',
      fact: 'Only Webb’s MIRI instrument showed that two stars stand in the middle. The dying one is hidden behind dust.',
      alt: 'An oval nebula with a blue interior and finely jagged orange shells, a bright star in the middle.',
    },
    'hubble-katzenaugennebel': {
      name: 'Cat’s Eye Nebula',
      sentence: 'A dying star has thrown off its envelope shell by shell. This is how our Sun, too, will end in five billion years.',
      distance: 'about 3,300 light-years',
      instrument: 'ACS camera',
      fact: 'The rings show that the star threw off its envelope at intervals of about 1,500 years.',
      alt: 'A tangled knot of reddish and greenish arcs of gas around a bright central star, surrounded by faint concentric rings.',
    },
    'hubble-krebsnebel': {
      name: 'Crab Nebula',
      sentence: 'The remains of a star whose explosion people saw in the year 1054, for weeks even by day.',
      distance: 'about 6,500 light-years',
      instrument: 'Mosaic of 24 pictures from the WFPC2 camera',
      fact: 'In the middle, the remnant of the star spins 30 times a second.',
      alt: 'An oval cloud of orange-red filaments around a bluish core, like a torn net.',
    },
    'webb-krebsnebel': {
      name: 'Crab Nebula',
      sentence: 'The same remains of a star as with Hubble. Webb shows the threads of dust and the web of hot gas.',
      distance: 'about 6,500 light-years',
      instrument: 'NIRCam and MIRI',
      fact: 'The nebula has kept growing since Hubble’s picture of 2005, so not all threads line up exactly.',
      alt: 'An oval cloud of orange-red and yellow filaments, filled with white, smoky gas.',
    },
    'hubble-saeulen-der-schoepfung': {
      name: 'Pillars of Creation',
      sentence: 'Three pillars of gas and dust in the Eagle Nebula, the largest four light-years high. Inside them new stars are being born.',
      distance: 'about 6,500 light-years',
      instrument: 'WFC3 camera',
      fact: 'The first picture from 1995 became one of the best-known pictures in science.',
      alt: 'Three dark pillars of dust rise into a blue-green sky; their tips glow reddish.',
    },
    'webb-saeulen-der-schoepfung': {
      name: 'Pillars of Creation',
      sentence: 'The same pillars as with Hubble. Webb looks through the dust and shows thousands of stars inside.',
      distance: 'about 6,500 light-years',
      instrument: 'NIRCam camera',
      fact: 'Red knots glow at the edges of the pillars: there, stars that are just forming throw out gas.',
      alt: 'Three translucent orange-brown pillars against a sky full of small stars; their edges glow red.',
    },
    'hubble-blasennebel': {
      name: 'Bubble Nebula',
      sentence: 'A huge young star blows a bubble of gas with its wind, seven light-years wide.',
      distance: 'about 7,100 light-years',
      instrument: 'WFC3 camera',
      fact: 'The star has about 45 times the mass of the Sun. Picture for Hubble’s 26th birthday.',
      alt: 'A delicate bluish bubble of gas in an orange-red cloud, with a bright star near its edge.',
    },
    'hubble-mystic-mountain': {
      name: 'Mystic Mountain in the Carina Nebula',
      sentence: 'A mountain of dust three light-years high. From its peaks young stars shoot jets of gas.',
      distance: 'about 7,500 light-years',
      instrument: 'WFC3 camera',
      fact: 'Picture for Hubble’s 20th birthday.',
      alt: 'A jagged tower of brown dust in glowing blue and violet gas, with thin jets coming out of its peaks.',
    },
    'webb-kosmische-klippen': {
      name: 'Cosmic Cliffs in the Carina Nebula',
      sentence: 'A mountain range of gas and dust, the highest peaks seven light-years high, lit up by young stars.',
      distance: 'about 7,600 light-years',
      instrument: 'NIRCam camera',
      fact: 'One of Webb’s first pictures of 12 July 2022.',
      alt: 'An orange-brown landscape of gas and dust like a mountain range, above it a blue sky with bright stars.',
    },
    'webb-cassiopeia-a': {
      name: 'Cassiopeia A',
      sentence: 'The glowing shell of an exploded star. The light of the explosion reached the Earth about 340 years ago.',
      distance: 'about 11,000 light-years',
      instrument: 'NIRCam camera',
      fact: 'Probably no one noticed the explosion at the time. Its light set off about 11,000 years earlier.',
      alt: 'A round shell of orange and pink knots and filaments, dark inside with fine veils.',
    },
    'hubble-v838-monocerotis': {
      name: 'Light echo of V838 Monocerotis',
      sentence: 'A star flared up in 2002. Its light has been travelling through the dust around it ever since, making it visible layer by layer.',
      distance: 'about 20,000 light-years',
      instrument: 'ACS camera',
      fact: 'For a short time the star was one of the brightest in the Milky Way. Why is still not fully understood.',
      alt: 'Swirling veils of dust in brown, orange and blue around a red star in the middle, like the grain of wood.',
    },
    'hubble-whirlpool-galaxie': {
      name: 'Whirlpool Galaxy',
      sentence: 'A spiral galaxy straight out of a textbook. A smaller galaxy tugs at its arm.',
      distance: 'about 31 million light-years',
      instrument: 'ACS camera',
      fact: 'The first galaxy whose spiral a person recognised, in 1845 through a telescope in Ireland.',
      alt: 'A large spiral galaxy seen from above, with pink star-forming regions in its arms; at the end of one arm a smaller, yellowish galaxy.',
    },
    'hubble-antennengalaxien': {
      name: 'Antennae Galaxies',
      sentence: 'Two galaxies crash into each other. Where they meet, billions of new stars are born.',
      distance: 'about 45 million light-years',
      instrument: 'ACS camera',
      fact: 'In a few hundred million years the cores will merge into one galaxy.',
      alt: 'Two intertwined galaxies with orange glowing cores, laced with dark dust, pink gas and blue star clusters.',
    },
    'webb-stephans-quintett': {
      name: 'Stephan’s Quintet',
      sentence: 'Five galaxies, four of them dancing. The fifth only seems to be with them; it is much closer.',
      distance: 'about 290 million light-years',
      instrument: 'NIRCam and MIRI',
      fact: 'At its release Webb’s largest picture, made of almost 1,000 pictures.',
      alt: 'Five galaxies close together, surrounded by red clouds of dust and shock waves; on the left a larger, bluish galaxy.',
    },
    'webb-wagenradgalaxie': {
      name: 'Cartwheel Galaxy',
      sentence: 'A smaller galaxy punched through it. Since then two rings have spread out like waves on a pond.',
      distance: 'about 500 million light-years',
      instrument: 'NIRCam and MIRI',
      fact: 'Hubble mostly saw dust here; Webb sees through it.',
      alt: 'A galaxy with a bright inner ring and a wide outer ring of pink and blue knots joined by spokes, two smaller galaxies beside it.',
    },
    'hubble-ultra-deep-field': {
      name: 'Hubble Ultra Deep Field',
      sentence: 'A patch of sky a tenth as wide as the full Moon. In it, about 10,000 galaxies. Their light is up to 13 billion years old.',
      distance: 'up to about 13 billion light-years',
      instrument: 'ACS and NICMOS cameras',
      fact: 'Spread over three months, Hubble looked at this one patch, which had seemed empty, for about eleven days.',
      alt: 'Thousands of small galaxies of every shape and colour on black: spirals, ellipses and reddish dots.',
    },
    'webb-erstes-tiefes-feld': {
      name: 'Webb’s First Deep Field',
      sentence: 'Webb’s very first picture. A patch as small as a grain of sand held at arm’s length, full of galaxies. Some of the light here is more than 13 billion years old.',
      distance: 'cluster about 4.6 billion light-years, behind it more than 13 billion',
      instrument: 'NIRCam camera, galaxy cluster SMACS 0723',
      fact: 'Webb needed only half a day for it; Hubble needed weeks for its deep field.',
      alt: 'Thousands of galaxies on black, bright stars with spikes between them, and orange curved arcs of light around a cluster in the middle.',
    },
  },
  compare: {
    open: (other: string) => `Compare with ${other}`,
    hubbleLabel: 'Hubble · visible light',
    webbLabel: 'Webb · infrared',
    slider: 'Dividing line between Hubble and Webb',
    close: 'Close',
    sentences: {
      'saeulen-der-schoepfung': 'Where Hubble sees dust, Webb sees the stars inside it.',
      krebsnebel: 'Where Hubble sees glowing gas, Webb shows the threads of dust within it.',
    },
  },
  gallery: {
    previous: 'Previous picture',
    next: 'Next picture',
    toStart: 'Back to the start',
    howDoWeKnow: 'How do we know this?',
    progress: (n: number) => `${n} / 20`,
    announce: (n: number, name: string, telescope: string, sentence: string) => `Picture ${n} of 20: ${name}, ${telescope}. ${sentence}`,
    line: (telescope: string, distance: string, year: number) => `${telescope} · ${distance} · ${year}`,
    credit: 'Picture',
    illustration: 'Illustration',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
  },
  facts: {
    instrument: 'Instrument',
    colours: 'Colours',
    more: 'Also',
    share: 'Share picture',
  },
};

export const EYES_TEXT: Readonly<Record<Lang, EyesTexts>> = { de, en };
