## Context

The app is built with:
- Angular 22: standalone components, signals, `@Service`.
- Vitest with jsdom for unit tests, and Playwright with axe for e2e tests.
- Two languages, through `core/i18n.ts` and `perLanguage`.
- The night-sky tokens of `src/styles.css`. In night mode, `html.night img` already tints every picture red.

**What exists today:**
- **Modules:** A–E have their own lazy routes before the generic `module/:slug` route. `core/models.ts` fixes `MODULE_IDS = A…E`.
- **Stored progress:** `core/exploration-progress.ts` stores the explored modules under `be.explored.v4`. It migrates three older keys. The v3 map sends F to E, because F was "Das Unsichtbare" there. v4 has never held an F.
- **Home screen:** `home/data/modules.ts` holds the texts and the hand-placed places of five stars, on the phone stage (390 × 600) and as normalised `wide` places.
- **Die Reise:** the tour has one matcher route (`journeyMatcher`), so its page stays while the cards change. `the-journey/data/cards.ts` lists six cards. `scripts/build-journey-shots.mjs` makes the screenshots.
- **Share cards:** `core/share-card.ts` knows five card kinds. The travel card already draws a `CardPicture` with a credit line.
- **Asset scripts:** `scripts/build-unseen-assets.mjs` downloads originals once into `.asset-cache/`, writes WebP files with `sharp` and a size manifest, and has a `--check` mode. Its outputs are committed.
- **Reusable parts:** `core/pinch-step.ts` (`WheelPinch`), `FactSheet`, `ShareCardDialog`, `LayoutMode`, `ExplorationProgress`, and the page header pattern ("Zurück zum Himmel", heading, settings link).

**Sources:** the specs in this change define the behaviour. The content is in `concepts/Module F Eyes in Space.md`, and the look follows the canvas mockup "Modul F: Die Augen im All – Mockup". See proposal.md for the motivation.

**Project rules:** no third-party requests at run time, WCAG AA with zero axe violations, 85 % line coverage, a clean lint, and e2e tests for most requirements.

## Goals / Non-Goals

**Goals:**
- **One page for the whole module:** the start, the gallery and the comparison are views of one route component. The page stays while the address changes.
- **Pure layout and zoom maths:** where the picture sits, where the text goes and how far the picture may be zoomed and moved are pure functions with unit tests. The components only apply them.
- **One asset script** for every picture, including the alignment of the comparison pairs. The app only shows finished WebP files of known size.
- **The sixth module everywhere at once:** the type, stored progress, home places, journey and tests change together, as in the renumbering of add-the-unseen.

**Non-Goals:**
- A general zoom/gallery library or a new dependency.
- Deep zoom with tiles. The largest file is 2560 px on the long side.
- Entries from Modul A, a picture archive, video and sound (see the proposal and the concept).
- A "module registry" refactor. Letters stay a literal union.

## Decisions

### 1. Feature structure
```
src/app/eyes-in-space/
  eyes-in-space-page.ts       route component: reads number / vergleich from the address
  i18n.ts                     all texts in de/en: start, stories, picture texts (keyed by stem), facts, alt texts, controls
  data/pictures.ts            the gallery: 20 entries (telescope, number 1–20, file stem, year, compare pair) and the two telescope photos
  data/credits.ts             credit wording, licence, source URL per picture
  data/picture-sources.json   per picture: official page, original URL, crop/transform (read by the script)
  data/pictures.json          size manifest written by the script (width, height, widths per stem)
  layout/fit.ts               pure: picture box in its area, the gallery layout per screen
  layout/zoom.ts              pure: clamp scale 1–4, clamp pan, zoom about a point, step sizes
  ui/start.ts                 both telescopes: text, photos, the comparison, sheet with both stories
  ui/versus.ts                the comparison table with its drawings to scale (mirrors, spectrum, distance line)
  ui/gallery.ts               stage: picture, chrome, paging, announcements, explored state
  ui/zoom-surface.ts          pointer, wheel and key gestures → zoom.ts; tap/double-tap
  ui/picture-text.ts          name, sentence, line, links; placed by fit.ts
  ui/comparison.ts            two aligned pictures + native range input as the line
  ui/telescope-facts.ts       fact table of a telescope (in the start's sheet)
```
The modules stay independent: Modul F imports only `core/` and nothing from other features.

### 2. One route with a matcher
`eyesMatcher` matches `module/augen-im-all` with up to two more segments, `<n>[/vergleich]`. It binds them as `n` and `compare` inputs of the page. The route is registered before `module/:slug`, with page name `moduleTitle('F')`. The same page instance survives every move within the module, so pictures can change without a reload and the transitions can run.

The page parses the address into a `View`:
```
{ kind: 'start' }
{ kind: 'picture', n }    n = 1…20
{ kind: 'compare', n }
```
An address that does not parse leads to `/module/augen-im-all` with `replaceUrl`. That covers numbers outside 1–20, the earlier addresses with a telescope, and `vergleich` after a picture without a partner.

Paging uses `router.navigate` and push history entries. That is what gives back navigation and shared links. Nothing is stored about where the user was.

**Alternative considered:** separate routes per part. Rejected, because the page would be destroyed on every change, which breaks the slide transitions and focus handling. The tour already uses a matcher for the same reason.

### 3. Pictures: one script, fixed widths, known sizes
`scripts/build-eyes-assets.mjs` follows `build-unseen-assets.mjs`. For each entry of `picture-sources.json` it:
- downloads the original from the official page once into `.asset-cache/eyes/`;
- writes `public/eyes/img/<stem>-{640,1280,1920,2560}.webp`, sized by the long side (smaller originals stop at their own size), at WebP quality about 72. Panoramas wider than 2 : 1 also get `-5120`, decided with the user on 6 Dec 2026, so that they stay sharp when zoomed (since decision 14 no gallery picture is that wide);
- writes `data/pictures.json` with the exact width and height of each stem;
- supports `--check`, which only checks that all outputs exist.

The app knows each aspect ratio before any picture loads. So the layout (decision 5) is fixed from the first frame and never jumps.

**Comparison pairs:** ESA/Webb publishes both pairs already aligned in identical frames (weic2216f/e and weic2326d/e, found in task 1.1). `picture-sources.json` still holds a transform per pair, which is the identity for both, so that a later pair without an official alignment fits in. The script writes two files of the same size: `cmp-<pair>-hubble-*.webp` and `cmp-<pair>-webb-*.webp`. A unit test checks in the manifest that each pair has identical sizes. The match is checked by eye and noted in `credits-review.md`.

**Sources and rights:** task 1 checks every picture on its official page and records the credit wording, licence and page URL in `credits-review.md` and `data/credits.ts`. A picture that cannot be confirmed is replaced, as the proposal says.

The telescope photos:
- **Hubble:** the STS-61 photo with the crescent Moon, as the proposal records.
- **Webb:** a NASA photo of the golden mirror without recognisable people. If none exists, ESA/Webb's illustration, credited „Illustration“.

**Alternative considered:** hot-linking the official sites or using their tile servers. Rejected: no third-party requests are allowed at run time.

### 4. Loading
- **Picture element:** the picture is an `NgOptimizedImage` with `ngSrcset="640w, 1280w, 1920w"`, `sizes` set from the fitted box width, and `width`/`height` from the manifest.
- **The next picture:** it is preloaded with a hidden `NgOptimizedImage` with the same `ngSrcset`/`sizes`, so the browser picks the same candidate. Nothing else is loaded, which is what the "Only what is needed" scenario asks for.
- **Zoom:** on the first zoom past 1.5×, a second layer with the largest file (`-2560`, or `-5120` for a panorama) is added above the base picture. It fades in once its `load` event fires, or appears at once under reduced motion. Below 1.5× the base picture is enough on every screen, because `sizes` already takes the device pixel ratio into account.

**Alternative considered:** changing `sizes` at run time. Rejected, because `NgOptimizedImage` does not promise to react to it, and a separate layer keeps the base picture visible while the large one loads.

### 5. Layout: picture box and text placement (`layout/fit.ts`)
`fitPicture(viewport, aspect)` returns the contained box, which is never cropped, and the four free margins.

`galleryLayout(viewport, room)` decides where the pictures and their text go, once per screen and never per picture; see decision 14. (Until the second revision of 7 Dec 2026, `placeText` put the text in the bottom margin, the left margin or on the picture over a gradient, depending on each picture.)

**Alternative considered:** a fixed caption bar. Rejected, because the concept forbids bars that take room from the picture.

### 6. Zoom and gestures (`layout/zoom.ts`, `ui/zoom-surface.ts`)
- **State:** `{ scale, x, y }`, applied as a CSS `transform` on a wrapper around the picture layers.
- **Pure helpers:**
  - `zoomAt(state, factor, point)` zooms about a point;
  - `clampPan` keeps the picture edges from leaving the box;
  - the scale is clamped to 1…4.
- **Steps:** keys `+`/`-` multiply by 1.5. Wheel and trackpad pinch zoom smoothly about the pointer; `WheelPinch` stays in use for Ctrl-wheel. A double tap toggles between 1× and 2.5× about the tap point.
- **Gestures:** the surface handles them with Pointer Events:
  - two pointers → pinch;
  - one pointer while zoomed → pan;
  - one pointer at 1× → a horizontal swipe of more than 50 px pages;
  - a tap without movement → toggles the controls after 250 ms, unless a second tap turns it into a double tap.
- **Keys:** at 1×, the arrow keys page. While zoomed, they move the picture by 10 % of the box.
- **Controls:** they are hidden while `scale > 1`. They come back when the picture returns to 1×, through Escape, a double tap or zooming out.
- **Pinch and touch:** `touch-action: none` on the surface keeps the browser from zooming the page.

**Alternative considered:** a gallery library such as PhotoSwipe. Rejected: it would be a new dependency, it brings its own layout and chrome, and it does not provide the margin-text rule.

### 7. Chrome, focus and announcements
- **No "Nur das Bild":** the text and the controls stay; there is no switch (decided on 9 Dec 2026, after a tap toggle and then a switch „Text“). `controlsHidden` is just `zoomed`: while zoomed, the controls are kept in the DOM but set to `inert` and `opacity: 0`, so focus never lands on something invisible. A single tap on the surface does nothing, so a double tap zooms at once, without waiting to rule out a single tap.
- **Announcements:** a polite live region announces „Bild 6 von 20: Krebsnebel, Hubble. <Satz>“ once per change of picture, after the new picture is set. Focus stays on the control that was used. On entering the gallery from the start, focus moves to the picture's name; back on the start, to its heading.
- **Transitions:** a short fade-in of the new picture, none under `prefers-reduced-motion`.

### 8. Comparison
- **Pictures:** two stacked `NgOptimizedImage` with the aligned crops, fitted by `fitPicture`. The Webb layer is clipped with `clip-path: inset(0 0 0 <pos>%)`.
- **The line:** a native `<input type="range">` laid over the box, with an `aria-label` from i18n. It gives keyboard steps and announcements for free; a styled thumb draws the line. It starts at 50, and the arrow keys move it by 5.
- **Closing:** „Schliessen“ and Escape navigate to the picture address without `/vergleich`.

### 9. Fact sheet and sharing
- **Fact sheet:** the existing `FactSheet` is used, with a module-specific style. It is half-transparent black over the lower half, the picture stays visible above, and it uses the same close and focus handling.
- **The start:** its sheet („Mehr über die beiden“) shows each telescope's story and `telescope-facts`, the seven rows as a `<dl>`.
- **Gallery pictures:** their sheet shows the instrument, the colours and one more fact. On each telescope's first picture (Webb 1, Hubble 3) it adds the colour explanation. It ends with „Bild teilen“.
- **Share card:** a new kind `'teleskopbild'` in `core/share-card.ts`, with `CardData.telescopePicture: { name, sentence, credit, picture: CardPicture }`. The `-1280` file is decoded into an image and drawn whole with the existing picture box, followed by the name and sentence as two paragraphs, then the credit line. The file name is `cardFileName(name, lang)`.

### 10. Home screen: six places
- **Letters:** `MODULE_IDS` becomes A–F. TypeScript then lists every `Record<ModuleId, …>` that needs an F: module texts, previews, tests.
- **Texts:** F gets the title „Die Augen im All“, the short label „Augen im All“ and the line „Das All, so nah wie nie.“. In English: "Eyes in space", "Eyes in space", "Space, closer than ever.".
- **Places:** they are recomputed with the method of add-the-unseen. Today's five places form a polyline, and six points are sampled at equal arc length, with A and the top-right end fixed. F takes the top-right end, and the label sides are set per place. `WIDE_PREVIEW_ANCHOR` is checked again.
- **Checks:** the existing unit test for spacing (within 25 %) and the `home-layouts.e2e.ts` matrix.
- **Stored progress:** no new key. v4 has never held an F, and the v3 map keeps `F → E`, so an old F never reaches the new module. One unit test is added for each of the two cases.

### 11. Die Reise: seven cards
- **Data:** `CARDS` gets `{ slug: 'augen-im-all', kind: 'module', module: 'F', target: '/module/augen-im-all', pictures: ['f-start', 'f-klippen'] }` before the closing card.
- **Counts:** they come from `CARDS.length` wherever possible. The places that still hard-code a count, in texts and tests, are changed from 6 to 7.
- **Screenshots:** `build-journey-shots.mjs` gets two shots per language and device: `/module/augen-im-all` and `/module/augen-im-all/12`.

### 12. Explored state
The gallery calls `markExplored('F')` whenever the shown view is a picture with `n >= 3`. That also holds when the picture is opened by a link.

## Risks / Trade-offs

- **[Repository and download size]** 34 stems × 4 widths, plus comparison crops, come to roughly 35–50 MB of committed WebP. → The app loads only one or two files per picture at screen width, and 2560 px only on zoom. If the total goes past 60 MB, the 1920 width is dropped for pictures without fine detail.
- **[An official picture cannot be confirmed or carries a restrictive licence]** → It is replaced as the proposal says and recorded in `credits-review.md`. ESA/Webb pictures need "CC BY 4.0" in the credit, which `credits.ts` enforces through a unit test.
- **[Comparison pairs do not line up well]**, for example because of different fields of view or distortion. → Only the shared part is cropped, and a similarity transform is fitted on hand-picked stars and checked by eye. The Crab Nebula has also expanded between 2005 and 2023, so its filaments line up only roughly; this is accepted and the fact sheet says so.
- **[Gesture conflicts]** between tap, double tap, swipe and pinch, especially on iOS Safari. → One pointer-state machine (decision 6) and Playwright touch e2e tests for each gesture. Buttons and keys stay the main way to operate, and swiping is only an extra.
- **[Contrast of text on bright pictures]** → The gradient strength is checked by an e2e test on the brightest picture, in day and night mode.
- **[A sixth star crowds small phones]** → The existing layout matrix at 320 × 640 has to pass. Label sides are adjusted before positions.
- **[Facts and distances are not yet reviewed]** → They live in `i18n.ts` only, so the open subject review can correct them without code changes.

## Migration Plan

1. Ship the code, the pictures and the six home places together. Stored progress needs no migration.
2. **Rollback:** an older build reads `be.explored.v4`. It ignores an F, because the letter is unknown there and `isModuleId` filters it out.
3. **At archive:** change the Purpose of `openspec/specs/home-screen/spec.md` from five to six modules, and name Modul F in the Purpose of `openspec/specs/the-journey/spec.md`. The Purpose is not part of a delta.

## Open Questions

- The exact version of a few pictures, for example Webb's pillars with NIRCam alone or together with MIRI. This is settled in task 1 against the official pages and does not change the specs or the approach.

### 13. Revision on 7 Dec 2026: one gallery and a common start
The user found the choice between Hubble and Webb unhelpful. The module now shows ten pictures of each telescope in one gallery, names the telescope only quietly on each picture, and puts the information about both telescopes together on the first page.
- **The ten per telescope:** kept are both comparison pairs and the pictures that best cover near to far. Dropped: Schmetterlingsnebel, Blasennebel, Westerlund 2, Sombrerogalaxie and Abell 370 (Hubble); Neptun, Sagittarius C, Tarantelnebel, Pinguin und Ei and Wagenradgalaxie (Webb). Their files, sources, credits and texts are removed, as are the choice crops.
- **Mixed order from near to far:** this lets the reader see both telescopes side by side, and puts both pictures of a comparison next to each other (Krebsnebel 6/7, Säulen 8/9, Hubble first). Ten in a row of one telescope would make the telescope the theme again.
- **Telescope on the picture:** first part of the existing small line, „Webb · ca. 7.600 Lichtjahre · 2022“, so no new element is added to the picture.
- **The start replaces the choice and the telescope pictures:** text, both photos in frames of the same size (cropped lightly to 16 : 10; they are photos of the telescopes, not gallery pictures), one table with a column per telescope, and the stories with the full fact tables in the sheet. The way on („Zu den 20 Bildern“) is sticky at the bottom, so it stays in reach on phones, where the page scrolls.
- **Stems:** files are named `<telescope>-<slug>` without a number, so the order lives in `pictures.ts` alone. Texts are keyed by stem.
- **Addresses:** `/module/augen-im-all/<n>`. The earlier addresses with a telescope lead to the start, like any unknown address.

### 14. Revision on 7 Dec 2026: text in one place, pinch everywhere
The user found paging restless, because the text moved with the shape of each picture (below it, left of it or on it), and wanted to zoom with two fingers.
- **One place per screen, not per picture.** `galleryLayout` depends only on the screen: wider than tall, the text stands in a column at the left (28 % of the width, 280 to 400 px) and the pictures fit into the area to its right; upright, the pictures fit into an area below the top controls and the text stands in a band below it. Phone, tablet and desktop each keep one layout while paging; turning the device can change it.
- **The name never moves.** The texts of all 20 pictures are rendered unseen at the width of their place; the tallest sets where every text starts. So the band, the picture area and the name stay put, also for another language or a larger font. The picture area keeps at least a third of an upright screen; a text that does not fit then scrolls.
- **The text never covers the picture,** so the dark gradient and its contrast test are gone. The arrows stand halfway down the picture area.
- **Pictures chosen for this layout.** Almost square pictures fill most of the area on every screen. Andromeda (4.3 : 1) was a thin strip on phones and became the Blasennebel; the Phantomgalaxie (7 : 4) became the Wagenradgalaxie; Webb's pillars (1 : 1.7) are cut to 4 : 5, keeping all three pillars. The Kosmische Klippen (7 : 4) and the Whirlpool-Galaxie (1.4 : 1) stay, as the best known pictures of their kind. No picture is wider than 2 : 1 any more, so none needs a 5120 px file.
- **Pinch everywhere.** The picture, the text and the controls lie on one gesture surface with `touch-action: none`, so two fingers zoom the picture wherever they touch and Safari's page zoom is prevented. A gesture that starts on the text pages and zooms as on the picture, but a double tap there does not zoom. A trackpad pinch (Ctrl + wheel) now zooms continuously about the pointer, like the fingers, instead of one step per gesture.
