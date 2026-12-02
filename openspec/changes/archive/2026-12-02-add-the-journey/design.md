## Context

The app is Angular 22 (standalone components, signals, `@Service`), Vitest + jsdom, Playwright + axe, in two languages (`core/i18n.ts`, `Language`, `localized`), with the night-sky tokens of `src/styles.css`.

**Today:**
- **Routes:** `/reise` is a placeholder route (`placeholderRoute('reise', common('journey'))`). The router binds route parameters to component inputs (`withComponentInputBinding`) and scrolls to the top on navigation.
- **Module variants:** every module component (`OutwardJourney`, `LightSpeedJourney`, `GalacticYear`, `TimeMachine`, `TheUnseen`, `Tonight`) has a `variant` input with a main-journey value and a `completed` output. Its page passes the free value. Each has texts, data and tests used only by the main-journey value: `MAIN_JOURNEY_*` lists, `closingMain`, `next`, `explanationCompact` and the views' `explanation`.
- **Reusable pieces:** `MODULE_TEXT` (titles and lines of the modules), `ExplorationProgress`, `LayoutMode` (`phone` | `tablet` | `desktop`), `MATCH_MEDIA` + `REDUCED_MOTION_QUERY`. The night mode tints all `img` globally.
- **Mockup:** "Die Reise · Tutorial-Mockup" fixes the look: dark card, small caps label, serif heading and line, sans description, screenshots in rounded frames, „Eintauchen“ filled, „Zurück“ as text and „Weiter“ outlined.

## Goals / Non-Goals

**Goals:**
- A small, static tutorial: data and texts in one place, no logic beyond navigation.
- Pictures that cannot drift silently from the app: made by one script from the running app, checked by a test against a manifest.
- Remove the main-journey variants completely, so that each module has one code path again.

**Non-Goals:**
- Embedding modules in the tutorial, storing progress, or opening the tutorial by itself.
- Changing how any module behaves at its own address.

## Decisions

### 1. One route, one page, cards as data
```
src/app/the-journey/
  the-journey-page.ts|.html|.css   route component: reads the card slug, renders the card, dots and controls
  data/cards.ts                    the six cards: slug, kind (module | closing), module id, picture ids
  data/pictures.ts                 picture ids per card, their manifest entries, alt texts DE/EN
  data/shots.json                  manifest written by the shot script (file → width, height)
  i18n.ts                          descriptions A–E, closing card, controls, announcements (DE/EN)
```
- **Route:** `app.routes.ts` replaces the placeholder with `{ matcher: journeyMatcher, loadComponent }`. The matcher accepts `reise` and `reise/<slug>` and binds `<slug>` to the page's `card` input. One route config means the page stays mounted between cards, so the slide transition works and focus can be moved deliberately.
- **Unknown slugs:** navigate to `/reise` with `replaceUrl`.
- **Card slugs:** card 1 (Modul A) lives at `/reise` itself; the other modules use their own slugs from `home/data/modules.ts` (`lichtgeschwindigkeit` … `das-unsichtbare`), plus `heute-nacht` for card 6. „Eintauchen“ links to `/module/<slug>`, and the browser's back button returns to the card.

**Alternative considered:** one component with the card in local state and a single address. Rejected, because the spec wants addresses per card and back navigation from a module to its card.

### 2. Pictures: one script, per language and device
- **Script:** `scripts/build-journey-shots.mjs` uses Playwright (already a dev dependency) against a running app (`--url`, default `http://localhost:4200`).
- **Fixed example data:** for each language (`de`, `en`) and each device (`phone` 390 × 844, `desktop` 1440 × 900) it opens a fresh context with:
  - `localStorage` set for the language, birth year 1989 and the place Hamburg (keys as the app stores them);
  - `reducedMotion: 'reduce'`;
  - a fixed clock: 26 Nov 2026, 21:00 Europe/Berlin.

  It then visits each picture's address and state with a short recipe: a URL plus a few key presses or clicks, as the e2e tests do.
- **Output:** each shot is written as `public/the-journey/img/<lang>/<id>-<device>.webp` (WebP, quality 75; phone shots resized to 480 px wide, desktop shots to 1280 px), plus `src/app/the-journey/data/shots.json`.
- **Picture ids:**

  | Id | Recipe |
  | --- | --- |
  | `a-erde` | `/module/reise-nach-draussen` |
  | `a-sonnensystem` | stage 3 via the scale bar |
  | `a-milchstrasse` | stage 5 via the scale bar |
  | `b-proxima` | `/module/lichtgeschwindigkeit`, Proxima Centauri, speed 1 % |
  | `c-runde` | `/module/galaktisches-jahr`, the slider one round back |
  | `d-geburtsstern` | `/module/zeitmaschine` with the stored birth year |
  | `d-lichtleiste` | the same, scrolled to the light ladder |
  | `e-sichtbar` | `/module/das-unsichtbare` |
  | `e-nah-ir` | one step on the view slider |
  | `heute-nacht` | `/heute-nacht` with Hamburg |

- **Check:** `--check` verifies that all files exist. A unit test checks that every picture id of `data/cards.ts` has all four files in the manifest, and that every picture has a non-empty alt text in both languages.

**Alternative considered:** reusing `docs/screenshots`. Rejected, because those are German only, partly outdated (Modul E still shows „Bild teilen“), and made by hand.

### 3. Showing the right picture
- `NgOptimizedImage` with a small loader builds `the-journey/img/<lang>/<id>-<device>.webp` from the current `Language` and `LayoutMode`: `phone` → `phone`, otherwise `desktop`.
- **Language switch:** a language switch changes the signal, so the `src` changes in place without leaving the card.
- **Loading:** pictures of the shown card are eager. Those of the neighbouring cards are prefetched with `<link rel="prefetch">` in the page, and all others are not loaded.

### 4. Guidance and focus
- **Controls:**
  - Dots are `<button>`s with `aria-label` „Karte n von 6: Titel“ and `aria-current="step"` on the current one.
  - „Zurück“ and „Weiter“ are `<a routerLink>` to the neighbouring cards, so they work without script, open in a new tab and keep back navigation consistent.
  - „Eintauchen“ is an `<a routerLink>` to the module.
- **Keys:** a `keydown` handler on the page's host element (`host: { '(keydown)': … }`, not global) handles ArrowLeft and ArrowRight when the event target is not an `input`, `textarea` or `select`.
- **Swipe:** pointer events on the card: a horizontal move over 60 px that is more horizontal than vertical navigates. Vertical scrolling stays free (`touch-action: pan-y`).
- **Focus:** after each card change (not on the first load), focus moves to the card's `h1` (`tabindex="-1"`). A polite live region writes „Karte n von 6: Titel“ once.
- **Transition:** a CSS `@keyframes` slide of 24 px plus a fade (250 ms). The direction comes from comparing the old and new card index. It is turned off under `prefers-reduced-motion`.

### 5. Removing the main-journey variants
For each module the `variant` input, the `completed` output, the `explore()`/`free()` computed and every `@if` branch that only served the main journey go. The free branch becomes unconditional.
- **Data and texts:** removed (`MAIN_JOURNEY_VIEWS`, `MAIN_JOURNEY_BETAS`, `closingMain`, `next`, `explanationCompact`, the views' `explanation`, the short main-journey station lists of C and D, Tonight's journey end and skip control).
- **Pages:** the module pages drop the `variant` attribute.
- **Tests:** the tests of the main-journey variants are deleted; the others stay unchanged.

This is mechanical but touches six features, so it comes first in the tasks: the tutorial then builds on modules with one path.

**Alternative considered:** keeping the variants for a possible later use. Rejected: the concepts dropped them, unused code paths rot, and their tests cost time on every run.

### 6. Layout
- **Phones:** one column. Label, heading, line and description, then the pictures in a grid of up to three columns of portrait shots, then „Eintauchen“ and the „Zurück“/„Weiter“ row at the bottom.
- **Tablets held sideways and desktops:** a two-column grid, text left (max. 28rem) and pictures right; several desktop shots stack or sit in a 2-column grid.
- **Dots:** they sit centred at the top, next to "Zurück zum Himmel". The settings gear of the app shell keeps its corner.

## Risks / Trade-offs

- **[Screenshots go out of date when a module changes]** → They are made by one command with fixed data. The README and the script's header say to run it after visible module changes, and the manifest test catches missing files, though not outdated looks.
- **[The shot script depends on selectors and keys of the modules]** → Recipes use the same roles and labels as the e2e tests. A failing recipe stops the script with the picture id.
- **[Asset size: 10 pictures × 2 languages × 2 devices = 40 files]** → WebP at moderate size (phone 480 px, desktop 1280 px); about 2–3 MB in total. Only the current and neighbouring cards load.
- **[Removing the variants breaks something that still used them]** → Nothing routes to them today. TypeScript flags every leftover `variant`/`completed` binding, and the full unit and e2e runs cover the module pages.

## Migration Plan

1. Remove the variants, then add the tutorial, the shots and the route in one change; nothing is stored, so there is nothing to migrate.
2. **Rollback:** an older build shows the placeholder again.
