## 1. Language foundation (core)

- [x] 1.1 Add `core/language.ts` with `Lang`, pure `detectLanguage(languages)`, the `Language` service (signal, `be.language.v1` in `LocalStore`, `effect` on `document.documentElement.lang`) and the `localized(catalogs)` helper; verify unit tests for de-AT, fr+en, de+fr, empty list, stored choice wins, storage refused, and `lang` switching
- [x] 1.2 Add `core/format.ts` (`LOCALE`, cached number and date formatters per language) and verify unit tests for "1.234,5"/"1,234.5" and "Mittwoch, 18. November"/"Wednesday 18 November"
- [x] 1.3 Add a test provider that fixes German for TestBed and seed German in the Playwright setup (`locale: 'de-DE'` + stored choice); verify `npm test` and `npm run e2e` stay green unchanged
- [x] 1.4 Add a catalog completeness test helper (same keys in both languages, no empty strings, no umlauts/ß in English) to reuse in each feature; verify it fails on a deliberately broken sample

## 2. App shell, titles, settings

- [x] 2.1 Replace German route titles with title keys and a `TitleStrategy` that renders "<page> · <app name>" per language and re-applies on switch; move `APP_TITLE` into a core catalog ("Die Milchstrasse erleben" / "Experience the Milky Way"); verify `app.routes.spec.ts` for both languages and a title change on switch
- [x] 2.2 Localize the settings page, the settings gear label, the placeholder page and the share-card dialog; verify their specs in German and English
- [x] 2.3 Add the „Sprache“ radio group (native radios, `lang` on each label, 44 px targets, sentence on what it does) to the settings page; verify unit tests for selection, storage, arrow keys and that focus stays on the choice
- [x] 2.4 Check the fixed rooms for runtime measurement; verified: Modul C sizes its rooms in CSS only (no measurement to re-run), so English texts must fit them, checked in 6.2

## 3. Home screen

- [x] 3.1 Move texts of `home/data/modules.ts`, greetings, home actions, Tonight card and module preview into home catalogs/text records; use the date formatter with the language; verify home unit tests in both languages (date line, greeting without digits, module names)
- [x] 3.2 Write and review the English home texts (module titles and lines, greetings); verify the completeness test and an English home e2e with axe

## 4. Modul A – Die Reise nach draussen

- [x] 4.1 Split text fields of `planets.ts`, `stages.ts`, `credits.ts` (captions), facts and UI into language-independent data + `Record<Lang, …>` text records; turn pre-formatted quantities into numbers rendered by the formatter; verify existing data and engine tests pass in German
- [x] 4.2 Make `engine/format.ts` and age/birth-year texts take the language (units "Mio./Mrd." ↔ "million/billion"); verify engine tests with English cases ("4.2 light-years")
- [x] 4.3 Write and review all English Modul A texts; verify completeness test and an English e2e run through all stages

## 5. Modul B – Reisen mit Lichtgeschwindigkeit

- [x] 5.1 Localize destinations (names, search per language), facts, speed control, arrival, history anchors and closing sentences; make `travel.ts`/`format.ts` sentence functions per language; verify engine tests in both languages incl. one generation and lower bounds
- [x] 5.2 Write and review the English Modul B texts; verify completeness test and an English e2e for Proxima Centauri at 10 %

## 6. Modul C – Das galaktische Jahr

- [x] 6.1 Localize stations, scenes, Earth drawings' labels, ruler, rounds texts and `galactic.ts` formatting; verify engine/data tests in both languages ("vor 115 Mio. Jahren" / English counterpart)
- [x] 6.2 Write and review the English Modul C texts; verify completeness test and an English e2e at 360 px that no station text is cut off and the slider does not move

## 7. Modul D – Licht als Zeitmaschine

- [x] 7.1 Localize birth stars (names such as Arktur/Arcturus), stations, figures' labels, facts, ladder and birth-star sentences (`light.ts`, `ladder.ts`, `birth-star.ts`); verify engine tests for all four light/birth sentences in English
- [x] 7.2 Write and review the English Modul D texts; verify completeness test and an English e2e with birth year 1989

## 8. Heute Nacht

- [x] 8.1 Localize objects, stars, pictures' captions, place question, location messages and the „Sternenpark“ label; verify tonight unit tests in both languages
- [x] 8.2 Extend `scripts/build-places.mjs`: GeoNames `cities15000` graded by size (DACH ≥ 15.000, rest of Europe ≥ 50.000, elsewhere ≥ 100.000), German and English names from `alternateNamesV2` (preferred/short names only), admin1 names (German for DACH as today, English from `admin1CodesASCII` elsewhere, English for DACH too), country code instead of country name; verify the script output has ~7.800 places, Munich/München, Milan/Mailand, Edinburgh with Scotland (built: 7.843 places, 929 KB raw, 222 KB gzip, in its own lazy chunk)
- [ ] 8.3 Add the International Dark Sky Places of Europe to the script, each checked against darksky.org with a representative point and time zone; verify Galloway Forest and the existing DACH parks are in the output and the source list in the script header
- [x] 8.4 Load the place list lazily (dynamic import of the JSON, own chunk, started when the page opens) behind a signal; show „Orte werden geladen …“ in the popup until it is ready; verify unit tests for typing before and after loading and that the page renders without waiting for the list
- [x] 8.5 Search and display per language: index German, English and local names (with spelled-out umlauts and without accents), show the current language's name, region as "<admin1>, <country>" with the country from `Intl.DisplayNames` (Germany without country), rank prefix matches first then population; verify unit tests for "Munich", "Mailand", "Edinb", "Lüne" in both languages and that a 20.000-inhabitant French town is absent
- [x] 8.6 Default suggestions: the two dark-sky places nearest to the stored place, else to the largest town in the device's time zone, else two in Germany; verify unit tests for each case
- [x] 8.7 Remove the longitude limit from `engine/region.ts` (guides for 45°–56° N at any longitude); verify unit tests for London and Montreal (steps shown, local times) and Madrid (no steps)
- [x] 8.8 Update the fact sheet's place-list credit (GeoNames, darksky.org) in both languages; verify the fact sheet test
- [x] 8.9 Write and review the English Heute-Nacht texts; verify completeness test and an English e2e for a stored place

## 9. Share cards

- [x] 9.1 Draw cards in the current language with its app name; derive file names per language ("milky-way.png", "birth-star-arcturus.png", "proxima-centauri.png"); verify `share-card.spec.ts` cases for both languages

## 10. Cross-cutting verification

- [x] 10.1 Grep for remaining German literals and `'de-DE'` outside catalogs, German text records and tests; verify the grep returns nothing unexpected
- [x] 10.2 Add e2e: first visit with an English browser shows English; switching to English on a module page keeps its state and address and updates `lang` and title; the choice survives a reload; verify `npm run e2e`
- [x] 10.3 Run axe on every page in English, normal and night mode; verify zero violations
- [x] 10.4 Run `npm run test:coverage` (≥ 85 % lines), `npm run lint` (zero errors) and `npm run build` (no budget errors); verify all pass
- [x] 10.5 Update README with the language feature; verify it mentions both languages and the setting
