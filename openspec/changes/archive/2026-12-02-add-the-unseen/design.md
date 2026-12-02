## Context

The app is Angular 22 (standalone components, signals, `@Service`, Signal Forms), Vitest + jsdom, Playwright + axe, in two languages (`core/i18n.ts`, `perLanguage`) with the night-sky tokens of `src/styles.css`.

**Modules today:**
- Modules A–D have dedicated lazy routes. "Sterne zählen" (E, `sterne-zaehlen`) and "Das Unsichtbare" (F, `das-unsichtbare`) still go through the generic `module/:slug` placeholder route.
- `core/models.ts` fixes `MODULE_IDS = A…F`.
- `core/exploration-progress.ts` stores explored letters under `be.explored.v3` and already migrates two older keys.
- `home/data/modules.ts` holds the texts and the hand-placed star places (phone stage 390 × 600 and normalised `wide` places) of six modules.

**Branches:**
- Modul A (`outward-journey/data/stages.ts`) and Modul C (`galactic-year/data/scenes.ts`) both offer a fact-sheet branch with the slug `das-unsichtbare`. Modul A's stays; Modul C's is removed (2 Dec 2026).
- `core/fact-sheet.ts` renders branches as `routerLink` with optional `queryParams`. Modul B already uses `ziel`/`stufe`.

**What Modul E can reuse:**
- `ExplorationProgress`, `LayoutMode`, `MATCH_MEDIA`, `FactSheet`.
- Modul A's `Credit` type.
- Asset scripts (`scripts/build-journey-assets.mjs`, `scripts/build-pictures.mjs`) that download originals once, cut them with `sharp`, write WebP and commit the outputs.

**Sources:** behaviour is defined in `specs/the-unseen` and the four deltas, content in `concepts/Module E The Unseen.md`, and the look follows the canvas mockup "Modul E Mockup".

**Project rules:** no third-party requests at run time, WCAG AA with zero axe violations, 85 % line coverage, lint clean, and e2e tests for most requirements.

## Goals / Non-Goals

**Goals:**
- **Reproducible pictures.** One reproducible asset script for the survey pictures. It is the only place where projections and crops are handled, and the app only shows finished WebP files.
- **Safe renumbering.** Removing a module letter must be safe: types, stored progress, routes, home places and every test that names letters move together.
- **Familiar patterns.** Reuse Modul C/D's patterns (route page + embeddable component, `variant` input, `completed` output, settled announcements, the page header).

**Non-Goals:**
- Reprojection or tiling at run time. There are no zoomable sky maps.
- A general "module registry" refactor. Letters stay a literal union.
- X-ray/UV views and the guided journey (see proposal).
- The way to the centre, dark matter, the band of all light and the closing sentence (dropped on 2 Dec 2026, see proposal).

## Decisions

### 1. Feature structure and route
```
src/app/the-unseen/
  the-unseen-page.ts            route component: variant=freies-erkunden, reads ?teil=lichter
  the-unseen.ts|.html|.css      embeddable component: inputs variant, startPart; output completed; page state
  i18n.ts                       all texts in de/en (perLanguage), like the other modules
  data/views.ts                 the five views: id, file stem, credit id, sentence, explanation, alt text
  data/credits.ts               credits of the five survey pictures
  data/picture-sources.json     per picture: source URL or Commons title, projection, crop (read by the script)
  ui/view-switcher.ts           radio group + picture with cross-fade + credit line
  ui/width-loader.ts            image loader for the view pictures
```
`app.routes.ts` gets `{ path: 'module/das-unsichtbare', data: { pageName: moduleTitle('E') }, loadComponent }` before `module/:slug`, like A–D.

**Alternative considered:** reusing Modul D's folder for shared picture components. Rejected, because the modules stay independent and only data and pure helpers are imported.

### 2. Removing "Sterne zählen" and renumbering
- **Module letters:** `MODULE_IDS = ['A','B','C','D','E'] as const`. TypeScript then flags every `Record<ModuleId, …>` and every literal `'F'`. That is the checklist for `modules.ts` texts, previews and tests.
- **Slug:** `sterne-zaehlen` disappears from `PLACES`, so `knownModule` sends its address home without a special case.
- **Stored progress:** a new key `be.explored.v4`. `load()` tries v4, then v3, v2 and the first-version key, each with a letter map straight to the new letters:
  - v3 `{A,B,C,D, F→E}` (E dropped)
  - v2 `{A, B, C→D, E→C, F→E}` (v2's D = Sterne zählen dropped)
  - first version `{A, C→B, D, F→C, G→E}` (B Sandkorn-Welt and E Sterne zählen dropped)

  Mapping straight to v4 instead of chaining migrations keeps each map readable and testable in isolation. The old key is removed after the move, as today.

**Alternative considered:** keeping the letter F and leaving a gap. Rejected, because the concept now calls the module E, and specs, tests and texts would disagree with it.

### 3. Five stars spread evenly
The current six places (phone and `wide`) describe the band's path well. A small one-off helper, run by hand and not shipped, treats them as a polyline from A's place to F's place. It samples five points at equal arc length, so the first and last stay where A and F are today. The results are written into `PLACES` as plain numbers. Label sides are then chosen per point as before: right on the lower left, left near the top-right edge. Checks:
- the existing e2e layout tests (`home-layouts.e2e.ts`: no overlaps, labels inside the screen at all listed sizes);
- a new unit test for the spacing rule of the spec (neighbouring arc distances differ by at most 25 %);
- the preview anchor `WIDE_PREVIEW_ANCHOR`, re-checked against the new places.

**Alternative considered:** computing places at run time from a band curve. Rejected, because places are content, hand-tuned per layout, and runtime geometry would make the layout tests harder to reason about.

### 4. Survey pictures: one script, one projection
A new script `scripts/build-unseen-assets.mjs` follows `build-journey-assets.mjs`. It downloads each original once into `.asset-cache/`, reads `data/picture-sources.json` and writes `public/unseen/img/<view>-{480,960,1920}.webp`. (The infrared centre `zentrum-ir-{480,960}.webp` was dropped with „Der Weg ins Zentrum“; `picture-sources.json` keeps an empty `photos` list.)

**Output projection:** galactic plate carrée (equirectangular), longitude +90°…−90° from left to right (east on the left, as in the sky) and latitude +60°…−60°. That is a 3 : 2 picture with the centre in the middle. All five views therefore share the same pixels-per-degree and the same centre.

**Input projections:** each source states its projection:
- `car`: a plain crop and resize;
- `mollweide` or `aitoff`: the script reprojects to `car` with the inverse formulas, in plain JS over `sharp`'s raw pixel buffer, using bilinear sampling.

This covers the usual all-sky releases without adding `astropy`/`healpy`.

**Chosen sources** (checked on 1 Dec 2026, recorded in `credits-review.md`):

| View | Source | Projection in | Licence |
| --- | --- | --- | --- |
| Sichtbar | NOIRLab AllSky-18, Gaia DR3 star map | car (10000 × 5000) | CC BY-SA 3.0 IGO (ESA/Gaia/DPAC, A. Moitinho) |
| Nahes Infrarot | NOIRLab AllSky-14, 2MASS | car (10000 × 5000) | CC BY 4.0 |
| Fernes Infrarot | IRIS 100 µm (reprocessed IRAS), rendered by NASA SkyView | car, rendered already cut | public |
| Radio | Haslam et al. 408 MHz, rendered by NASA SkyView | car, rendered already cut | MPIfR: educational, non-commercial use |
| Gamma | Fermi bubbles map, NASA/DOE/Fermi LAT/D. Finkbeiner et al. | hammer (Hammer-Aitoff) | public domain |

The NOIRLab set has no far-infrared map, and its 21 cm map shows no bright centre, so far infrared and radio come from SkyView, which renders any survey straight into the wanted cut (`Projection=Car&Coordinates=Galactic&Position=0,0&Size=180,120`). SkyView returns grey data. The script maps it through a colour scale (far IR: black → deep red → orange → pale yellow; radio: black → deep blue → cyan → white), which the fact sheet explains as translated colours. The Fermi bubbles map is reprojected from Hammer-Aitoff; a visual comparison of Mollweide and Hammer-Aitoff showed edge artefacts only for Mollweide.

A unit test reads the manifest the script writes (sizes per file) and checks that all five views have identical dimensions and an entry in `data/credits.ts`.

**Alternative considered:** cutting each source by eye. Rejected, because the spec requires the centre at the same place in every view, which only a common projection guarantees.

### 5. View switcher and loading
- **Markup:** `ViewSwitcher` renders a `role="radiogroup"` of five native radio inputs styled as pills. Native radios give arrow-key behaviour and announcements for free.
- **Pictures:** two stacked `<img>` (`NgOptimizedImage`, `ngSrcset` 480/960/1920, `sizes` matching the content width). The chosen view is eager. On choosing another, the new image loads into the back layer and fades in (300 ms opacity) once `load` fires. Under reduced motion it swaps at once.
- **Announcement:** a polite live region announces the view's sentence once after the swap.

**Alternative considered:** preloading all five views. Rejected for data use on phones; one image at the chosen width is a few hundred kB.

### 6. Entry from A
- Modul A's branch gains `queryParams: { teil: 'lichter' }`. `FactSheet` already passes it on.
- `TheUnseenPage` reads `teil` once and passes `startPart` to the component. After first render the component scrolls the part's heading into view (`behavior: 'smooth'`, or `'auto'` under reduced motion) and focuses it (`tabindex="-1"`).
- An unknown `teil` is ignored, so the page starts at the top.
- Modul C's branch "Was hält die Sonne auf ihrer Bahn?" is removed (2 Dec 2026): it pointed at the dark-matter part, which no longer exists.

### 7. No picture card
The card "Was mein Auge nicht sieht" with "Bild teilen" was dropped on 2 Dec 2026. `ShareCard` and `ShareCardDialog` stay unchanged by this change.

### 8. Variants, completion, layout
- **Variants:** `variant="hauptreise"` filters views to `sichtbar | nah-ir | radio`, shows the short entry and ends with the closing line and "Weiter" → `completed.emit()`. No route uses it yet; a component test covers it.
- **Completion:** choosing a view other than "Sichtbar" calls `markExplored('E')`.
- **Layout:** like Modul C/D. On phones everything is in one column. On desktop (`LayoutMode`) the band picture spans the content width at its natural 3 : 2 ratio.

## Risks / Trade-offs

- **[A licensed survey image does not show what the sentence says]** → Resolved on 1 Dec 2026: the gamma view uses the bubbles map, and the radio view's texts were changed to the 408 MHz continuum (fast particles in magnetic fields) after asking.
- **[Haslam 408 MHz is free for educational, non-commercial use only]** → Fits this free, non-commercial app. The credit line names the restriction; a commercial use would need another radio map.
- **[Reprojection quality** of low-resolution all-sky maps] → Prefer `car` sources. Resize after reprojecting at the source's native resolution, and compare by eye in the PR.
- **[Asset size]** → 1920 px only for wide screens via `sizes`. WebP quality around 70, so each view at 960 px stays well under 300 kB.
- **[Renumbering breaks stored progress or tests in other features]** → Unit tests for every migration path. The TypeScript union makes leftover `'F'` a compile error. A grep for "Sterne zählen", "sterne-zaehlen" and "A, B, C, E, D, F" is part of the tasks.
- **[New star places collide with labels on small phones]** → Use the existing `home-layouts.e2e.ts` matrix, and adjust label sides per place before tweaking positions.

## Migration Plan

1. Ship code, assets and the v4 migration together; on first start, stored progress moves to `be.explored.v4` once.
2. **Rollback:** an older build reads `be.explored.v3`, which no longer exists after migration, so it starts with no explored modules. That is acceptable for this offline app (no account, cosmetic state only).
3. At archive: update the Purpose of `openspec/specs/home-screen/spec.md` from six to five modules (Purpose is not part of the delta).

## Open Questions

- None.
