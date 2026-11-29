import { FactSheetContent } from '../../core/fact-sheet';

export type Part = 'geburtsstern' | 'leiste';

export const PART_TITLES: Readonly<Record<Part, string>> = {
  geburtsstern: 'Dein Geburtsstern',
  leiste: 'Die Lichtleiste',
};

/** One "Wie genau weiss man das?" for the whole module: first the birth star, then the light ladder. */
export const TIME_MACHINE_FACTS: FactSheetContent = {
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
};
