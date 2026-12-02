## 1. Survey pictures

- [x] 1.1 Choose one source per view (Sichtbar, Nahes Infrarot, Fernes Infrarot, Radio, Gamma) from the candidates in design.md. Verify each licence, credit wording and projection on the original page, and record them in `credits-review.md` in this change. Verify: the review lists five sources, each with URL, licence, required credit and projection. The gamma source visibly shows the bubbles. If any view has no licensable source, stop and ask.
- [x] 1.2 Write `src/app/the-unseen/data/picture-sources.json` and `scripts/build-unseen-assets.mjs`. The script downloads into `.asset-cache/` and reprojects `mollweide`/`aitoff` to galactic plate carrée. It crops longitude +90°…−90° and latitude +60°…−60°, writes `public/unseen/img/<view>-{480,960,1920}.webp`, plus a size manifest, and supports `--check`. Verify: `node scripts/build-unseen-assets.mjs` produces all files, `--check` passes, and the galactic centre sits at the picture's middle in all five views (checked by eye and noted in `credits-review.md`).
- [x] 1.3 Write `data/credits.ts` for the five pictures (DE/EN titles, source, licence, URL, kind). Verify a unit test that every view has a credit, and that the manifest gives identical dimensions for all five views.

## 2. Removing "Sterne zählen" and renumbering

- [x] 2.1 Change `MODULE_IDS` to A–E. Remove E "Sterne zählen" from `home/data/modules.ts` and give "Das Unsichtbare" the letter E (DE/EN texts unchanged). Fix every compile error this causes. Verify: `npm run build` passes and a grep finds no `'F'` module letter, no `sterne-zaehlen` and no "Sterne zählen"/"Counting stars" in `src/`.
- [x] 2.2 Migrate stored progress to `be.explored.v4`, with direct letter maps from v3, v2 and the first version as in design.md. Verify unit tests: D, E, F stored in v3 → D and E (Das Unsichtbare); C stored in v2 → D; E stored in v2 → C; Sandkorn-Welt and Sterne zählen dropped; old keys removed; unreadable storage still renders.
- [x] 2.3 Compute five evenly spread places along the band for the phone stage and the `wide` layout (equal arc length on the polyline of today's places, A and the top-right place fixed). Set label sides and re-check `WIDE_PREVIEW_ANCHOR`. Verify a unit test that neighbouring arc distances differ by at most 25 % in both layouts.
- [x] 2.4 Update the home unit and e2e tests (`modules.spec.ts`, `module-constellation.spec.ts`, `module-preview.spec.ts`, `home-page.spec.ts`, `home*.e2e.ts`, `app.routes.spec.ts`, `placeholder-page.spec.ts`) to five stars in the order A–E. Use "Das Unsichtbare" in the preview examples and "Die Reise" as the placeholder example, and check that `/module/sterne-zaehlen` leads home. Verify: `npm test` and `npm run e2e -- home` pass, including the layout matrix (no overlaps or cut-off labels at all listed sizes).

## 3. Route and skeleton

- [x] 3.1 Add the lazy route `module/das-unsichtbare` (page name `moduleTitle('E')`) before `module/:slug`. Verify the routing unit test resolves it to the new page.
- [x] 3.2 Create `TheUnseenPage` (variant `freies-erkunden`, reads `?teil=`) and the embeddable `TheUnseen` (inputs `variant`, `startPart`; output `completed`). Give it the page header ("Zurück zum Himmel", heading, settings link) and focus the heading on entry. Write `i18n.ts` with all texts in DE and EN. Verify component tests for the title, focus, back link and the order entry → „Ein Band, viele Lichter“ → „Wie genau weiss man das?“ (no closing sentence), in both languages.
- [x] 3.3 Build the entry as text only: the large sentence and three short paragraphs (free exploration) or two sentences (main journey). Verify component tests that the entry sentence is the first text below the heading, that there are three paragraphs and no drawing.

## 4. Five views

- [x] 4.1 Write `data/views.ts` (five views with sentence, explanation, alt text saying what changes, file stem, credit, in DE/EN). Verify a unit test for the order, the completeness of every text in both languages, and that each alt text differs from the visible view's.
- [x] 4.2 Build `ViewSwitcher`, with:
  - a native radio group starting at „Sichtbar“
  - two stacked `NgOptimizedImage` layers with `ngSrcset`, so only the chosen view loads
  - a cross-fade after `load`, or an instant swap under reduced motion
  - the credit line, and the sentence announced once per change

  Verify component tests (arrow key → „Nahes Infrarot“ chosen and announced once, credit line per view, reduced motion swaps at once, only the chosen view's image is requested).

## 5. Der Weg ins Zentrum (dropped)

Dropped on 2 Dec 2026, see proposal. The built `engine/orbit.ts`, `S2Orbit`, `Sagittarius`, the infrared centre and the EHT stage are removed again.

## 6. Was gar nicht leuchtet (dropped)

Dropped on 2 Dec 2026, see proposal. The built `engine/rotation.ts`, `RotationChart` and `HaloDrawing` are removed again.

## 7. Fact sheet, entries

- [x] 7.1 Write the facts in `i18n.ts` and open the sheet from „Wie genau weiss man das?“ at the end of the page. Escape and close return focus. Verify a unit test that the sheet names translated colours, the trillionth, Jansky and the sources of the sky pictures.
- [x] 7.2 Add `queryParams: { teil: 'lichter' }` to Modul A's branch "Was verbirgt der Staub?" and remove Modul C's branch "Was hält die Sonne auf ihrer Bahn?". In Modul E, scroll to and focus the part's heading. Verify component tests (unknown `teil` starts at the top, reduced motion jumps), an e2e test for `?teil=lichter`, and Modul C's unit and e2e tests that its fact sheet offers no branch.
- [x] 7.3 ~~Picture card "Was mein Auge nicht sieht"~~: built, then dropped on 2 Dec 2026 together with "Bild teilen". `ShareCard`, `ShareCardDialog` and their texts are back to their state before this change. Verify unit and e2e tests that Modul E shows no "Bild teilen".

## 8. Variants, completion, layout

- [x] 8.1 Implement the main-journey variant (short entry, three views, fact control, the closing line and "Weiter" → `completed`). Verify component tests.
- [x] 8.2 Mark `E` explored on choosing a view other than „Sichtbar“, and not on scrolling alone. Verify component tests and an e2e test back on the home screen.
- [x] 8.3 Add the responsive layout (one column on phones, wrapping view names; band at 3 : 2 across the content width). Verify e2e at 320 × 640 (no horizontal scroll, whole band visible, all five view names reachable).

## 9. Quality and integration

- [x] 9.1 Write `e2e/the-unseen.e2e.ts`:
  - entry from the home screen (title, focus)
  - no location request
  - view switching
  - landing on the views with `?teil=lichter`
  - no "Bild teilen"
  - no third-party requests
  - nothing changes in two idle minutes (clock-controlled)
  - axe with „Sichtbar“, with „Gamma“ and with the fact sheet open, in day and night mode, and in English

  Verify `npm run e2e` passes.
- [x] 9.2 Run `npm test` with coverage, `npm run lint` and `npm run build`. Verify line coverage ≥ 85 %, zero lint errors and a successful build.
- [x] 9.3 Update `README.md` where it lists modules (five modules, Modul E done) and note the new asset script; drop the screenshots of S2 and dark matter. Verify by reading the diff.
- [x] 9.5 Reduce Modul E (2 Dec 2026): remove „Der Weg ins Zentrum“, „Was gar nicht leuchtet“, the band of all light and the closing sentence; shorten the entry to three paragraphs; remove Modul C's branch; remove the infrared centre picture and its credit; update the concepts of Modules E and C and the overall concept. Verify `npm test`, `npm run lint` and the e2e tests of Modul C and E pass.
- [x] 9.4 At archive: change the Purpose of `openspec/specs/home-screen/spec.md` from "six experience modules" to five. Verify `openspec validate --specs` passes after the sync.
