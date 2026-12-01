# time-machine Specification

## Purpose

Modul D "Licht als Zeitmaschine": on one page, users learn why every look at the sky is a look into the past, find their own birth star whose light set off about the year they were born, and scroll down a ladder of light ages from the Moon to the oldest light there is, each with what happened on Earth when that light set off.

## Requirements

### Requirement: Module entry
Activating "Eintauchen" for "Licht als Zeitmaschine" on the home screen SHALL open the Modul D experience at its module address in its free-exploration variant. The page SHALL be in the current language (see the localization capability), have the document title "Licht als Zeitmaschine · Die Milchstrasse erleben", start at its top and move keyboard focus to its main heading. It SHALL NOT ask for the user's location. A visible "Zurück zum Himmel" control SHALL return to the home screen at any time.

#### Scenario: Enter from the home screen
- **WHEN** the user selects the "Licht als Zeitmaschine" star and activates "Eintauchen"
- **THEN** Modul D opens with the title "Licht als Zeitmaschine · Die Milchstrasse erleben" and focus on its main heading

#### Scenario: No location request
- **WHEN** the module opens and is used through all its parts
- **THEN** the browser is never asked for the device location

### Requirement: One page with an entry and two parts
The module SHALL be a single page with, from top to bottom, an entry explanation, the part "Dein Geburtsstern" and the part "Die Lichtleiste", each part with its own heading. There SHALL be no scenes, no steps and no buttons to move on. Nothing SHALL move or change unless the user acts.

#### Scenario: Order of the page
- **WHEN** the module opens
- **THEN** the entry explanation comes first, then "Dein Geburtsstern", then "Die Lichtleiste"

#### Scenario: Nothing changes by itself
- **WHEN** the user waits two minutes without any input
- **THEN** nothing on the page has moved and nothing has been announced

### Requirement: Entry explanation for lay people
Before anything else, the page SHALL explain without technical terms why a star is seen as it was and not as it is. It SHALL show, large, „Wenn du einen Stern siehst, siehst du ihn nicht so, wie er jetzt ist. Du siehst ihn so, wie er früher war.“, then that light is fast but needs time for its way (a good second from the Moon, years, centuries or far longer from the stars), so the light arriving in the eye now set off long ago, and then the picture of a letter that was long under way and tells how things were at the sender when it was sent, ending with „Jeder Blick zu den Sternen ist ein Blick in die Vergangenheit.“ The explanation SHALL name no number other than the second from the Moon.

#### Scenario: Entry first
- **WHEN** the module opens
- **THEN** the sentence „Wenn du einen Stern siehst, siehst du ihn nicht so, wie er jetzt ist. Du siehst ihn so, wie er früher war.“ is the first text below the page heading, followed by the explanation and the picture of the letter

### Requirement: Birth star without a birth year
When no birth year is stored on the device, "Dein Geburtsstern" SHALL show „Irgendwo am Himmel gibt es einen Stern, dessen Licht genau so alt ist wie du.“, a labelled field "Dein Geburtsjahr" with a control to find the star, the note „Dein Geburtsjahr bleibt auf diesem Gerät.“, and, marked as an example, Arktur with „Das Licht, das heute von Arktur ankommt, ist um 1990 losgeflogen, kurz nachdem die Mauer gefallen war.“ An invalid entry SHALL be explained at the field with „Bitte ein Jahr zwischen 1900 und <aktuelles Jahr>.“ and SHALL NOT be stored.

#### Scenario: No birth year stored
- **WHEN** the module opens and no birth year is stored
- **THEN** the inviting sentence, the field "Dein Geburtsjahr", the note and the example Arktur are shown, and no birth star is highlighted in the light ladder

#### Scenario: Invalid year
- **WHEN** the user enters "1850" and confirms
- **THEN** the field explains „Bitte ein Jahr zwischen 1900 und 2026.“ (in 2026) and nothing is stored

#### Scenario: Year from Modul A
- **WHEN** the user has given the birth year 1989 in Modul A and opens Modul D
- **THEN** the birth star is shown at once, without asking again

### Requirement: Birth star with a birth year
With a stored birth year, "Dein Geburtsstern" SHALL show, from top to bottom: a picture of the star in its constellation; the star's name, large; the sentence of the birth star; the distance and constellation, smaller ("37 Lichtjahre entfernt · im Sternbild Bootes"); „Dein Geburtsstern wandert mit dir. Mit jedem Geburtstag liegt er ein Lichtjahr weiter draussen.“; „Nächstes Jahr: <Stern>.“ only when next year's birth star is a different star; the birth-year field showing the year, with "Vergessen" beside it; "Bild teilen"; and "Wie genau weiss man das?". Changing the year SHALL update the star at once. "Vergessen" SHALL remove the stored birth year (for Modul A too) and show the part as without a birth year.

#### Scenario: Born 1989
- **WHEN** the birth year 1989 is stored and the current year is 2026
- **THEN** the birth star is Arktur with „Im Jahr deiner Geburt ist ein Lichtstrahl von Arktur aufgebrochen. Heute ist er angekommen.“ and „37 Lichtjahre entfernt · im Sternbild Bootes“

#### Scenario: Next year's star
- **WHEN** the user's birth star changes from this year to the next
- **THEN** „Nächstes Jahr: <Stern>.“ names next year's star; otherwise the line is not shown

#### Scenario: Forget the year
- **WHEN** the user activates "Vergessen"
- **THEN** no birth year is stored any more, the part shows the inviting sentence and the example, and the life line disappears from the light ladder

### Requirement: Choice of the birth star
The birth star SHALL be chosen from these 26 stars, with their light-years and constellations: Sirius 8,6 (Grosser Hund), Prokyon 11,5 (Kleiner Hund), Tau Ceti 11,9 (Walfisch), Atair 16,7 (Adler), Achird 19,4 (Kassiopeia), Wega 25 (Leier), Fomalhaut 25 (Südlicher Fisch), Pollux 34 (Zwillinge), Denebola 36 (Löwe), Arktur 37 (Bootes), Kapella 43 (Fuhrmann), Rasalhague 49 (Schlangenträger), Castor 51 (Zwillinge), Caph 55 (Kassiopeia), Megrez 58 (Grosser Wagen), Aldebaran 65 (Stier), Hamal 66 (Widder), Regulus 79 (Löwe), Merak 80 (Grosser Wagen), Alioth 83 (Grosser Wagen), Mizar 83 (Grosser Wagen), Algol 90 (Perseus), Alpheratz 97 (Andromeda), Ruchbah 99 (Kassiopeia), Alkaid 104 (Grosser Wagen), Dubhe 123 (Grosser Wagen). The age SHALL be the current year minus the birth year. The birth star SHALL be the star whose light-years lie closest to the age; on a tie, a star that "Heute Nacht" also shows SHALL win, then the brighter star.

#### Scenario: Tie between Wega and Fomalhaut
- **WHEN** the user is 25 years old
- **THEN** the birth star is Wega, not Fomalhaut

#### Scenario: Tie between Alioth and Mizar
- **WHEN** the user is 83 years old
- **THEN** the birth star is Alioth

#### Scenario: Oldest users
- **WHEN** the birth year is 1900 and the current year is 2026
- **THEN** the birth star is Dubhe

### Requirement: An honest sentence
The sentence of the birth star SHALL tell truthfully how the star's light relates to the birth year, by the difference between the star's light-years and the age:
- at most 1 year apart: „Im Jahr deiner Geburt ist ein Lichtstrahl von <Stern> aufgebrochen. Heute ist er angekommen.“
- the light is younger than the user: „Das Licht, das heute von <Stern> ankommt, ist losgeflogen, als du <N> Jahre alt warst.“ ("ein Jahr" for N = 1)
- the light is older than the user: „Das Licht, das heute von <Stern> ankommt, ist <N> Jahre vor deiner Geburt losgeflogen. Es war schon zu dir unterwegs, bevor es dich gab.“ ("ein Jahr" for N = 1)
- younger than 8 years: „Dein Licht ist noch unterwegs. Im Jahr <Geburtsjahr + 9> kommt das Licht von Sirius an, das bei deiner Geburt losgeflogen ist.“, with Sirius as the birth star.
N SHALL be the difference rounded to whole years.

#### Scenario: Same year
- **WHEN** the user is 36 years old
- **THEN** the birth star is Denebola with „Im Jahr deiner Geburt ist ein Lichtstrahl von Denebola aufgebrochen. Heute ist er angekommen.“

#### Scenario: Light older than the user
- **WHEN** the user is 31 years old
- **THEN** the birth star is Pollux with „Das Licht, das heute von Pollux ankommt, ist 3 Jahre vor deiner Geburt losgeflogen. Es war schon zu dir unterwegs, bevor es dich gab.“

#### Scenario: Light younger than the user
- **WHEN** the user is 39 years old
- **THEN** the birth star is Arktur with „Das Licht, das heute von Arktur ankommt, ist losgeflogen, als du 2 Jahre alt warst.“

#### Scenario: Child
- **WHEN** the birth year is 2021 and the current year is 2026
- **THEN** the sentence reads „Dein Licht ist noch unterwegs. Im Jahr 2030 kommt das Licht von Sirius an, das bei deiner Geburt losgeflogen ist.“

### Requirement: The light ladder
"Die Lichtleiste" SHALL be a vertical list, read by scrolling, of these stations in this order, each with the time its light was under way, its name, a picture, its sentence and „Als dieses Licht losflog: …“: Mond (1,3 Sekunden), Sonne (8 Minuten 20 Sekunden), Jupiter (ca. 43 Minuten), Voyager 1 (fast 1 Tag), Alpha Centauri (gut 4 Jahre), Sirius (8,6 Jahre), Arktur (37 Jahre), Aldebaran (65 Jahre), Polarstern (ca. 430 Jahre), Rigel (ca. 860 Jahre), Deneb (ca. 2.600 Jahre), h und χ Persei (ca. 7.500 Jahre), Zentrum der Milchstrasse (ca. 26.000 Jahre), Grosse Magellansche Wolke (ca. 160.000 Jahre), Andromedagalaxie (ca. 2,5 Mio. Jahre), JADES-GS-z14-0 (ca. 13,5 Mrd. Jahre), Kosmischer Mikrowellenhintergrund (ca. 13,8 Mrd. Jahre), with the sentences and moments of the concept (for example Zentrum der Milchstrasse: „Dieses Licht ist losgeflogen, als Menschen ihre Hände an Höhlenwände malten.“ / „Mitten in der letzten Eiszeit. In Europa jagen Menschen Mammuts.“). Above the list: „Je weiter du scrollst, desto älter ist das Licht.“ Quiet unit labels SHALL group the stations: Sekunden und Minuten, Tage, Jahre, Jahrhunderte, Jahrtausende, Jahrmillionen, Jahrmilliarden. Stations that cannot be seen from Central Europe (Alpha Centauri, the Large Magellanic Cloud) SHALL say so. The page SHALL end with „Weiter zurück kann niemand sehen.“

#### Scenario: All stations in order
- **WHEN** the user scrolls through the light ladder
- **THEN** the 17 stations appear from the Moon to the cosmic microwave background, each with time, name, picture, sentence and „Als dieses Licht losflog: …“, and the page ends with „Weiter zurück kann niemand sehen.“

### Requirement: Birth star and life line in the ladder
With a stored birth year, the light ladder SHALL highlight the birth star at its place by light time, merged with its station where the birth star is one of the stations (for example Arktur) and inserted as its own entry otherwise, labelled "dein Geburtsstern". A fine line „Dein Leben beginnt · <Geburtsjahr>“ SHALL cross the ladder where the age lies between the light times: every station above it has light that set off after the birth, every station below it before. Without a birth year, neither the highlight nor the line SHALL be shown.

#### Scenario: Born 1989
- **WHEN** the birth year 1989 is stored and the current year is 2026
- **THEN** Arktur is highlighted as "dein Geburtsstern" and „Dein Leben beginnt · 1989“ lies between Arktur and Aldebaran

#### Scenario: Birth star that is not a station
- **WHEN** the user's birth star is Kapella
- **THEN** Kapella appears as its own highlighted entry between Arktur and Aldebaran, at its light time of 43 years

### Requirement: What the sky sees of us
At Arktur, Polarstern and the Andromedagalaxie, a collapsible reversal SHALL tell what someone there would see of the Earth with a giant telescope: at Arktur „Und andersherum: Wer heute auf Arktur stünde und mit einem riesigen Fernrohr zur Erde schaute, sähe die Erde von <aktuelles Jahr − 37>.“, at the Polarstern the Earth around 1600, at the Andromeda galaxy „… sähe keine Menschen. Nur die ersten, die Steine bearbeiten.“ The reversals SHALL be closed when the page opens.

#### Scenario: Reversal at Arktur
- **WHEN** the current year is 2026 and the user opens the reversal at Arktur
- **THEN** it reads „Und andersherum: Wer heute auf Arktur stünde und mit einem riesigen Fernrohr zur Erde schaute, sähe die Erde von 1989.“

### Requirement: Pictures
The pictures SHALL be calm and dark. Stars, the Moon, the Sun, Jupiter, the double cluster h und χ Persei and the galactic centre SHALL be drawn on the device as points or glows in their colour. Voyager 1, the Large Magellanic Cloud, the Andromeda galaxy, JADES-GS-z14-0 and the cosmic microwave background SHALL use the same photos as Modul A, each with a small credit line naming its source and licence, and SHALL load only when scrolled near. The birth star SHALL be drawn in its constellation as a line figure with a soft, warm glow on the star. Every picture SHALL have a text alternative that says what can be seen.

#### Scenario: Same photo as in Modul A
- **WHEN** the user scrolls to the Andromeda galaxy
- **THEN** its station shows Modul A's photo of Andromeda with its credit line

#### Scenario: Constellation of the birth star
- **WHEN** the birth star is Arktur
- **THEN** the picture shows the figure of Bootes with Arktur glowing, and its text alternative names Bootes and Arktur

### Requirement: Fact sheet
The module SHALL offer one „Wie genau weiss man das?“ for both parts, directly below "Bild teilen" in "Dein Geburtsstern" (in the main journey as an icon there); the light ladder SHALL have no opener of its own. Its sheet SHALL first explain what a light-year is (about 9,46 trillion km, so a star 37 light-years away sends light that is 37 years old), how near stars are measured by parallax (with the picture of a thumb that jumps when one eye is closed) and that Gaia measured almost two billion stars, why the module says "ungefähr" and uses the birth year only, and that light is the fastest messenger there is, and then, for the light ladder, that some distances are uncertain (Deneb about 1.500 to 2.600, Polarstern about 320 to 450 light-years) and the ladder shows the usual value, that naked-eye stars have practically never gone out since their light set off, that the times on Earth are rounded textbook values, that the galactic centre lies behind dense dust so its visible light does not reach us, that for the farthest places the ladder shows the light's travel time and they are much farther away today, and that Voyager 1 is no star but shows how slow everything made by people is.

#### Scenario: Fact sheet of the light ladder
- **WHEN** the user opens „Wie genau weiss man das?“ below "Bild teilen"
- **THEN** it explains parallax and Gaia, and it names the uncertain distances of Deneb and Polarstern and explains that naked-eye stars have practically never gone out

### Requirement: Stands on its own
The module SHALL contain no links to other modules, and no other module SHALL link to it; it SHALL be reached from the home screen and, later, the guided journey only. It SHALL show no reference to "Heute Nacht" and no field for a year other than the birth year.

#### Scenario: No links to other modules
- **WHEN** the user goes through every part of the page, with every fact sheet and reversal open
- **THEN** the only links leave to the home screen and to the settings

### Requirement: Two variants
The module SHALL support two variants:
- **Freies Erkunden** (used at the module address): everything described above.
- **Hauptreise** (for embedding in the later guided journey): a short entry („Wenn du einen Stern siehst, …“ and two sentences), the birth year asked and skippable (without a year Arktur stands as the example), the birth star in a compact form, and only the stations Sonne, the birth star (or Arktur), Zentrum der Milchstrasse and Andromedagalaxie; the fact sheet collapsed to a small control; no outlook, no sharing, no reversals. At the end it SHALL show „Und manches Licht kommt nie bei uns an. Der Staub schluckt es.“ and "Weiter", which only signals completion to the embedding journey.

#### Scenario: Main-journey variant
- **WHEN** the module runs in the main-journey variant without a birth year
- **THEN** it shows four stations with Arktur as the example, and "Bild teilen" is not offered

#### Scenario: Completion signalled
- **WHEN** the user activates "Weiter" in the main-journey variant
- **THEN** the module signals completion to the embedding journey and navigates nowhere by itself

### Requirement: Completion marks the module explored
Showing a birth star for a stored birth year, or scrolling the light ladder until the Andromeda galaxy is in view, SHALL mark the module as explored, so the home screen shows its star in the explored style.

#### Scenario: Explored by the birth star
- **WHEN** the user enters a valid birth year and goes back to the home screen
- **THEN** the "Licht als Zeitmaschine" star is shown in the explored style

#### Scenario: Explored by scrolling
- **WHEN** the user without a birth year scrolls until the Andromeda galaxy is in view and goes back
- **THEN** the "Licht als Zeitmaschine" star is shown in the explored style

#### Scenario: Not yet explored
- **WHEN** the user only reads the entry and goes back
- **THEN** the module is not marked as explored

### Requirement: Haptics and silence
The module SHALL NOT play any sound and SHALL NOT read any text aloud. On devices that support vibration and with vibration switched on (the setting shared with the other modules), it SHALL give one short pulse when a birth star appears after the user has entered a year, and one when the life line passes the middle of the screen (once per visit), and no other vibration.

#### Scenario: Pulse for the birth star
- **WHEN** the user enters a valid birth year on a device with vibration on
- **THEN** exactly one short pulse is triggered

#### Scenario: Vibration off
- **WHEN** vibration is switched off and the user enters a birth year and scrolls past the life line
- **THEN** no pulse is triggered

### Requirement: Reduced motion
When the system requests reduced motion, the glow of the birth star SHALL be still and nothing SHALL fade in.

#### Scenario: Still glow
- **WHEN** reduced motion is requested and a birth star is shown
- **THEN** its glow does not pulse and no element fades in

### Requirement: Accessibility
The module SHALL meet WCAG 2.1 AA and report zero automated accessibility (axe) violations, with and without a birth year and with a fact sheet open, in day and night mode. The birth-year field SHALL have a visible label and its error SHALL be tied to it. The sentence of the birth star SHALL be announced once when it appears or changes. The light ladder SHALL be an ordered list with a heading per station; the unit labels and the scale line SHALL be hidden from assistive technology; the life line SHALL be readable as an entry of the list. Controls SHALL have visible focus indicators and touch targets of at least 44 × 44 CSS px; text SHALL keep a contrast ratio of at least 4.5:1.

#### Scenario: Automated check
- **WHEN** an axe scan runs on the page without a birth year, with the birth year 1989, and with the fact sheet of "Die Lichtleiste" open
- **THEN** it reports zero violations

#### Scenario: Keyboard only
- **WHEN** a keyboard user types a birth year into the field and presses Enter
- **THEN** the birth star appears and its sentence is announced once

### Requirement: Responsive layout
The module SHALL work from 320 px wide phones to desktop screens without horizontal scrolling and with nothing cut off. On phones and upright tablets the entry, "Dein Geburtsstern" and "Die Lichtleiste" SHALL follow one another. On wide screens (and tablets held sideways) the entry SHALL span the width, with "Dein Geburtsstern" in a left column that stays in view while the light ladder scrolls on the right. A left column taller than the window SHALL first scroll with the page until its end is visible and stay in view from then on.

#### Scenario: Small phone
- **WHEN** the module is shown at 320 × 640 px
- **THEN** there is no horizontal scrolling and every station's texts and picture are fully visible

#### Scenario: Desktop
- **WHEN** the module is shown at 1440 × 900 px and the user scrolls the light ladder
- **THEN** "Dein Geburtsstern" stays in view on the left

### Requirement: Privacy and loading
The module SHALL work without an account and SHALL NOT load resources from third-party servers. The birth year SHALL be kept only on the device and SHALL NOT leave it.

#### Scenario: No third-party requests
- **WHEN** the user enters a birth year and scrolls through all stations
- **THEN** every requested resource comes from the application's own origin
