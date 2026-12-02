## Why

The home screen still shows six stars, two of them placeholders: "Sterne zählen" and "Das Unsichtbare". On 1 Dec 2026 the concept dropped "Sterne zählen" and made "Das Unsichtbare" Modul E (`concepts/Module E The Unseen.md`, mockup "Modul E Mockup"). Modul E shows how little of the Milky Way the eye sees. Behind the dust, other kinds of light reveal a different galaxy. Modul A ("Was verbirgt der Staub?") and Modul C ("Was hält die Sonne auf ihrer Bahn?") already branch to this module and land on a placeholder.

Revised on 2 Dec 2026: the module keeps only the entry and the five views. The parts „Der Weg ins Zentrum“ and „Was gar nicht leuchtet“, the drawn band of all light, the closing sentence and the picture card "Was mein Auge nicht sieht" with "Bild teilen" are dropped, and with them Modul C's branch.

## What Changes

- **Removal of "Sterne zählen"** (**BREAKING** for the module address and the module letters):
  - The module goes away. Its address `/module/sterne-zaehlen` leads back to the home screen like any unknown module address.
  - "Das Unsichtbare" takes the letter E. The module letters are now A–E.
  - Stored progress is carried over once: "Das Unsichtbare" (stored as F) becomes E, and a stored "Sterne zählen" is dropped.
- **Home screen with five stars:** A "Die Reise nach draussen", B "Reisen mit Lichtgeschwindigkeit", C "Das galaktische Jahr", D "Licht als Zeitmaschine", E "Das Unsichtbare". They sit in this order from lower left to upper right, spread evenly along the band. Every layout (phone, tablet, desktop) gets new star places and label sides. No module stays a placeholder.
- **Modul E "Das Unsichtbare"** at `/module/das-unsichtbare`: **one calm page**, in both languages, where nothing moves by itself. It has an entry and one part:
  1. **Entry:** „Dein Auge sieht nur eine Farbe des Himmels. Hier sind die anderen.“ A short explanation in three paragraphs follows, text only.
  2. **„Ein Band, viele Lichter“:** a panorama of the central Milky Way band in five views: Sichtbar, Nahes Infrarot, Fernes Infrarot, Radio, Gamma. All five show exactly the same part of the sky. Each view has its sentence and a short explanation, and it always starts with "Sichtbar". The pictures are **real sky-survey images**, bundled with the app, each with a credit line.
- **Entries:** Modul A's "Was verbirgt der Staub?" opens Modul E at „Ein Band, viele Lichter“. Modul C's branch "Was hält die Sonne auf ihrer Bahn?" is removed, because Modul E no longer explains dark matter. Modul E itself links to no other module.
- **One fact sheet** at the end of the page covers:
  - false colours
  - the trillionth of light that gets through the dust
  - Jansky
  - the sources of the sky pictures
- **Two variants** as in Modul C and D:
  - **Free exploration** with everything above.
  - **Main journey:** three views (Sichtbar, Nahes Infrarot, Radio), then „Und alles, was du hier siehst, ist alt. Licht braucht Zeit.“ and "Weiter".
- **Explored:** choosing a second view marks E as explored.
- **Silence:** no sound, no vibration.

**Assumptions recorded here** (from the concept's open questions and the 1 Dec 2026 answers):
- **Real survey images now.** One survey per view, cut to the same section. Preferred is one set that already shares one projection across wavelengths. Licences are checked per file and noted in `credits-review.md`, as in Modul A. A view whose image cannot be licensed is not replaced by a drawing. It blocks the change until a licensed image is found.
- **Night mode:** the survey images are tinted red and dimmed like every picture, with no extra note.
- **Panorama section:** galactic longitude −90° to +90° and latitude −60° to +60°. That is wide enough for the centre and tall enough for the gamma-ray bubbles.

Out of scope (later changes): the guided journey "Die Reise" itself; X-ray and ultraviolet views. Dropped on 2 Dec 2026: the way to the centre (Schütze, the infrared centre, the S2 slider, the EHT shadow), dark matter, the band of all light, the closing sentence and the picture card.

## Capabilities

### New Capabilities
- `the-unseen`: Modul E as one page. It covers the entry, the five views with real images, the fact sheet, the entry from A, standing alone otherwise, the two variants, completion, silence, reduced motion, accessibility, responsive layout, privacy and loading.

### Modified Capabilities
- `home-screen`:
  - five module stars, evenly spaced, in the order A–E
  - migration of stored progress (F → E, "Sterne zählen" dropped)
  - previews, keyboard order and examples without "Sterne zählen"
  - no module is a placeholder any more, and the address of "Sterne zählen" leads home
- `outward-journey`: the branch "Was verbirgt der Staub?" goes to Modul E (no longer F) and lands on its first part.
- `galactic-year`: the branch "Was hält die Sonne auf ihrer Bahn?" is removed; Modul C offers no branch any more.

## Impact

- **Code:**
  - New lazy feature folder `src/app/the-unseen/`, with route page, embeddable component, data and the view switcher.
  - `app.routes.ts` gets a dedicated route for `module/das-unsichtbare`.
  - `core/models.ts` changes `MODULE_IDS` to A–E.
  - `core/exploration-progress.ts` gets a new storage key and migration.
  - `home/data/modules.ts` gets five modules with new places.
  - Modul A's branch keeps the slug and gains a target part. Modul C's branch is removed.
- **Tests:** unit and e2e tests that name "Sterne zählen", six stars or the order A, B, C, E, D, F are updated.
- **Assets:**
  - A new script builds `public/unseen/img/*.webp` from the original surveys (downloaded once into `.asset-cache/`). The outputs are committed, and the app never fetches anything at run time.
- **Data on device:** a new key for explored modules (`be.explored.v4`). No birth year, no location.
- **Dependencies:** none new (`sharp` is already used by the asset scripts).
- **Main specs:** at archive, the Purpose of `home-screen` must say five modules instead of six (Purpose is not part of a delta).
