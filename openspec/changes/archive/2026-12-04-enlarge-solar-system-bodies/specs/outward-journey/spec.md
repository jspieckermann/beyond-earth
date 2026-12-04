## MODIFIED Requirements

### Requirement: Stage pictures and details
Each stage SHALL show the following:
- **Die Erde:** the whole Earth with its day and night sides as they are right now, and city lights on the night side. While the view rests there, the Earth SHALL turn slowly eastwards as a time-lapse (one turn in two minutes) under the fixed Sun, so the continents move through day and night; the fact sheet SHALL say that this is a time-lapse. It SHALL stand still under reduced motion and while a close-up is open.
- **Erde und Mond:** Earth and Moon as spheres with their real surfaces, at their true distance. The spheres SHALL be drawn about twelve times larger than to scale (twice the earlier six times), with their true size ratio, while the names "Erde" and "Mond" keep their font size and stay next to their spheres without covering them (the name "Erde" centred below its sphere, so it stays clear of the scale bar on phones), and lit by the Sun from the same side as the Earth's day side. A "Planeten in die Lücke" control lets the seven other planets glide one after another into the gap; while they are there, Earth and Moon SHALL shrink to their true size so the comparison is right. The fact sheet SHALL say that the spheres are enlarged.
- **Das Sonnensystem:** the Sun as a glowing sphere with its surface, the orbits of all eight planets, and the planets on them as spheres with their real surfaces, each lit from the side facing the Sun, Saturn with its rings, each labelled with its name. Sun and planets SHALL be drawn much larger than to the scale of the orbits (the planets twice and the Sun one and a half times as large as in the earlier picture; Mercury's orbit is wide enough that Mercury lies wholly clear of the Sun), and the fact sheet SHALL say so. Each name keeps its font size and stays next to its body without covering it. Voyager 1 is shown as a picture of the probe at the edge, beyond Neptune's orbit where the screen leaves room for it and always below the header, twice as large as in the earlier picture, with its name below it.
- **Benachbarte Sternensysteme:** after the emptiness, the Sun as a point and its neighbours up to Sirius at their true distances from the Sun (directions simplified): Alpha Centauri A and B, Proxima Centauri, Barnards Pfeilstern, Luhman 16, WISE 0855-0714, Wolf 359, Lalande 21185 and Sirius, with a ring marking 5 light-years.
- **On the way to the Milky Way:** thousands of real stars from the star catalogue drift apart in depth. No constellation lines are drawn.
- **Die ganze Milchstrasse:** the galaxy seen from above (a reconstruction), with the Scutum-Centaurus, Sagittarius, Orion and Perseus arms and Sagittarius A* marked, and the extra line that the disc is, in proportion, as flat as a CD.
- **Die Lokale Gruppe:** a schematic drawing that fills most of the screen width: the Milky Way, Andromeda, the Triangulum galaxy, the two Magellanic Clouds and many dwarf galaxies inside a dashed boundary, marked in its fact sheet as a schematic drawing and not a picture.
- **Das ganze Universum:** a web of filaments, knots and voids of galaxy clusters (a simulation), with these giant structures and remarkable places marked: the Laniakea supercluster, the Bullet Cluster ("Geschosshaufen"), the Boötes Void, the Hercules–Corona Borealis Great Wall, Webb's First Deep Field, the galaxy JADES-GS-z14-0, the quasar TON 618 and the cosmic microwave background. Their places in the picture are schematic.

#### Scenario: Earth and Moon drawn large enough to see as spheres
- **WHEN** the view rests at "Erde und Mond"
- **THEN** the Earth sphere is drawn about twelve times larger than to scale and the Moon sphere in the true ratio to it (6,371 km : 1,737 km)
- **AND** the distance between them is the true distance
- **AND** the names "Erde" and "Mond" have the same font size as before and are not covered by the spheres
- **AND** the name "Erde" sits centred below the Earth sphere, and neither sphere nor name lies under the header, the distance readout, the scale bar (including its selectable areas) or the stage texts
- **AND** the fact sheet says that the spheres are drawn just over twelve times larger

#### Scenario: Planets into the gap
- **WHEN** the user activates "Planeten in die Lücke" at "Erde und Mond"
- **THEN** the seven other planets glide one after another into the gap between Earth and Moon and almost fill it
- **AND** Earth and Moon shrink to their true size

#### Scenario: Day and night now
- **WHEN** the module opens at 12:00 UTC
- **THEN** the Earth's day side faces the Sun as it does at 12:00 UTC

#### Scenario: The Earth turns
- **WHEN** the view rests at "Die Erde" for 10 seconds and the system does not request reduced motion
- **THEN** the continents have moved eastwards, while the boundary between day and night stays where it is

#### Scenario: Sun, planets and Voyager 1 drawn large enough to see
- **WHEN** the view rests at "Das Sonnensystem"
- **THEN** every planet is drawn twice as large as in the earlier picture, Saturn's rings included, and the Sun one and a half times as large
- **AND** Mercury lies wholly outside the Sun, on a slightly wider orbit than before, Jupiter lies a little further along its orbit than before, and all other orbits and the positions of the other planets on them are unchanged
- **AND** Voyager 1 is drawn twice as large, beyond Neptune's orbit and below the header
- **AND** every body lies wholly inside the area that selects it
- **AND** the names keep their font size, are not covered by their bodies, and are not covered by the header, the distance readout, the scale bar (including its selectable areas) or the stage texts
- **AND** no body lies under the header, the distance readout, the scale bar (including its selectable areas) or the stage texts, except on screens 640–667 px high, where Neptune's orbit is taller than the free space and Neptune and Uranus may reach under the distance readout and the stage texts

#### Scenario: Planets lit by the Sun
- **WHEN** the view rests at "Das Sonnensystem"
- **THEN** every planet is a sphere whose bright side faces the Sun
