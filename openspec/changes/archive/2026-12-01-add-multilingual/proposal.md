## Why

"Die Milchstrasse erleben" is German only: every text, every number and date format and the declared document language are fixed to German. The app should also reach English speakers. The longer translation waits, the more German text sits in data files and sentence-building functions (now about 3,000 fragments across five modules), so the app becomes bilingual now, before the next module is added.

## What Changes

- The app is offered in **German and English**. All visible text, text for assistive technology, document titles, fact sheets, share cards and announcements exist in both languages.
- **Language on first visit:** German when the browser prefers German, otherwise English. Once the user chooses a language, that choice is stored on the device and wins.
- **Language setting:** the settings page gets a third control, „Sprache“ / "Language", with the choices "Deutsch" and "English". The change takes effect at once, without reloading and without leaving the page, like night mode and vibration.
- The **document language** (`lang` of the page) follows the current language; the language names in the selector carry their own language.
- **Number and date formats** follow the language (German: `1.234,5`, „Mittwoch, 18. November“; English: `1,234.5`, "Wednesday 18 November"). Units and large numbers use the language's own words ("Mio./Mrd. Lichtjahre" ↔ "million/billion light-years").
- The English name of the app is **"Experience the Milky Way"**; document titles read "<page> · Experience the Milky Way".
- Share cards are drawn in the current language, including their file names (for example "proxima-centauri.png", "birth-star-arcturus.png", "milky-way.png").
- Unchanged: addresses (`/heute-nacht`, `/module/zeitmaschine`, …) stay as they are in both languages; the concept documents in `concepts/` stay German.
- **Heute Nacht worldwide:** the place list grows from the German-speaking countries to towns worldwide, graded by size (DACH from 15.000 inhabitants, rest of Europe from 50.000, elsewhere from 100.000), plus the International Dark Sky Places of Europe. Places are named in the current language where a common name exists ("Mailand"/"Milan"), and found by German, English and local names. The list loads in the background, so it does not slow down the page. The guides „So findest du es“ apply to every place between 45° and 56° North, at any longitude (London, Paris, Montreal), not only to Central Europe.
- Existing specs keep quoting the German texts. A new rule states that each quoted German text stands for its English counterpart when the app is in English, and that "German number format" and "German long form" in any spec mean the format of the current language. Requirements that say "The page SHALL be in German" change to "in the current language".

## Capabilities

### New Capabilities
- `localization`: the two languages, choosing the language on first visit, storing the choice, the document language, language-dependent number and date formats, the rule that quoted German texts in all specs have an English counterpart, and accessibility of the switch between languages.

### Modified Capabilities
- `settings`: the settings page holds a language choice in addition to the two switches.
- `home-screen`: the home screen and the document language are no longer fixed to German; the date follows the current language.
- `outward-journey`: module entry no longer fixed to German.
- `light-speed-journey`: module entry no longer fixed to German.
- `galactic-year`: module entry no longer fixed to German.
- `time-machine`: module entry no longer fixed to German.
- `tonight`: page entry no longer fixed to German; worldwide place list with names per language and European dark-sky places; guides depend on latitude only.
- `share-cards`: cards and their file names follow the current language; the English app name appears on English cards.

## Impact

- **Code:** a new core service for the language (signal, storage, browser detection, `lang` attribute) and small helpers for number, date and plural formatting; every component template and every data file with text (`outward-journey/data/planets.ts`, `stages.ts`, `tonight/data/objects.ts`, `galactic-year/data/stations.ts`, `scenes.ts`, `time-machine/data/*`, `light-speed-journey/data/*`, `home/data/modules.ts`, fact sheets, share cards); the about twelve places with a fixed `'de-DE'`; route titles in `app.routes.ts`; the settings page.
- **Content:** English texts for all modules have to be written and checked for meaning, not only translated word by word (poetic greetings, history anchors, sentences built from parts).
- **Tests:** unit tests and e2e tests that find elements by German text keep running in German (the test setup fixes the language); new tests cover English, the switch, the stored choice, detection and `lang`; axe runs in both languages.
- **Place data:** `scripts/build-places.mjs` is extended to read GeoNames `cities15000`, `admin1CodesASCII` and the German/English alternate names; about 7.800 places (~930 KB raw, ~220 KB gzip) in their own lazily loaded chunk; the European dark-sky places are checked by hand against darksky.org.
- **Dependencies:** none added.
- **Bundle:** both languages' texts ship with each lazy module chunk; the initial bundle grows only by the shared texts of the home screen and settings.
