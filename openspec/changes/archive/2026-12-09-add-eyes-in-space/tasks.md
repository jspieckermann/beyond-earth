## 1. Pictures and rights

- [x] 1.1 Check each of the 30 gallery pictures, the two telescope photos and the two comparison pairs on the official NASA, STScI, ESA/Hubble or ESA/Webb page. Choose the exact version, for example Webb's pillars with NIRCam alone or with MIRI. Record page URL, original URL, credit word for word, licence and size in `credits-review.md` in this change. Replace pictures that cannot be confirmed by another picture of the same telescope, keeping the order from near to far, and note each swap. For Webb's telescope picture, look for a NASA photo of the golden mirror without recognisable people; otherwise use ESA/Webb's illustration and mark it „Illustration“. Verify: the review lists 34 entries with all fields, and no picture shows recognisable people or a NASA or ESA logo.
- [x] 1.2 Write `src/app/eyes-in-space/data/picture-sources.json`: per picture the original URL and crop; the choice details for the pillars and the cliffs; per comparison pair the transform of Webb into Hubble's frame (rotation, scale, offset), found by matching stars. Verify: the JSON parses and has 32 pictures (30 gallery pictures and 2 telescope pictures), 2 choice crops and 2 pairs.
- [x] 1.3 Write `scripts/build-eyes-assets.mjs` after the model of `build-unseen-assets.mjs`. It downloads into `.asset-cache/eyes/` and writes `public/eyes/img/<stem>-{640,1280,1920,2560}.webp` (long side, never upscaled), the choice crops, and the aligned comparison crops `cmp-<pair>-{hubble,webb}-*.webp` of equal size. It also writes the manifest `src/app/eyes-in-space/data/pictures.json` and supports `--check`. Run it and commit the outputs. Verify: `node scripts/build-eyes-assets.mjs --check` passes, the total size is noted in `credits-review.md` (target under 60 MB), and both comparisons match by eye (noted in the review).
- [x] 1.4 Write `data/credits.ts` (credit, licence, URL, kind photo/illustration per picture) and `data/pictures.ts` (32 entries: telescope, number 0–15, stem, credit id, year, compare partner). Verify unit tests:
  - every picture has a credit, and every ESA/Hubble or ESA/Webb credit names CC BY 4.0;
  - every stem is in the manifest with all widths;
  - each comparison pair has identical sizes;
  - the compare partners are Hubble 5 ↔ Webb 5 and Hubble 4 ↔ Webb 6.

## 2. Sixth module on the home screen

- [x] 2.1 Change `MODULE_IDS` to A–F and add F to `home/data/modules.ts`: „Die Augen im All“, „Augen im All“, „Das All, so nah wie nie.“, and in English "Eyes in space", "Eyes in space", "Space, closer than ever.", slug `augen-im-all`. Fix every compile error. Verify: `npm run build` passes.
- [x] 2.2 Compute six evenly spread places along the band, for the phone stage and the `wide` layout, at equal arc length with A and the top-right end fixed, and F at the top right. Set the label sides and check `WIDE_PREVIEW_ANCHOR` again. Verify: the spacing unit test (neighbouring distances within 25 %) passes for both layouts.
- [x] 2.3 Add unit tests to `exploration-progress` for the stored F: an F in v3 becomes E and never F, and a v4 store with A–E leaves F unexplored. Verify: `npm test` passes these tests.
- [x] 2.4 Update the home unit and e2e tests (`modules.spec.ts`, `module-constellation.spec.ts`, `module-preview.spec.ts`, `home-page.spec.ts`, `home*.e2e.ts`, `app.routes.spec.ts`) to six stars A–F. Use the new scenario names, with "Die Augen im All" as the star nearest the top-right edge. Verify: `npm test` and `npm run e2e -- home` pass, including the layout matrix with no overlaps or cut-off labels at all listed sizes.

## 3. Route, page and data

- [x] 3.1 Add `eyesMatcher` and the lazy route for `module/augen-im-all[/<telescope>[/<n>[/vergleich]]]` before `module/:slug`, with page name `moduleTitle('F')`. Verify routing unit tests: every valid address resolves to the page with the right inputs, and invalid ones (`/hubble/16`, `/mars`, `/hubble/3/vergleich`) lead to `/module/augen-im-all`.
- [x] 3.2 Create `EyesInSpacePage`, which parses the address into a `View` (choice, picture, compare), and `i18n.ts` with all texts in DE and EN. The texts are: the choice, both telescope stories and fact tables, 30 names, sentences, distance lines and facts, the two colour explanations, the two comparison sentences, 34 alt texts saying what is seen, and all control names. Verify:
  - a unit test that every text is present in both languages and that no alt text equals the picture's name;
  - component tests for the document title, focus on the main heading at entry, and "Zurück zum Himmel".

## 4. Layout and zoom maths

- [x] 4.1 Write `layout/fit.ts` (`fitPicture`, `placeText`). Verify unit tests:
  - a landscape picture on 390 × 844 → text in the bottom margin;
  - a tall picture on 1440 × 900 → text in the left margin;
  - a picture that fills the screen → overlay;
  - the picture is never larger than the viewport.
- [x] 4.2 Write `layout/zoom.ts` (`zoomAt`, `clampPan`, scale clamp 1–4, key steps ×1,5, pan step 10 %). Verify unit tests: zooming about a point keeps that point fixed, the scale never exceeds 4 or falls below 1, and the edges never move inside the box.

## 5. The choice and the gallery

- [x] 5.1 Build `ui/choice.ts`: split top/bottom in portrait and left/right in landscape, the two crops edge to edge, the texts of each telescope, each half one control. The chosen half grows through a View Transition, or swaps at once under reduced motion. Verify component tests (activating Webb navigates to `/module/augen-im-all/webb`; both texts in DE and EN) and an e2e test of the split at 390 × 844 and 1440 × 900.
- [x] 5.2 Build `ui/gallery.ts` with `ui/picture-text.ts`:
  - the picture fitted on black;
  - the text placed by `placeText` with a `ResizeObserver`;
  - the credit at the bottom right, the progress bar „n / 15“ (no number on the telescope picture), the edge arrows, „Weiter mit Webb/Hubble“ on picture 15;
  - the switch „Hubble | Webb“ as a native radio group.

  Verify component tests: next/previous, no previous on the telescope picture, „Weiter mit Webb“ on Hubble 15 leading to `/webb`, the switch leading to the other telescope picture, and the comparison link shown only on the four partner pictures.
- [x] 5.3 Add the telescope picture content: the story on the picture, `ui/telescope-facts.ts` with the seven rows in the fact sheet, and „Illustration“ in the credit where it applies. Verify component tests for both stories and the table rows.
- [x] 5.4 Add the announcements and focus: the polite live region with „Bild 4 von 15: Krebsnebel. <Satz>“ once per change, focus kept on the used control, and focus on the picture's name when entering from the choice. Verify component tests that each change is announced exactly once in both languages.
- [x] 5.5 Add the explored state: `markExplored('F')` when a picture with n ≥ 3 is shown. Verify component tests: Webb 3 marks it, a direct link to Hubble 7 marks it, Hubble 0–2 do not.

## 6. Zoom, gestures and "Nur das Bild"

- [x] 6.1 Build `ui/zoom-surface.ts` with pointer, wheel (`WheelPinch` for Ctrl-wheel) and key handling:
  - pinch, pan while zoomed, and a swipe of more than 50 px at 1× to page;
  - a tap after 250 ms, and double tap to 2,5× or back;
  - `+`/`-`, and Escape back to 1×;
  - arrow keys page at 1× and pan when zoomed;
  - `touch-action: none`;
  - the zoom resets when the picture changes.

  Verify component tests for each input path and the reset on paging.
- [x] 6.2 Add „Nur das Bild“: tap and button toggle `chromeHidden`, and hidden controls are `inert`. Any key shows the controls again and does nothing else. The controls hide while zoomed and come back at 1×, and swiping keeps them hidden. Verify component tests, including that the right arrow key while hidden keeps the same picture.
- [x] 6.3 Add the loading: an `NgOptimizedImage` base with `ngSrcset` 640/1280/1920 and `sizes` from the box, a hidden preload of the next picture, and the 2560 layer above 1,5× that fades in after `load`. Verify a component test that only the current and next stems are requested at 1×, and that the 2560 file is requested only after zooming.

## 7. Fact sheet, comparison and sharing

- [x] 7.1 Add the fact sheet of gallery pictures through `FactSheet`: half-transparent over the lower half, with instrument, colours and one fact, the colour explanation on picture 1, and „Bild teilen“. It closes with the close control or Escape, and focus goes back. Verify component tests for Hubble 10 (more than 600 pictures) and Webb 1 (the colours explained).
- [x] 7.2 Build `ui/comparison.ts`: the two aligned crops fitted alike, the Webb layer clipped at the range value, a native range input with a label (start 50, step 5), the two names at the top, the one sentence, both credits, and „Schliessen“/Escape back to the picture address. Verify component tests for opening from Webb 5, closing back to `/webb/5`, and the arrow key moving the line.
- [x] 7.3 Add the card kind `'teleskopbild'` to `core/share-card.ts` and `share-i18n.ts`: the whole picture (`-1280`) in the picture box, the name and sentence as two paragraphs, the credit line, the file name from the name in the current language. Wire „Bild teilen“ to `ShareCardDialog`. Verify unit tests: the text and file name for "Säulen der Schöpfung" / "saeulen-der-schoepfung.png" and "Stephan's Quintet" / "stephans-quintet.png", the credit drawn, and no network request.

## 8. Die Reise with seven cards

- [x] 8.1 Add card 6 for Modul F to `the-journey/data/cards.ts` and its texts, with the description from the spec, and move the closing card to 7. Take counts from `CARDS.length`, and change every remaining "6" or "sechs" to 7. Verify unit and component tests: „Modul F · 6 von 7“, seven dots, „Karte 2 von 7“ announced, and „Eintauchen“ on card 6 leading to `/module/augen-im-all`.
- [x] 8.2 Extend `scripts/build-journey-shots.mjs` with `f-wahl` (`/module/augen-im-all`) and `f-klippen` (`/module/augen-im-all/webb/7`), in DE/EN and phone/desktop, with alt texts in both languages. Run it and commit. Verify: `shots.json` lists both pictures in all four versions, and the journey e2e test shows them on card 6.
- [x] 8.3 Update `e2e/the-journey.e2e.ts` to seven cards, with axe on cards 1, 2, 6 and 7. Verify: `npm run e2e -- the-journey` passes.

## 9. Quality across the module

- [x] 9.1 Write `e2e/eyes-in-space.e2e.ts`:
  - entry from the home screen, the choice, paging by button, key and touch swipe;
  - the switch, „Weiter mit Webb“, and back navigation through the addresses;
  - zoom by keys and wheel, „Nur das Bild“;
  - the fact sheet, both comparisons, sharing;
  - explored after picture 3, no automatic advance after waiting, and no vibration.

  Verify: `npm run e2e -- eyes-in-space` passes.
- [x] 9.2 Add the layout and contrast e2e tests:
  - every picture whole at 320 × 640, 390 × 844, 834 × 1194 and 1440 × 900;
  - the text in the margin for a landscape picture at 390 × 844;
  - no overlapping controls at 320 × 640, with the back control showing only its arrow;
  - text contrast ≥ 4,5:1 over Webb 1 in day and night mode.

  Verify that they pass.
- [x] 9.3 Add the axe e2e tests on the choice, Hubble's telescope picture, Webb 5 with and without the fact sheet, and its comparison, in day and night mode and in English. Also check that the module makes no third-party requests and that only the current and next pictures load at 390 × 844. Verify: zero violations, and all requests go to the app's own origin.
- [x] 9.4 Run the whole suite. Verify: `npm run lint`, `npm run build`, `npm run test:coverage` (at least 85 % lines) and `npm run e2e` all pass. A grep finds no remaining "fünf Module", "five modules", "1 von 6" or "von 6" in `src/` and `e2e/`.

## 10. Revision: one gallery and a common start (7 Dec 2026)

- [x] 10.1 Keep ten pictures per telescope and drop the other ten, the choice crops and the numbered stems (`<telescope>-<slug>`). Update `picture-sources.json`, `pictures.json`, `credits.ts` and `build-eyes-assets.mjs`. Verify: `node scripts/build-eyes-assets.mjs --check` passes and the unit tests find a credit and a manifest entry for every stem, and no other.
- [x] 10.2 Make `pictures.ts` one gallery of 20, mixed from near to far, with Hubble before Webb at both comparison pairs; key the picture texts by stem. Addresses become `/<n>` and `/<n>/vergleich`. Verify unit tests for the order, the pairs 6/7 and 8/9, the addresses and the unknown ones.
- [x] 10.3 Replace the choice and the telescope pictures by `ui/start.ts`: the text about both, both photos side by side, the comparison table, „Mehr über die beiden“ with both stories and fact tables, and the sticky „Zu den 20 Bildern“. Verify component tests and e2e tests at 320 × 640, 390 × 844 and 1440 × 900.
- [x] 10.4 Remove the switch from the gallery, name the telescope in the line, lead from picture 1 to the start („Zum Anfang“) and end at picture 20. Explain the colours on each telescope's first picture. Verify component and e2e tests, including axe on the start with and without its sheet.
- [x] 10.5 Rename the journey shot `f-wahl` to `f-start`, point `f-klippen` at `/module/augen-im-all/11`, rebuild both shots and update their alt texts. Verify: `build-journey-shots.mjs --check` passes and the journey e2e test shows them on card 6.

## 11. Revision: text in one place, pinch everywhere (7 Dec 2026)

- [x] 11.1 Replace the per-picture text place (margin below, margin left or on the picture) by `galleryLayout`: one place per screen, a column at the left on wide screens and a band below the picture area on upright ones, with the name at the height the tallest text of all pictures needs. The texts of all pictures are measured unseen. Verify unit tests for `galleryLayout` and e2e tests that the name stands at one place on all 20 pictures at 320 × 640, 390 × 844, 834 × 1194 and 1440 × 900 px and never overlaps the picture.
- [x] 11.2 Let two fingers zoom anywhere on the gallery, also on the text, and never the page; make the trackpad pinch follow the fingers instead of stepping. A tap on the text does not hide the controls. Verify component tests and a pinch with two touch points in Chromium.
- [x] 11.3 Choose pictures that suit the fixed text place: Blasennebel (Hubble) for Andromeda (4.3 : 1), Wagenradgalaxie (Webb) for the Phantomgalaxie (7 : 4), and Webb's Säulen der Schöpfung cut to 4 : 5. Point `f-klippen` at picture 12 and rebuild its shots. Verify: both `--check` scripts pass and the journey e2e test passes.
- [x] 11.4 Remove „Nur das Bild“ altogether: no switch, no tap or key that hides the text; the controls step aside only while zoomed. Verify component and e2e tests.
- [x] 11.5 Draw the comparison table (`ui/versus.ts`): a colour per telescope, the year large, both mirrors to scale with a person, the light on one spectrum, the place on a line past the Moon, agencies as badges; drawings hidden from screen readers. Verify unit tests for the geometry and the table text, and axe by day, at night and in English.

## 12. Archive preparation

- [x] 12.1 Before archiving, change the Purpose of `openspec/specs/home-screen/spec.md` to six modules, and name Modul F in the Purpose of `openspec/specs/the-journey/spec.md`. Verify: `openspec validate add-eyes-in-space --strict` passes, and both Purposes read correctly.
