## Context

The app is Angular 22 (standalone components, signals, `@Service`, Signal Forms), Vitest + jsdom, Playwright + axe, with the night-sky tokens of `src/styles.css`. Modul A (`outward-journey/`), B (`light-speed-journey/`) and C (`galactic-year/`) have dedicated lazy routes; "Licht als Zeitmaschine" (letter `D`, slug `zeitmaschine`) still goes through the generic `module/:slug` placeholder route. Nothing links to it any more: Modul A's branch from "Die Lokale Gruppe" was removed on 27 Nov 2026 together with the `branch` field of its stages.

`core/` provides what the module reuses: `BirthYear` (`be.birthYear`, 1900 to the current year, already shared with Modul A's age on other planets), `CLOCK`, `ExplorationProgress`, `Haptics` (with the shared vibration setting), `LayoutMode`, `MATCH_MEDIA`, `FactSheet`, `ShareCard`/`ShareCardDialog` (cards drawn on a canvas, with an optional `CardPicture`). Modul A's `credits.ts` and `public/journey/img/` hold the photos and credits of Voyager 1, the Large Magellanic Cloud, Andromeda, JADES-GS-z14-0 and the microwave background. `tonight/data/stars.ts` holds J2000 positions from the Yale Bright Star Catalogue and figure lines for the constellations "Heute Nacht" draws.

Behaviour is defined in `specs/time-machine` and the two deltas; content comes from `concepts/Module D Light as a Time Machine.md`; the look follows the canvas mockup "Mockup Modul D: Licht als Zeitmaschine" (27 Nov 2026, after its first review). Project rules: no third-party requests, WCAG AA with zero axe violations, 85 % line coverage, lint clean, e2e for most requirements.

## Goals / Non-Goals

**Goals:**
- One pure engine for the age, the birth star, its sentence, next year's star, the place of the life line and the reversal year, so the subject review can check every case with unit tests alone.
- The module is one calm page with signal state; the light ladder is plain HTML (an ordered list), so scrolling costs nothing and assistive technology reads it as a list.
- Reuse Modul C's patterns (route page + embeddable component, `variant` input, `completed` output, settled announcements, the page header) so the modules feel and test the same.

**Non-Goals:**
- Canvas or WebGL rendering; the pictures are small SVGs and Modul A's photos.
- A shared birth-year component across modules; Modul A's `BirthYearForm` is planet-specific. Extracting one waits until both forms have settled.
- Naked-eye photos, southern-hemisphere stars, translations (see proposal).

## Decisions

### 1. Feature structure and route
```
src/app/time-machine/
  time-machine-page.ts          route component: variant=freies-erkunden
  time-machine.ts|.html|.css    embeddable component: input variant, output completed, page state
  data/birth-stars.ts           the 26 birth stars: id, name, light-years, constellation, figure id, magnitude, inTonight
  data/stations.ts              the 17 stations: id, light time (years) and its label, unit group, texts, picture, visibility note, reversal
  data/figures.ts               line figures of the birth stars' constellations (positions + lines)
  data/facts.ts                 the two fact sheets
  engine/light.ts               pure: age, birth star, sentence, next year, life-line place, reversal year, card sentence
  engine/sky.ts                 pure: gnomonic projection of a figure into a 0–1 box
  ui/birth-star.ts              the part "Dein Geburtsstern" (with and without a year, the form)
  ui/light-ladder.ts            the ordered list with unit labels, highlight, life line, reversals
  ui/star-figure.ts             SVG: the constellation with the glowing star (also used for the card)
  ui/station-picture.ts         SVG glow or Modul A photo with credit line
```
`app.routes.ts` gets `{ path: 'module/zeitmaschine', title: 'Licht als Zeitmaschine · …', loadComponent }` before `module/:slug`, like A–C. Alternative: branching inside the placeholder page. Rejected as before (mixed concerns, not lazy).

### 2. Pure engine
`engine/light.ts` exports:
- `ageIn(year, birthYear)`: current year minus birth year.
- `birthStarFor(age)`: under 8 → `{ star: sirius, kind: 'coming', arrives: birthYear + 9 }`; otherwise the star with the smallest `|ly − age|`, ties broken by `inTonight`, then lower magnitude. The list is sorted once by distance; a linear scan is enough for 26 entries.
- `relation(star, age)`: `same` (|d| ≤ 1), `younger` (light younger than the user, N = round(age − ly)), `older` (N = round(ly − age)), or `coming`.
- `birthSentence(…)` and `cardSentence(…)`: the German texts of the spec, with "ein Jahr" for N = 1. They live in the engine, not the template, so tests cover the wording.
- `nextYearStar(age)`: `birthStarFor(age + 1)`, shown only if its id differs.
- `lifeLineIndex(stations, age)`: the index of the first station whose light time exceeds the age; the life line is rendered before it.
- `reversalYear(year, ly)`: `year − round(ly)`.
The current year comes from `CLOCK`, so tests fix it at 2026. The tables of the spec (25 → Wega, 83 → Alioth, 1900 → Dubhe, 31/36/39, 2021 → 2030) are unit tests.

### 3. Data and the concept's numbers
Birth stars and stations are typed constant arrays; every number of the concept's review table sits in one place. A station carries `years` (for ordering and the life line; the Moon and the Sun as fractions of a year) and a fixed `timeLabel` ("1,3 Sekunden", "ca. 2,5 Mio. Jahre"), because rounding rules for labels across 20 orders of magnitude would only add risk. A unit test checks the stations are sorted, the unit groups are contiguous and in order, and every station has every text. The birth star merges with a station when their ids match (Arktur, Sirius, Aldebaran); otherwise the ladder inserts a birth-star entry before `lifeLineIndex`.

### 4. Constellation figures
`data/figures.ts` defines one figure per constellation the birth stars belong to (Grosser Hund, Kleiner Hund, Walfisch, Adler, Kassiopeia, Leier, Südlicher Fisch, Zwillinge, Löwe, Bootes, Fuhrmann, Schlangenträger, Grosser Wagen, Stier, Widder, Perseus, Andromeda): star positions and lines. Positions present in `tonight/data/stars.ts` are imported from there by id (one source of truth); the missing stars (for example Tau Ceti, Fomalhaut, Rasalhague, Hamal, Alpheratz, Achird, Megrez, Denebola, Muphrid, Izar) are added in `figures.ts` with their catalogue positions. `engine/sky.ts` projects a figure around its centre (gnomonic projection, RA flipped so east is left as seen in the sky) and fits it into a 0–1 box with a margin. `StarFigure` draws lines, the figure's stars sized by magnitude and the birth star with a warm glow; the same SVG is rasterised for the card (decision 7). Alternative: one shared figure catalogue in `core/`. Rejected for now: moving "Heute Nacht"'s data touches a finished feature; importing by id keeps one source without moving it.

### 5. Pictures in the ladder
`StationPicture` takes a picture spec: `glow` (colour, size, shape: point, blob, ellipse, mottled for the microwave background) drawn as a small SVG, or `photo` (a Modul A `CreditId` and file), rendered with `NgOptimizedImage` and `loading="lazy"`, with a one-line credit from `credits.ts` under it. The night-mode rule in `styles.css` already tints images and canvases red; SVG glows use colour tokens so they follow night mode as well.

### 6. Page state, scrolling and announcements
`TimeMachine` keeps the form model, `factsOpen` (one sheet for both parts, opened below "Bild teilen"), `openReversals` (set of station ids) and `lifeLinePassed` in signals; the view model (star, sentence, next year, ladder rows) is `computed()` from `BirthYear.year()` and `CLOCK`. One polite live region reads the birth-star sentence when it appears or changes, never while typing (only after a valid submit or on load with a stored year it is set silently, so arriving does not announce). Two `IntersectionObserver`s run after render: one on the life line (crossing the vertical middle → one pulse, once per visit) and one on the Andromeda station (in view → `markExplored('D')`). Entering a valid year also marks `D` explored and pulses once. Observers are disconnected on destroy; in jsdom and when the API is missing the page still works, it just does not pulse or mark by scrolling.

### 7. The birth-star card
`ShareCard` gains `CardKind` `'geburtsstern'` with `CardData.birthStar = { name, sentence }`; `cardText` returns "Mein Geburtsstern: <name>." + `PARAGRAPH` + the card sentence from the engine, and the file name is `cardFileName('geburtsstern ' + name)`. The picture is the `StarFigure` SVG serialised and drawn into an `Image` (same origin, no network), passed as a non-round `CardPicture` with credit "Sternpositionen: Yale Bright Star Catalogue". A unit test asserts the text never contains the birth year or the age.

### 8. Birth-year form
A small form in `ui/birth-star.ts` using Signal Forms like Modul A: `inputmode="numeric"`, `autocomplete="bday-year"`, validation through `BirthYear.isValid` and four digits, error text „Bitte ein Jahr zwischen 1900 und <Jahr>.“ tied with `aria-describedby`, submit by Enter or the button "Stern finden". With a year, the field shows it and "Vergessen" calls `BirthYear.clear()`. Because the value is shared, Modul A's age on other planets disappears too; that is intended and the note says the year stays on this device.

### 9. Layout
Phone and tablet (portrait): one column, max-width like Modul C. Desktop layout (`LayoutMode` = desktop): the entry spans the width; below, a two-column grid with "Dein Geburtsstern" `position: sticky` on the left (420 px; its measured height in `--birth-height` sets `top: min(16px, 100dvh - height - 16px)`, so a column taller than the window scrolls to its end before it stays) and the ladder on the right. The ladder rows are grid rows (time, texts, picture) that collapse to stacked texts with the picture on the right on phones, as in the mockup.

### 10. Main-journey variant
Same component with `variant="hauptreise"`: the entry's short form, the compact birth-star card (no outlook, no share), the field with "Überspringen", the ladder filtered to `['sonne', birthStarOrArktur, 'zentrum', 'andromeda']`, the fact control as an icon, the closing line and "Weiter" → `completed.emit()`. No route uses it yet; a component test covers it.

## Risks / Trade-offs

- [Station texts age with the calendar] → They are fixed and say "um"; only computed lines use the current year. A unit test pins the year 2026; the concept's review table lists the pairs to check yearly.
- [Distances of the birth stars differ between catalogues] → Values are the concept's rounded ones in one file, marked for the subject review; the sentence states the difference honestly, so small corrections never make a text false.
- [IntersectionObserver missing or flaky in tests] → Completion also happens by entering a year; e2e checks scrolling in a real browser, unit tests mock the observer.
- [SVG-to-image for the card in some browsers] → Same-origin data URL from an inline SVG; if drawing fails, the card falls back to the sentence alone (existing `ShareCard` behaviour).
- ["Vergessen" also clears Modul A's age] → Intended (one value on the device); stated in the fact sheet of the birth star.

## Migration Plan

New route before the generic one; no stored data changes (`be.birthYear` and `be.explored.v3` are reused, `D` was already a valid letter). Rollback: remove the route; the placeholder returns and an explored `D` stays harmless.

## Open Questions

- Should the main-journey variant ask for the birth year if Modul A has not, or rely on the free variant? Assumed: ask, skippable (as in the concept).
- Final distances and moments after the subject review (Voyager 1's light day, Deneb, Polarstern, the Andromeda/stone-tools pairing).
