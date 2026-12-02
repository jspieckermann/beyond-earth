## 1. Remove the main-journey variants

- [x] 1.1 Modul A (`outward-journey`): remove the `variant` input, `completed` output, `JourneyVariant`, the main-journey branches (collapsed fact control, the end's "Weiter" and its line) and their texts. The page no longer passes a variant. Remove the main-journey tests. Verify `npm test` for the feature and that the e2e tests of Modul A pass.
- [x] 1.2 Modul B (`light-speed-journey`): remove `variant`, `completed`, `MAIN_JOURNEY_BETAS` and the stepping through three speeds, plus their texts and tests. Verify the feature's unit and e2e tests.
- [x] 1.3 Modul C (`galactic-year`): remove `variant`, `completed`, the reduced station list and slider range, "Weiter: Rausgehen" with its line, plus texts and tests. Verify the feature's unit and e2e tests.
- [x] 1.4 Modul D (`time-machine`): remove `variant`, `completed`, the short entry, the four-station ladder, the closing line and "Weiter", plus texts and tests. The fact opener stays where the free page has it. Verify the feature's unit and e2e tests.
- [x] 1.5 Modul E (`the-unseen`): remove `variant`, `completed`, `MAIN_JOURNEY_VIEWS`, `explanationCompact`, the views' `explanation`, the view switcher's `detailed` input (the two parts are always shown), `closingMain` and "Weiter", plus texts and tests. Verify the feature's unit and e2e tests.
- [x] 1.6 "Heute Nacht" (`tonight`): remove the `hauptreise` variant (closing lines, skip control of the place, journey end), `completed`, and their texts and tests. Verify the feature's unit and e2e tests.
- [x] 1.7 Verify that a search for `hauptreise`, `MAIN_JOURNEY`, `completed = output` and `variant=` in `src/` finds nothing, and that `npm run lint` and `npm run build` pass.

## 2. Pictures

- [x] 2.1 Write `scripts/build-journey-shots.mjs` (Playwright against `--url`, contexts per language `de`/`en` and device `phone` 390 × 844 / `desktop` 1440 × 900, fixed clock 26 Nov 2026 21:00 Europe/Berlin, `localStorage` with language, birth year 1989 and the place Hamburg, reduced motion; one recipe per picture id of design.md; WebP into `public/the-journey/img/<lang>/<id>-<device>.webp`; manifest `src/app/the-journey/data/shots.json`; `--check`). Verify: the script writes 40 files, `--check` passes, and a look at each picture shows the intended module state in the right language (noted in the change).
- [x] 2.2 Write `data/pictures.ts` (picture ids per card, alt texts in DE and EN). Verify a unit test that every picture id has its four files in the manifest, with phone shots in portrait and desktop shots in landscape, and that every alt text is non-empty in both languages.

## 3. The tutorial

- [x] 3.1 Replace the placeholder route with `{ matcher: journeyMatcher, loadComponent }` (`reise`, `reise/<slug>`; page name "Die Reise"). Write `data/cards.ts` (six cards, starting with Modul A at `/reise`: slug, kind, module id, picture ids) and `i18n.ts` (the five descriptions, closing card, controls, announcements; DE/EN). Verify routing unit tests (`/reise`, `/reise` → Modul A, `/reise/lichtgeschwindigkeit`, `/reise/irgendwas` → `/reise`, title) and `catalogProblems` stays empty.
- [x] 3.2 Build the page: module cards (label with „Schon vertieft“ from `ExplorationProgress`, heading, line from `MODULE_TEXT`, description, pictures, „Eintauchen“), closing card („Heute Nacht öffnen“, „Zum Himmel“), "Zurück zum Himmel", dots, „Zurück“/„Weiter“. Verify component tests for each card's content in DE and EN, the links' targets, and „Schon vertieft“ only for explored modules.
- [x] 3.3 Pictures on the cards: loader by language and layout, eager on the shown card, prefetch of the neighbours, switch on language change without leaving the card. Verify component tests (phone vs desktop file, EN file after switching the language, alt texts).
- [x] 3.4 Guidance: dots jump, arrow keys on the host (ignored in text fields), swipe with pointer events (`touch-action: pan-y`), focus on the card heading after a change and the announcement „Karte n von 7: Titel“, slide-in turned off under reduced motion. Verify component tests (keys, ignored keys in a field, a simulated swipe, focus and announcement, reduced motion without animation class).
- [x] 3.5 Layout: one column on phones with pictures side by side and the controls at the bottom; two columns on landscape tablets and desktops. Verify by e2e (task 4.1).

## 4. Home, quality and integration

- [x] 4.1 Write `e2e/the-journey.e2e.ts`:
  - from the home screen to card 1 (Modul A, title); „Weiter“ → card 2 with focus
  - card 2: „Eintauchen“ opens Modul B, the browser's back returns to card 2
  - dots, arrow keys, „Zurück“/„Weiter“; card 6 → "Heute Nacht" and → home
  - English pictures after switching the language
  - „Schon vertieft“ with a seeded explored module
  - nothing stored by the journey, no third-party requests, no change in two idle minutes (clock-controlled)
  - axe on cards 1, 2 and 6, by day and night, in English
  - layout at 320, 390, 834 and 1440 px (no horizontal scroll, controls reachable, text left of pictures on desktop)

  Verify `npm run e2e` passes.
- [x] 4.2 Update the home and placeholder tests that expect "Die Reise" to be a placeholder (`app.routes.spec.ts`, `home*.e2e.ts`); the placeholder stays for "Meine Sterne". Verify `npm test` and the home e2e tests pass.
- [x] 4.3 Run `npm test` with coverage, `npm run lint` and `npm run build`. Verify line coverage ≥ 85 %, zero lint errors and a successful build.
- [x] 4.4 Update `README.md` (the tutorial exists, how to rebuild its pictures; screenshots of a card on phone and desktop) and mark the concept's open questions on pictures and the last card as decided (`concepts/The Journey.md`). Verify by reading the diff.
