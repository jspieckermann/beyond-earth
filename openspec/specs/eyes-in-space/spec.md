# eyes-in-space Specification

## Purpose

Modul F "Die Augen im All": a gallery of the most impressive pictures of the Hubble and James Webb space telescopes, where the picture is the module. Users meet both telescopes together on one start page and then page through one gallery of 20 pictures, ten of each telescope, from near to far, each filling the screen.

## Requirements

### Requirement: Module entry
Activating "Eintauchen" for "Die Augen im All" on the home screen SHALL open Modul F at `/module/augen-im-all`, always with the start (see "The start"). The module SHALL be in the current language (see the localization capability) and have the document title "Die Augen im All · Die Milchstrasse erleben". On entry, keyboard focus SHALL move to the module's main heading. It SHALL NOT ask for the user's location. A visible "Zurück zum Himmel" control SHALL return to the home screen from every part of the module, and the settings control SHALL stay in the top-right corner.

#### Scenario: Enter from the home screen
- **WHEN** the user selects the "Die Augen im All" star and activates "Eintauchen"
- **THEN** Modul F opens at `/module/augen-im-all` with the start, the title "Die Augen im All · Die Milchstrasse erleben" and focus on its main heading

#### Scenario: Back to the sky
- **WHEN** the user activates "Zurück zum Himmel" on any picture of the gallery
- **THEN** the home screen is shown

#### Scenario: No location request
- **WHEN** the module is used through all its parts
- **THEN** the browser is never asked for the device location

### Requirement: Addresses
Every part of the module SHALL have an address of its own:

| Part | Address |
| --- | --- |
| The start | `/module/augen-im-all` |
| Picture 1 to 20 | `/module/augen-im-all/1` … `/module/augen-im-all/20` |
| A comparison | the address of the picture it was opened from, followed by `/vergleich` |

Every change of picture SHALL lead to the picture's address, so that the browser's back navigation shows the part shown before, and opening an address SHALL show exactly that part. An unknown address within the module, including the earlier addresses with a telescope such as `/module/augen-im-all/hubble/5`, and `/vergleich` after a picture without a comparison, SHALL show the start at `/module/augen-im-all`. The module SHALL NOT remember the last picture: opening `/module/augen-im-all` SHALL always show the start.

#### Scenario: Shared link
- **WHEN** the user opens `/module/augen-im-all/18`
- **THEN** picture 18, "Stephans Quintett", is shown

#### Scenario: Back navigation
- **WHEN** the user pages from picture 3 to picture 4 and uses the browser's back navigation
- **THEN** picture 3 is shown at `/module/augen-im-all/3`

#### Scenario: Unknown address
- **WHEN** the user opens `/module/augen-im-all/21`, `/module/augen-im-all/3/vergleich` or `/module/augen-im-all/hubble/5`
- **THEN** the start is shown at `/module/augen-im-all`

#### Scenario: Always starts with the start
- **WHEN** the user has been in the gallery, returned to the sky and activates "Eintauchen" again
- **THEN** the start is shown

### Requirement: The start
The start SHALL introduce both telescopes together on one page; there SHALL be no choice between them. It SHALL show, in this order:
- the module's title as the main heading;
- one short text about both: „Zwei Teleskope schauen für uns ins All. Hubble kreist seit 1990 um die Erde und sieht ungefähr, was unsere Augen sähen, wären sie gross genug. Webb steht seit 2021 weit draussen und sieht Wärme: durch den Staub hindurch und bis zu den ersten Galaxien. Hier zeigen beide je zehn Bilder, von nah nach fern.“;
- side by side, also on phones, a photo of each telescope in frames of the same size, each with its name („Hubble“, „James Webb“), „seit 1990“ or „seit 2021“, and its credit;
- a table that sets both against each other, with a column for Hubble and one for Webb of equal width, each in its own colour, and the rows „Im All seit“, „Spiegel“, „Licht“, „Ort“ and „Betrieben von“. Each value SHALL also be drawn, hidden from screen readers: the year large; both mirrors in one scale with a person of 1.8 m; the light on one spectrum from ultraviolet to mid infrared with the telescope's range lit and an eye at the visible band; the place on one line from the Earth past the Moon to Webb; the agencies as badges. A note below the table SHALL say what the drawings show;
- „Mehr über die beiden“, which opens the fact sheet with both stories and both fact tables (see "The telescopes in the sheet");
- „Zu den 20 Bildern“, which opens picture 1. It SHALL stay within the screen at its bottom edge while the page scrolls.

The right arrow key SHALL also open picture 1. A telescope photo that is an illustration and not a photo SHALL say „Illustration“ in its credit. The telescope photos SHALL show no recognisable people.

#### Scenario: Both telescopes on one page
- **WHEN** the start is shown at 320 × 640, 390 × 844 or 1440 × 900 px
- **THEN** both telescope photos stand side by side at the same height, the table compares Hubble and Webb, „Zu den 20 Bildern“ is visible, and there is no control to choose a telescope

#### Scenario: On to the pictures
- **WHEN** the user activates „Zu den 20 Bildern“ or presses the right arrow key
- **THEN** picture 1, "Jupiter", is shown at `/module/augen-im-all/1` with focus on its name

### Requirement: The telescopes in the sheet
„Mehr über die beiden“ on the start SHALL open the fact sheet with, for each telescope, its name, its story in a few sentences and its fact table:
- **Hubble:** „Seit dem 24. April 1990 kreist Hubble um die Erde, einmal alle 95 Minuten. Zuerst sah es unscharf: Sein Spiegel war um ein Fünfzigstel einer Haaresbreite falsch geschliffen. 1993 setzten Astronauten ihm eine Brille auf. Fünfmal kamen sie und reparierten es, zuletzt 2009. Seitdem schaut es weiter, viel länger als geplant.“
- **James Webb:** „Von der ersten Idee bis zum Start vergingen fast 25 Jahre. Am 25. Dezember 2021 flog Webb los, zusammengefaltet, denn sein Spiegel aus 18 goldenen Waben ist 6,5 Meter breit, zu gross für jede Rakete. Im All entfaltete er sich, dazu ein Sonnenschild so gross wie ein Tennisplatz. Nun steht Webb 1,5 Millionen Kilometer von uns entfernt, kälter als minus 230 Grad. Kein Astronaut kann ihn dort reparieren.“

Each fact table SHALL have the rows "Betrieben von", "Benannt nach", "Spiegel", "Ort", "Licht", "Start" and "Besonderes", with the values of the concept.

#### Scenario: Both stories
- **WHEN** the user activates „Mehr über die beiden“ on the start
- **THEN** the sheet tells Hubble's story starting „Seit dem 24. April 1990 kreist Hubble um die Erde“ and Webb's story, each with its fact table, and Webb's table names NASA, ESA and CSA as operators, the mirror of 6,5 Metern with 18 segments and the launch on 25 December 2021

### Requirement: The gallery
The gallery SHALL have exactly 20 pictures, ten of each telescope, ordered from near to far with both telescopes mixed, with the names, sentences, distances, years and facts of the concept. Where both telescopes show the same place, Hubble's picture SHALL come first:

| No. | Picture | Telescope |
| --- | --- | --- |
| 1 | Jupiter | Webb |
| 2 | Rho Ophiuchi | Webb |
| 3 | Pferdekopfnebel im Infrarot | Hubble |
| 4 | Südlicher Ringnebel | Webb |
| 5 | Katzenaugennebel | Hubble |
| 6 | Krebsnebel | Hubble |
| 7 | Krebsnebel | Webb |
| 8 | Säulen der Schöpfung | Hubble |
| 9 | Säulen der Schöpfung | Webb |
| 10 | Blasennebel | Hubble |
| 11 | Mystic Mountain im Carinanebel | Hubble |
| 12 | Kosmische Klippen im Carinanebel | Webb |
| 13 | Cassiopeia A | Webb |
| 14 | Lichtecho von V838 Monocerotis | Hubble |
| 15 | Whirlpool-Galaxie | Hubble |
| 16 | Antennengalaxien | Hubble |
| 17 | Stephans Quintett | Webb |
| 18 | Wagenradgalaxie | Webb |
| 19 | Hubble Ultra Deep Field | Hubble |
| 20 | Webbs erstes tiefes Feld | Webb |

The pictures SHALL suit the fixed place of the text (see "The picture first"): close to square, between about 4 : 5 and 7 : 4, so that each fills most of its area on every screen; Webb's Säulen der Schöpfung SHALL be cut to 4 : 5 from its tall original. A picture whose licence or credit cannot be confirmed on its official page SHALL be replaced by another picture of the same telescope from those pages, keeping the order from near to far.

#### Scenario: Order of the gallery
- **WHEN** the user pages through the gallery from picture 1 to the end
- **THEN** the 20 pictures appear in the order of the table, ten of Hubble and ten of Webb, ending with "Webbs erstes tiefes Feld"

### Requirement: Text for the picture
Each gallery picture SHALL show exactly three parts: its name, large; one or two sentences on what one sees; and one small line with the telescope, the distance and the year, for example „Hubble · ca. 6.500 Lichtjahre · 2014“. The telescope SHALL be named only there, briefly and quietly. Below them SHALL stand, small, „Wie genau weiss man das?“ and, where the picture has a comparison, „Mit Webb vergleichen“ or „Mit Hubble vergleichen“. The credit SHALL stand small beside or below them.

#### Scenario: Text of a picture
- **WHEN** picture 6 is shown
- **THEN** it shows "Krebsnebel", „Die Trümmer eines Sterns, dessen Explosion Menschen im Jahr 1054 sahen, wochenlang sogar am Tag.“, the line „Hubble · ca. 6.500 Lichtjahre · 2005“, „Wie genau weiss man das?“ and „Mit Webb vergleichen“

#### Scenario: No comparison offered
- **WHEN** picture 5 is shown
- **THEN** no comparison control is shown

### Requirement: The picture first
Every picture SHALL be shown on black as large as it fits into its area and SHALL NOT be cropped. The text of the picture SHALL have one place per screen, the same for every picture, and SHALL never lie on the picture: on a screen wider than tall in a column at the left, with the picture area to its right; on an upright screen in a band below the picture area. The name of every picture SHALL stand at the same height, where the tallest text of all pictures needs to start, so that nothing moves while paging. The arrows SHALL stand halfway down the picture area. There SHALL be no boxes, thumbnails or header bars. Should a text not fit its place (very small screens, large fonts), it SHALL scroll there; the picture area SHALL keep at least a third of the height of an upright screen. Apart from the pictures, everything SHALL be white or grey on black.

#### Scenario: Never cropped
- **WHEN** any gallery picture is shown at 320 × 640, 390 × 844, 834 × 1194 or 1440 × 900 px
- **THEN** the whole picture is visible

#### Scenario: Text in one place
- **WHEN** the user pages through all 20 pictures at 390 × 844 px, and again at 1440 × 900 px
- **THEN** the name stands at the same place on every picture, below the picture at 390 × 844 px and left of it at 1440 × 900 px, and the text never overlaps the picture

### Requirement: The text stays
The text of a picture and the controls SHALL always stay visible. There SHALL be no control that hides them, and a tap or click on the picture or a key press SHALL NOT hide them. Only while the picture is zoomed in SHALL the controls be hidden, and they SHALL come back when the picture is zoomed fully out.

#### Scenario: A tap hides nothing
- **WHEN** the user taps or clicks the picture
- **THEN** the text and the controls stay visible, and there is no switch to hide them

### Requirement: Zoom
The user SHALL be able to zoom each picture up to four times its fitted size, with two fingers, a double tap, the mouse wheel or a trackpad pinch, and the plus and minus keys. Two fingers SHALL zoom the picture wherever on the gallery they touch, also on its text, and SHALL never zoom the page; a pinch with two fingers or on a trackpad SHALL follow the fingers smoothly. While zoomed, dragging or swiping SHALL move the picture and the arrow keys SHALL move it a step, but the picture SHALL never be moved beyond its edges. A double tap while zoomed or the Escape key SHALL return to the whole picture. Changing the picture SHALL show the new one whole. A zoomed picture SHALL stay sharp at four times on phones (see "Loading").

#### Scenario: Zoom and return
- **WHEN** the user presses the plus key three times and then Escape
- **THEN** the picture is shown larger, the controls are hidden, and after Escape the whole picture and the controls are shown again

#### Scenario: Pinch on the text
- **WHEN** the user spreads two fingers on the text of a picture on a phone
- **THEN** the picture zooms, the page does not, and the controls stay shown until the picture is zoomed

#### Scenario: Upper limit
- **WHEN** the user keeps zooming in
- **THEN** the picture stops growing at four times its fitted size

#### Scenario: New picture starts whole
- **WHEN** the user zooms into picture 14, returns to the whole view and pages on
- **THEN** picture 15 is shown whole

### Requirement: Paging
The user SHALL page with a horizontal swipe, with two quiet arrow controls at the left and right edges („Vorheriges Bild“, „Nächstes Bild“), and with the left and right arrow keys while the picture is not zoomed. A fine progress bar at the bottom edge SHALL show the position, with the text „4 / 20“. On picture 1 the left arrow SHALL read „Zum Anfang“ and, like a swipe or the left arrow key, lead back to the start. Picture 20 SHALL have no next picture. Nothing SHALL move on without the user's action; there SHALL be no timer and no automatic paging.

#### Scenario: Next picture
- **WHEN** picture 5 is shown and the user activates „Nächstes Bild“
- **THEN** picture 6 is shown and the progress bar reads „6 / 20“

#### Scenario: Back to the start
- **WHEN** picture 1 is shown and the user activates „Zum Anfang“
- **THEN** the start is shown at `/module/augen-im-all`

#### Scenario: The end
- **WHEN** picture 20 is shown
- **THEN** there is no „Nächstes Bild“, and the right arrow key leaves picture 20 shown

#### Scenario: No automatic advance
- **WHEN** the user waits two minutes on a picture without input
- **THEN** the same picture is still shown

### Requirement: Fact sheet
„Wie genau weiss man das?“ SHALL open a sheet that lies semi-transparent over the lower half of the screen, so that the picture stays visible above it. For a gallery picture it SHALL name the instrument, what the colours mean and one more fact from the concept, and it SHALL offer „Bild teilen“. On each telescope's first picture of the gallery (Webb: picture 1, Hubble: picture 3) the sheet SHALL first explain the colours once:
- **Hubble:** that many pictures come close to what a giant eye would see, but every colour stands for a filter, and sometimes the colours show gases the eye cannot tell apart;
- **Webb:** that infrared is invisible to the eye and is translated, the shortest infrared into blue and the longest into red, bright meaning "a lot of this light".

The sheet SHALL close with its close control or Escape, returning focus to the control that opened it.

#### Scenario: Facts of a picture
- **WHEN** the user opens „Wie genau weiss man das?“ on picture 10, "Blasennebel"
- **THEN** the sheet names the camera WFC3, says that the star is about 45 times as heavy as the Sun, and offers „Bild teilen“

#### Scenario: Colours explained
- **WHEN** the user opens „Wie genau weiss man das?“ on picture 1, Webb's Jupiter
- **THEN** the sheet explains that infrared is translated, the shortest into blue and the longest into red

### Requirement: Two eyes, one place
For the Krebsnebel (pictures 6 and 7) and the Säulen der Schöpfung (pictures 8 and 9), „Mit Webb vergleichen“ or „Mit Hubble vergleichen“ SHALL open a comparison. It SHALL lay both pictures exactly on top of each other, edge to edge like the gallery, with Hubble on the left and Webb on the right of a vertical line that the user can drag. The line SHALL start in the middle. At the top SHALL stand, small, „Hubble · sichtbares Licht“ and „Webb · Infrarot“, and below only one sentence: for the pillars „Wo Hubble Staub sieht, sieht Webb die Sterne darin.“, for the Crab Nebula a sentence of the same kind. Both credits SHALL be shown. „Schliessen“ or Escape SHALL lead back to the picture the comparison was opened from.

#### Scenario: Open and close a comparison
- **WHEN** picture 9 is shown, the user activates „Mit Hubble vergleichen“ and then „Schliessen“
- **THEN** the comparison opens at `/module/augen-im-all/9/vergleich` with both pictures and the line in the middle, and „Schliessen“ shows picture 9 again

#### Scenario: Pictures match
- **WHEN** the user drags the line from the left to the right edge in the comparison of the pillars
- **THEN** the pillars stay at the same place on the screen in both pictures

### Requirement: Sharing a picture
„Bild teilen“ SHALL open the share-card preview with the card "Teleskopbild" for the shown picture (see the share-cards capability). The address of every picture SHALL be usable as a link to it.

#### Scenario: Share a picture
- **WHEN** the user activates „Bild teilen“ in the fact sheet of picture 8
- **THEN** the preview shows the card with the Säulen der Schöpfung, its name, sentence and credit

### Requirement: Credits and image rights
Every picture SHALL come from the official pages of NASA, STScI, ESA/Hubble or ESA/Webb, and SHALL show its credit word for word as the source gives it, for example „NASA, ESA, CSA, STScI“, together with its licence where the licence asks for it (CC BY 4.0). The module SHALL NOT show the logos of NASA or ESA and SHALL NOT suggest that they stand behind the application.

#### Scenario: Credit on every picture
- **WHEN** the user pages through the gallery
- **THEN** every picture shows a credit at the bottom right, and every ESA/Hubble or ESA/Webb picture names CC BY 4.0

### Requirement: Completion marks the module explored
Reaching picture 3 of the gallery SHALL mark the module as explored, so the home screen shows its star in the explored style.

#### Scenario: Explored by paging
- **WHEN** the user pages to picture 3 and returns to the home screen
- **THEN** the "Die Augen im All" star is shown in the explored style

#### Scenario: Not yet explored
- **WHEN** the user only looks at the start and the pictures up to picture 2 and returns
- **THEN** the module is not marked as explored

### Requirement: Silence
The module SHALL NOT play any sound, SHALL NOT read any text aloud and SHALL NOT vibrate.

#### Scenario: No vibration
- **WHEN** vibration is switched on and the user pages, zooms and compares
- **THEN** no vibration is triggered

### Requirement: Reduced motion
When the system requests reduced motion, pictures SHALL change at once, without sliding or cross-fading. Zooming and moving the picture SHALL stay possible.

#### Scenario: Instant change
- **WHEN** reduced motion is requested and the user activates „Nächstes Bild“
- **THEN** the next picture replaces the current one at once

### Requirement: Night mode
In night mode the pictures SHALL be tinted red and dimmed like every picture of the application, and the texts on them SHALL keep a contrast ratio of at least 4.5:1.

#### Scenario: Night mode
- **WHEN** night mode is on and a gallery picture is shown
- **THEN** the picture is tinted red and the text of the picture is readable with at least 4.5:1

### Requirement: Accessibility
The module SHALL meet WCAG 2.1 AA. It SHALL report zero automated accessibility (axe) violations on the start with and without its sheet, a gallery picture, a gallery picture with the fact sheet open and a comparison, in day and night mode and in English. Every picture SHALL have a text alternative in both languages that says what can be seen, not only its name. When the picture changes, „Bild 6 von 20: Krebsnebel, Hubble“ and then the picture's sentence SHALL be announced once. The table on the start SHALL name its columns and rows for screen readers. Paging, zooming and comparing SHALL work with the keyboard; in the comparison the line SHALL be a slider with a label whose arrow keys move it. Controls SHALL have visible focus indicators and touch targets of at least 44 × 44 CSS px. Swiping SHALL only be an additional way.

#### Scenario: Announcement on paging
- **WHEN** picture 5 is shown and the user presses the right arrow key
- **THEN** „Bild 6 von 20: Krebsnebel, Hubble“ and its sentence are announced once

#### Scenario: Text alternative
- **WHEN** picture 8 is shown
- **THEN** its text alternative describes three dark pillars of dust in a blue-green sky with reddish tips

#### Scenario: Comparison by keyboard
- **WHEN** a keyboard user focuses the line of a comparison and presses the right arrow key
- **THEN** the line moves to the right and more of Hubble's picture is shown

#### Scenario: Automated check
- **WHEN** an axe scan runs on the start with and without its sheet, picture 1, picture 9 with and without the fact sheet, and its comparison, in day and night mode and in English
- **THEN** it reports zero violations

### Requirement: Responsive layout
The module SHALL work from 320 px wide phones to desktop screens without horizontal scrolling. On phones the controls SHALL be compact: "Zurück zum Himmel" SHALL show only its arrow (keeping its accessible name), and the edge arrows SHALL be smaller while keeping their touch targets. The text of the picture, the credit, the progress bar and the edge arrows SHALL NOT overlap each other.

#### Scenario: Small phone
- **WHEN** a gallery picture is shown at 320 × 640 px
- **THEN** there is no horizontal scrolling, "Zurück zum Himmel" shows only its arrow, and no controls or texts overlap

### Requirement: Privacy and loading
The module SHALL work without an account and SHALL NOT load resources from third-party servers; all pictures SHALL be bundled with the application. Only the shown picture and the next one SHALL be loaded, in a size that fits the screen; the largest size (2560 px on the long side, or the original's own size where it is smaller) SHALL be loaded only when the user zooms in. The module SHALL store only its explored state on the device and SHALL NOT read or store personal data such as the birth year.

#### Scenario: No third-party requests
- **WHEN** the user pages through the gallery and opens both comparisons
- **THEN** every requested resource comes from the application's own origin

#### Scenario: Only what is needed
- **WHEN** picture 6 is shown at 390 × 844 px without zooming
- **THEN** only the pictures 6 and 7 are requested from the gallery, none in the largest size
