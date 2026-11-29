## 1. Route and skeleton

- [x] 1.1 Add the dedicated lazy route `module/zeitmaschine` (title "Licht als Zeitmaschine · Die Milchstrasse erleben") before `module/:slug`; verify the routing unit test resolves it to the new page while `das-unsichtbare` and `sterne-zaehlen` still resolve to the placeholder
- [x] 1.2 Create `TimeMachinePage` (variant `freies-erkunden`) and the embeddable `TimeMachine` (input `variant`, output `completed`) with the page header ("Zurück zum Himmel", heading "Licht als Zeitmaschine", settings link), focus on the heading on entry, and the entry explanation; verify component tests for focus, back link, the entry sentence as first text and the order entry → "Dein Geburtsstern" → "Die Lichtleiste"
- [x] 1.3 Update the home-screen e2e for the modified "Placeholder destinations" requirement ("Eintauchen" on "Licht als Zeitmaschine" opens Modul D, "Das Unsichtbare" is still a placeholder); verify `npm run e2e -- home` passes

## 2. Data and pure engine

- [x] 2.1 Write `data/birth-stars.ts` (26 stars with light-years, constellation, figure id, magnitude, `inTonight`); verify a unit test that the list matches the spec's table and is sorted by distance
- [x] 2.2 Write `data/stations.ts` (17 stations with years, time label, unit group, name, sentence, moment, picture spec, visibility note, reversal) from the concept; verify unit tests that the stations are sorted, unit groups are contiguous and in the spec's order, every station has all texts, and Alpha Centauri and the Large Magellanic Cloud carry the note that they cannot be seen from Central Europe
- [x] 2.3 Implement `engine/light.ts` (`ageIn`, `birthStarFor` with tie-breaking, `relation`, `birthSentence`, `cardSentence`, `nextYearStar`, `lifeLineIndex`, `reversalYear`); verify unit tests at 2026: 1989 → Arktur "Im Jahr deiner Geburt …", age 25 → Wega, 83 → Alioth, 1900 → Dubhe, 31 → Pollux "3 Jahre vor deiner Geburt", 36 → Denebola, 39 → Arktur "als du 2 Jahre alt warst", a one-year difference uses "ein Jahr", 2021 → Sirius arriving 2030, the life line for 1989 between Arktur and Aldebaran, the Arktur reversal year 1989, and that no card sentence contains the year or the age
- [x] 2.4 Write `data/facts.ts` with the two fact sheets of the spec; verify a unit test that the light-ladder sheet names Deneb's and Polarstern's ranges and the sheet of the birth star mentions parallax, Gaia and "ungefähr"

## 3. Pictures

- [x] 3.1 Write `data/figures.ts` (one line figure per constellation of the birth stars, reusing positions from `tonight/data/stars.ts` by id and adding the missing stars) and `engine/sky.ts` (gnomonic projection fitted into a 0–1 box); verify unit tests that every birth star belongs to a figure, every line references known stars and every projected point lies inside the box
- [x] 3.2 Build `StarFigure` (lines, stars by magnitude, the birth star with a warm glow, still under reduced motion, text alternative naming constellation and star); verify component tests for Bootes/Arktur and the alternative text
- [x] 3.3 Build `StationPicture` (SVG glows for stars, Moon, Sun, Jupiter, h und χ Persei, galactic centre and microwave background; Modul A photos with credit line and lazy loading for Voyager 1, LMC, Andromeda, JADES-GS-z14-0, microwave background); verify component tests that Andromeda shows Modul A's photo and credit and every picture has a text alternative

## 4. Dein Geburtsstern

- [x] 4.1 Build the part without a birth year (inviting sentence, labelled field "Dein Geburtsjahr" with "Stern finden", note, example Arktur) with Signal Forms validation and the error „Bitte ein Jahr zwischen 1900 und <Jahr>.“; verify component tests for the example, the error for 1850 and that nothing is stored
- [x] 4.2 Build the part with a birth year (figure, name, sentence, distance and constellation, outlook, „Nächstes Jahr: …“ only when it changes, field with "Vergessen", "Bild teilen", fact opener); verify component tests for 1989, a case with and without a next-year line, and that "Vergessen" clears `BirthYear` and shows the example again
- [x] 4.3 Announce the birth-star sentence once in a polite live region when it appears or changes after a submit, not on load and not while typing; verify component tests
- [x] 4.4 Add the card kind `geburtsstern` to `ShareCard` (text, file name `geburtsstern-<stern>.png`, picture from the `StarFigure` SVG) and open `ShareCardDialog` from "Bild teilen"; verify unit tests for the card text of each relation, the file name and that it contains neither year nor age

## 5. Die Lichtleiste

- [x] 5.1 Build `LightLadder` as an ordered list with a heading per station, the intro line, hidden unit labels and scale line, and the end line „Weiter zurück kann niemand sehen.“; verify component tests for the 17 stations in order and the end line
- [x] 5.2 Highlight the birth star (merged with its station or inserted at its light time) and render the life line „Dein Leben beginnt · <Jahr>“ as a list entry at `lifeLineIndex`; none without a birth year; verify component tests for 1989 (Arktur merged, line before Aldebaran), Kapella inserted between Arktur and Aldebaran, and no line without a year
- [x] 5.3 Add the collapsible reversals at Arktur, Polarstern and Andromeda, closed on open, with `aria-expanded`; verify component tests for the Arktur text in 2026 and the closed default

## 6. Completion, haptics and the fact sheets

- [x] 6.1 Mark module `D` explored on a valid submitted birth year, on load with a stored year once the star is shown, and when the Andromeda station comes into view (IntersectionObserver); verify component tests with a mocked observer and that reading only the entry does not mark it
- [x] 6.2 Pulse once when a birth star appears after a submit and once per visit when the life line crosses the middle of the screen, through `Haptics`; verify component tests with vibration on (one pulse each) and off (none)
- [x] 6.3 Open the one fact sheet from "Wie genau weiss man das?" below "Bild teilen" with focus return; verify component tests

## 7. Variants

- [x] 7.1 Implement the `hauptreise` variant (short entry, field with "Überspringen", compact birth star or Arktur, four stations, no outlook/share/reversals, fact icon, closing line and "Weiter" emitting `completed`); verify component tests for the stations without and with a birth year and the output

## 8. Layout and quality

- [x] 8.1 Lay out phone/tablet in one column and desktop with the entry spanning the width, "Dein Geburtsstern" sticky on the left and the ladder on the right; verify e2e at 320 × 640 (no horizontal scrolling, station texts and pictures visible), 390 × 844 and 1440 × 900 (birth star stays in view while scrolling)
- [x] 8.2 Check standing alone: no links to other module addresses on the page and none pointing to `zeitmaschine` from other modules; verify an e2e that collects all links with every fact sheet and reversal open, and a unit test over all module data
- [x] 8.3 Write `e2e/time-machine.e2e.ts`: entry from the home screen with title and focus, birth year 1989 → Arktur and life line, explored star after going back, scrolling to Andromeda marks explored, no location request, only same-origin requests, axe with zero violations without a year, with 1989, with the light-ladder sheet open and in night mode; verify `npm run e2e -- time-machine` passes on phone, tablet and desktop
- [x] 8.4 Run `npm run lint`, `npm run test:coverage` (≥ 85 % lines) and `npm run build`; verify all pass and the module is its own lazy chunk
