## Why

At the stage "Benachbarte Sternensysteme" of Modul A, the Sun and its neighbours are plain coloured dots with a glow. One stage earlier the Sun and the planets are spheres with their real surfaces, and the close-ups already show every neighbour as a glowing, tinted sphere. Drawing the stars as such spheres in the stage too makes them recognisable as suns of different kinds (yellow, orange, red dwarfs, brown dwarfs, the white Sirius) and keeps the look of the journey consistent. The mockup on the canvas "Mockup Modul A – Benachbarte Sternensysteme als Kugeln" (about 1.3 times its first sizes) was chosen.

## What Changes

- At "Benachbarte Sternensysteme", the Sun and every neighbouring star are drawn as glowing spheres with a real surface, tinted as in their close-ups: the Sun's surface for the Sun and the stars, a banded surface for the brown dwarfs Luhman 16 and WISE 0855-0714. Each keeps a soft glow in its colour.
- The sizes are graded and much larger than to scale, so every surface can be seen: Sirius A 23, Alpha Centauri A 18, the Sun 16, Alpha Centauri B 14, Lalande 21185 13, Proxima Centauri, Barnards Pfeilstern and Wolf 359 10, the two brown dwarfs of Luhman 16 and WISE 0855-0714 9, the white dwarf Sirius B 6.5 base units across.
- The companions move a little apart so their spheres do not overlap: Alpha Centauri B and Sirius B a few units further out from their main stars, the two brown dwarfs of Luhman 16 apart from each other. The names of Alpha Centauri B and Sirius move a little to the right, clear of the larger spheres.
- The whole star field, the 5-light-year ring included, moves a little to the left, so the larger Sun lies clear of the Earth marker, which stays at the Earth's place. The distances from the Sun stay to scale.
- Every selectable area grows where needed, so a sphere is never larger than the area that selects it.
- The fact sheet says that the stars are drawn much larger than to scale; the stage's picture description (alt text, German and English) says the Sun is a glowing sphere, no longer a bright point.
- Font sizes are not changed.

## Capabilities

### New Capabilities

### Modified Capabilities
- `outward-journey`: the requirement "Stage pictures and details" says that at "Benachbarte Sternensysteme" the Sun and its neighbours are glowing spheres with their surfaces, much larger than to scale and graded by size, that the fact sheet says so, and that the Sun's sphere is not covered by the Earth marker.

## Impact

- Code: `src/app/outward-journey/scene/layers/star-layers.ts` (the star system layer: spheres instead of dots, sizes, positions of the companions, selectable areas, the Sun's place next to the Earth marker); `src/app/outward-journey/scene/layers/body-globe.ts` (an optional tint, as the close-ups already use).
- Texts: `src/app/outward-journey/data/stages.ts` and `stages.en.ts` (one fact and the picture description of the stage); `concepts/Module A The Journey Outwards.md` (picture description, German and English).
- Tests: unit tests of the star system layer; an e2e check of the stage at phone and desktop sizes; the existing e2e tests that select stars there.
- Screenshots: `docs/screenshots/a4-alpha-centauri.jpg` becomes outdated.
- The module "Reisen mit Lichtgeschwindigkeit" uses only the list of selectable stars (their ids), which does not change.
- No new dependencies; no changes to the close-ups, other stages, the zoom or the flight through the emptiness.
