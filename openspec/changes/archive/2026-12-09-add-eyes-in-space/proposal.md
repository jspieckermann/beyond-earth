## Why

The concept gained a sixth module on 5 Dec 2026, Modul F „Die Augen im All“ (`concepts/Module F Eyes in Space.md`, canvas mockup "Modul F: Die Augen im All – Mockup"). Modules A–E make sizes, times and invisible light graspable. None of them shows what space really looks like. Modul F does: a gallery of the most impressive pictures of Hubble and James Webb, where **the picture is the module** and every text yields to it.

## What Changes

- **Sixth module F "Die Augen im All"** at `/module/augen-im-all`, in both languages:
  - **The start:** both telescopes on one page, with no choice between them: one short text about both, a photo of each side by side, a drawn table that compares them (in space since, mirror, light, location, operators) and „Zu den 20 Bildern“. „Mehr über die beiden“ opens both stories and fact tables. It always opens with the start.
  - **The gallery:** 20 pictures, ten of each telescope, mixed and ordered from near to far, each with a name, one or two sentences, a quiet line with telescope, distance and year („Hubble · ca. 6.500 Lichtjahre · 2014“), a credit line and a fact sheet („Wie genau weiss man das?“: instrument, meaning of the colours, one more fact). A short explanation of the translated colours comes at each telescope's first picture.
  - **Picture first:** every picture fills the screen on black and is never cropped. The text has one fixed place per screen (below the picture on upright screens, in a column left of it on wide ones), the same for every picture, and never covers the picture. The text always stays; only zooming moves it aside. Pinch (anywhere, also on the text, and on a trackpad), double tap, wheel and keys zoom up to four times, with panning.
  - **Paging:** swipe, edge arrows or arrow keys, with a fine progress bar „4 / 20“. Picture 1 leads back to the start („Zum Anfang“); picture 20 is the end.
  - **Own addresses:** every picture has an address of its own, so back navigation and shared links land on exactly that picture.
  - **Two eyes, one place:** for the Säulen der Schöpfung and the Krebsnebel, „Mit Webb vergleichen“ / „Mit Hubble vergleichen“ opens a slider that lays both pictures exactly on top of each other.
  - **Sharing:** „Bild teilen“ shares the picture with its name, sentence and credit.
  - **Explored:** the module counts as explored when the third picture of the gallery is reached.
  - **Silence:** no sound and no vibration. Nothing moves by itself.
- **Home screen with six stars:** F "Die Augen im All" (short „Augen im All“, line „Das All, so nah wie nie.“) is the sixth and last star along the band. All six stars are spread evenly again on every layout. Stored progress needs no migration: the current store has never held an F, and the old store, where F was "Das Unsichtbare", keeps mapping F to E.
- **Die Reise with seven cards:** a new card 6 for Modul F at `/reise/augen-im-all`. The closing card becomes card 7, and every count goes from six to seven („1 von 7“, seven dots).
- **New share card "Teleskopbild"** in `share-cards`: the gallery picture with name, sentence and credit, named after the picture.
- **Real pictures, bundled:** 30 gallery pictures, two telescope photos and two aligned comparison pairs, only from the official pages of NASA, STScI, ESA/Hubble and ESA/Webb. They are made once by an asset script in several widths and committed. The app loads nothing from third-party servers. No NASA or ESA logos are shown.

**Assumptions recorded here** (from the concept's open questions):
- **Picture selection:** the 30 pictures listed in the concept. A picture whose licence or credit cannot be confirmed on its official page is replaced by another picture of the same telescope from those pages, and the change is noted in `credits-review.md`.
- **Telescope photos:** Hubble shows the NASA photo with the crescent Moon from STS-61 (1993), the first repair, as in the mockup. For Webb, a real NASA photo of the golden mirror is searched for. If none is free of recognisable people, ESA/Webb's official illustration of Webb in space is used and labelled „Illustration“.
- **Zoom resolution:** the largest bundled width is 2560 px on the long side, which keeps pictures sharp at about four times zoom on phones. The full original resolution is not bundled.
- **Comparison alignment:** the two pairs are aligned once in the asset script (rotation, scale, offset per picture) and stored as matching crops. Nothing is aligned at run time.
- **Distances and facts** follow the concept's tables. They join the subject review that is already open; this change does not wait for it.
- **Entries from Modul A** (for example "Mit Webb ansehen" in the Jupiter close-up) stay out of scope. The concept leaves them open.

## Capabilities

### New Capabilities
- `eyes-in-space`: Modul F, covering the choice, the telescope pictures with their history, the two galleries, the text placement, "Nur das Bild", zoom, paging, the telescope switch, addresses per picture, the fact sheets, the colour explanation, the comparison, sharing, completion, credits and image rights, silence, reduced motion, night mode, accessibility, responsive layout, privacy and loading.

### Modified Capabilities
- `home-screen`: six module stars spread evenly in the order A–F, F's texts, previews and the keyboard order with six stars, and the stored-progress rule extended to F.
- `the-journey`: seven cards with the new card for Modul F, its description and pictures, and every count changed from six to seven.
- `share-cards`: a new card type "Teleskopbild".

## Impact

- **Code:**
  - New lazy feature folder `src/app/eyes-in-space/`, with route page, start, gallery, comparison, fact sheet, zoom handling, data and texts.
  - `app.routes.ts` gets routes for `module/augen-im-all` and its sub-addresses.
  - `core/models.ts` changes `MODULE_IDS` to A–F.
  - `home/data/modules.ts` gets six modules with new places.
  - The journey data and texts get a seventh card.
  - `core/share-card.ts` gets the new card kind.
- **Tests:** unit and e2e tests that count five stars or six cards are updated. New unit, component and e2e tests cover Modul F.
- **Assets:**
  - A new script `scripts/build-eyes-assets.mjs` builds `public/eyes/img/*.webp` (several widths) and the comparison pairs from the official originals, downloaded once into `.asset-cache/`. The outputs are committed.
  - `scripts/build-journey-shots.mjs` gets screenshots of Modul F.
  - The app bundle grows by the picture files, which are loaded only when shown.
- **Data on device:** explored state only, under the existing key. No location and no birth year.
- **Dependencies:** none new (`sharp` is already used by the asset scripts).
- **Main specs:** at archive, the Purpose of `home-screen` must say six modules, and the Purpose of `the-journey` must name Modul F.
