## Context

Angular 22 (standalone, signals, `@Service`, zoneless/OnPush), Vitest + jsdom, Playwright + axe. Every text is a German literal: in templates, in typed data files (`outward-journey/data/planets.ts` with fields such as `name`, `dative`, `line`, `aha`, pre-formatted `distance: '149,6 Mio. km'`), in pure engine functions that build sentences with plurals and grammar (`light-speed-journey/engine/travel.ts`, `time-machine/engine/light.ts`, `galactic-year/engine/galactic.ts`), in route titles (`app.routes.ts`, `APP_TITLE`) and in about twelve `Intl`/`toLocaleString` calls fixed to `'de-DE'`. Settings follow one pattern: a `@Service` with a private signal, read from and written to `LocalStore` (`NightMode`, `JourneySettings`), mirrored to the DOM in an `effect`. Unit and e2e tests select many elements by their German text.

See proposal.md for the motivation and specs/localization for the behaviour.

## Goals / Non-Goals

**Goals:**
- One reactive source for the language; every text is derived from it with `computed()`, so a switch re-renders in place and keeps component state.
- Missing or misspelt English texts fail `tsc`, not the user: catalogs are typed against one shape.
- Engines stay pure and testable: they receive the language (or a formatter) as an argument instead of reading a service.
- Each module's texts stay in its own lazy chunk.

**Non-Goals:**
- More than two languages, right-to-left support, translated addresses, server-side rendering or prerendered language variants.
- Translating `concepts/` or the specs' quoted German texts (the localization spec maps them).
- Fetching translations at runtime (JSON files, a CMS).

## Decisions

### 1. Own `Language` service with a signal, no library
`core/language.ts`: `type Lang = 'de' | 'en'`; `@Service() class Language` with `current: Signal<Lang>`, `set(lang)`, storage key `be.language.v1` via `LocalStore`. Initial value: stored value if valid, else `detectLanguage(navigator.languages)` (pure function: first entry starting with `de` or `en` wins; `de` also when German appears and English does not; default `en`). An `effect` sets `document.documentElement.lang`.
Alternatives: `@angular/localize` (build per language, reload on switch, two hosting paths: rejected by the user); Transloco (extra dependency, string keys not type-checked).

### 2. Typed catalogs per feature, German as the shape
Each feature gets `i18n.ts`:
```ts
const de = { back: 'Zurück zum Himmel', generations: (n: number) => n === 1 ? '…eine Generation' : `…${n} Generationen` } ;
export type Messages = typeof de;               // functions for sentences with values or plurals
const en: Messages = { back: 'Back to the sky', generations: (n) => … };
export const MESSAGES: Record<Lang, Messages> = { de, en };
```
Components: `protected readonly t = localized(MESSAGES)` (helper in `core/language.ts` returning `computed(() => MESSAGES[lang()])`); templates read `t().back`. Sentence functions take values, so word order and plurals are per language rather than glued together. Alternative: flat string keys with `{{ 'key' | translate }}` pipe: rejected, no type checking and an impure pipe.

### 3. Data files: German texts stay with the facts, English texts in a typed overlay
The German records stay as they are: they hold the checked numbers and the German texts together, and the existing data tests keep guarding them. Next to each data file, `<file>.en.ts` holds the English texts as `Record<Id, XxxText>`, where `XxxText = Pick<Xxx, ...text fields...>`, so every id needs every text field (a missing one fails `tsc`). An accessor per language merges them, built once per language (`perLanguage`): `planets(lang)`, `findBody(id, stage, lang)`, `stages(lang)`, `credits(lang)`. Text that is built from parts (the fact lines of a planet, back labels) is a function or record per language. German-only grammar fields (`dative`) carry the form English needs ("Mars" in "On Mars I would be 16."). Selectors such as `findDestinations(query)` get the language and search the names of that language.
Alternatives: moving every German text into a separate record by id (as first planned): same type safety, but a large mechanical move through the subject-reviewed data files with no gain; `{ de, en }` objects inline per field: doubles the long data files and buries the numbers.

### 4. Formatting helpers per language
`core/format.ts`: `LOCALE: Record<Lang, string> = { de: 'de-DE', en: 'en-GB' }` and cached `number(lang, opts)`, `date(lang, opts)` factories. `en-GB` gives "Wednesday 18 November" and metric habits; numbers in en-GB match the spec ("1,234.5"). Unit words ("Mio./Mrd.", "million/billion") live in the catalogs of the features that use them (short scale for English). All twelve `'de-DE'` call sites switch to these helpers with the language passed in; `toLocaleLowerCase` for slugs and search uses the language's locale. `tonight/engine/time.ts` keeps its `en-US` parts formatter: it parses parts and never shows them.

### 5. Titles through a `TitleStrategy`
Routes declare a title key (`title: 'settings'` or the module slug) instead of a German string; a custom `TitleStrategy` resolves it with the page-title catalog and the app name of the current language, and an `effect` re-applies the title when the language changes. `moduleTitle`/`moduleHeading` resolvers read the localized module list. Alternative: titles set by each page component: scatters the format "<page> · <app>" again.

### 6. Language choice in settings: a radio group
A `role="radiogroup"` with two native `<input type="radio">` (arrow keys, exposed selection for free), labels "Deutsch" `lang="de"` and "English" `lang="en"`, styled like the existing setting rows with 44 px targets. A switch was rejected: two languages are not on/off, and a third language would break it.

### 7. Live text and fixed rooms
Live regions (`aria-live`) hold only settled announcements; switching the language does not re-announce them (the page simply re-renders). The fixed rooms of Modul C (station title, sentence, caption) are CSS heights sized for the longest German text, not measured at runtime. English texts are written to fit the same rooms; an e2e check at 360 px in English guards it (task 6.2).

### 8. Tests keep German as the default
`TestBed` and Playwright run with the language fixed to German (a test provider that seeds `be.language.v1 = 'de'`; Playwright sets `locale: 'de-DE'` and stores the choice), so the existing suites stay valid. New tests: `detectLanguage` cases, `Language` storage and `lang`, catalog completeness (every key in both languages, no empty strings, English catalogs contain no umlauts/ß as a smell test), formatters, English variants of the sentence functions, the settings radio group, an e2e that switches language on a module page and keeps its state, and axe runs on every page in English.

### 9. Worldwide place list for "Heute Nacht"
- **Data:** `scripts/build-places.mjs` (run by hand) reads GeoNames `cities15000`, `admin1CodesASCII` and `alternateNamesV2`. Size grading by country: DE/AT/CH ≥ 15.000, other European countries ≥ 50.000, rest ≥ 100.000 (≈ 7.800 towns, 929 KB raw, 222 KB gzip). Each entry: local `name`, optional `de`/`en` names (GeoNames preferred or short names in that language, only when they differ), `admin1` per language where known (German names for DACH as today, English names from GeoNames elsewhere and for DACH in English), ISO `country` code, rounded coordinates, `tz`, `pop`, `dark`. Country names come from `Intl.DisplayNames(lang, { type: 'region' })` at runtime, so no country table ships. Alternatives: ≥ 15.000 worldwide (~33.000 places, ~3 MB: too heavy outdoors on a weak network); Europe only (leaves out English speakers in North America and Australia).
- **Dark-sky places:** the European International Dark Sky Places are kept as a hand-checked list in the script (source and check date in its header), like the DACH parks today.
- **Loading:** the JSON is loaded with a dynamic `import()` into its own chunk, started when the Heute-Nacht page opens, and held in a signal; search, nearest town and default suggestions read it once it is there. It is an app file from the own origin, so privacy and offline rules stay as they are. Alternative: keep it in the page chunk (blocks the page by ~150 KB gzip); fetch from `public/` (needs its own cache busting).
- **Search:** the index holds every name variant (local, de, en) normalized and spelled out; display picks `name[lang] ?? name`. Ranking: prefix match before infix, then population.
- **Guides:** `ROUTE_REGION` keeps only the latitude band 45°–56° N; the longitude limit came from the old list, not from the sky.
- **Stored places:** a stored listed place is matched back by coordinates (±0,001°) and any of its names, so places stored before the change (German names) are still recognised; its display name and region then follow the language.

## Risks / Trade-offs

- [The English texts are a large writing job (~3,000 fragments) and quality matters more than coverage speed] → Work module by module (tasks group per module); the catalog types make gaps visible; a native-level review pass per module is a task of its own.
- [Moving text out of data files risks breaking the subject reviews' checked facts] → Numbers stay where they are; existing data unit tests run unchanged in German; text moves are mechanical and done before translating.
- [Longer English texts overflow fixed rooms (Modul C stations, share cards, home labels)] → Measurement per language (decision 7); e2e screenshots at 360 px in English for the tight places.
- [The place list grows from 111 KB to ~930 KB raw (222 KB gzip)] → Own lazy chunk, loaded in the background; budget checked in the build task; the size grading can be tightened in the script if needed.
- [GeoNames exonyms are uneven (missing or odd preferred names)] → Only preferred/short names are used, a small override table in the script fixes known cases (as `GERMAN_NAMES` does today), and unit tests pin the important cities.
- [Guides written for Central Europe may read oddly elsewhere in the band (e.g. "über den Alpen")] → The English and German route texts are checked for place-specific wording during the Heute-Nacht task.
- [Bundle grows by the second language] → Catalogs live in their feature's lazy chunk; only core/home/settings texts enter the initial bundle, well below the 500 kB warning.
- [German compounds in sentence-building engines do not map 1:1] → Sentence functions per language instead of shared templates with inserted words.

## Migration Plan

Stored places from the old list are matched by coordinates (decision 9). Other stored data is unaffected; the new key `be.language.v1` is additive. Existing users without the key get browser detection, so German browsers see no change. Rollback is a revert of the change; no data migration.

## Open Questions

- Exact English wording of the poetic greetings and module subtitles: written during implementation and reviewed per module; does not affect structure.
