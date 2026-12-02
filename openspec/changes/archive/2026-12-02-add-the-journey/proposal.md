## Why

"Die Reise" on the home screen still leads to a placeholder. On 2 Dec 2026 the concept turned it from a guided main journey of six acts into a short tutorial through the modules (`concepts/The Journey.md`, mockup "Die Reise · Tutorial-Mockup"). It shows what each module offers, with real pictures of the module in the current language, and leads straight into it. At the same time the concepts dropped the modules' short "Hauptreise" variants. They are still in the code and the specs, though nothing uses them.

## What Changes

- **"Die Reise" at `/reise`** replaces the placeholder. It is a sequence of six cards, each at its own address, and starts directly with Modul A (no welcome card, decided on 2 Dec 2026):
  1. **Modul A to E** (cards 1 to 5), one card per module in the order of the band; Modul A at `/reise`. Each card shows:
     - the module's name, its line from the home screen and two or three sentences on what one does in it;
     - one to three screenshots of the module;
     - „Eintauchen“, which opens the module.
  2. **Und jetzt: raus** (card 6): a pointer to "Heute Nacht", with a screenshot, and the way back to the home screen.
- **Pictures in the current language:** every screenshot exists in German and English, and for phones and wide screens. The journey shows the set that fits the current language and layout, and switches when the language changes.
  - **Made from the app:** a script makes them from the running app with fixed example data, so they can be made again when a module changes.
  - **Shipped with the app:** the pictures are committed and served from the app's own origin.
- **Guidance:**
  - „Weiter“ and „Zurück“ where there is a next or previous card, and swiping on touch screens.
  - The left and right arrow keys page through the cards while focus is in the journey.
  - Six dots show the position, and tapping a dot jumps to that card.
  - Nothing moves on by itself, and the journey stores nothing.
  - A module the user has already explored carries „Schon vertieft“, as on the home screen.
- **Home screen:** "Die Reise" leads to card 1, the card of Modul A. The home screen stays the start page, and the journey never opens by itself.
- **BREAKING (inside the app only):** the "Hauptreise" variants of all modules and of "Heute Nacht" are removed: their `variant="hauptreise"` mode, their `completed` output, their short texts and their tests. Each module page keeps its one, full experience. Nothing outside the app used them.

**Assumptions recorded here** (from the concept and the decisions of 2 Dec 2026):
- **Back from a module:** „Eintauchen“ navigates to the module's own address. The browser's back button leads back to the card, because each card has its own address. The modules' own "Zurück zum Himmel" stays as it is and leads home.
- **Last card:** a fixed sentence („Und all das kannst du sehen. Heute Nacht, über dir.“), not tonight's live highlight.
- **Pictures on phones:** shown side by side as small portrait screenshots, not in a swipeable gallery.
- **Example data for the pictures:**
  - Modul B: Proxima Centauri at 1 % of the speed of light.
  - Modul D: Arktur as the birth star, from a birth year of 1989.
  - "Heute Nacht": Hamburg on 26 November 2026, a night with a visible Saturn.

Out of scope: storing progress through the journey; a forced journey on the first start; sharing; sound.

## Capabilities

### New Capabilities
- `the-journey`: the tutorial "Die Reise": its six cards and their addresses, the module cards, the language- and layout-dependent pictures and how they are made, guidance (buttons, dots, swipe, keys), explored hints, accessibility, layout, privacy and loading.

### Modified Capabilities
- `home-screen`: "Journey entry" leads to the journey's first card, never opens it by itself; "Placeholder destinations" no longer lists the journey.
- `outward-journey`, `light-speed-journey`, `galactic-year`, `tonight`: "Two variants" is removed.
- `time-machine`: "Two variants" is removed; "Fact sheet" and "Stands on its own" lose their references to the main journey.
- `the-unseen`: "Two variants" is removed; "One page with an entry and one part", "Entry explanation for lay people" and "Five views of the band" lose their main-journey parts. The views always show „Was du siehst“ and „Was nur dieses Licht verrät“.

## Impact

- **Code:**
  - New lazy feature folder `src/app/the-journey/` (page, cards, picture data, texts) and a `reise` route that replaces the placeholder.
  - **Removed:** the modules' `variant`/`completed` API and the code that only the main-journey variants used, in `outward-journey`, `light-speed-journey`, `galactic-year`, `time-machine`, `the-unseen` and `tonight`. Their pages no longer pass a variant.
- **Assets:**
  - `scripts/build-journey-shots.mjs` drives the running app with Playwright (already a dev dependency) and writes `public/the-journey/img/{de,en}/*-{phone,desktop}.webp` plus a manifest.
  - The outputs are committed, so the app never fetches anything at run time.
- **Tests:**
  - New unit and e2e tests for the journey.
  - The modules' tests for their main-journey variants are removed.
  - The routing and home tests that expect a placeholder for "Die Reise" change.
- **Data on device:** none new.
- **Dependencies:** none new.
