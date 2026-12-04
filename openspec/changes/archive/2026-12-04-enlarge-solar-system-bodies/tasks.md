## 1. Sun and Mercury

- [x] 1.1 In `src/app/outward-journey/data/planets.ts` set Mercury's orbit radius (`ORBIT_RADII[0]`) to 23 and move Mercury outwards along its present direction from the Sun to about (−68, −11.3); verify with a unit test that Mercury lies on its orbit (distance to the Sun's centre 23 ± 0.5) and that the order of the orbits is kept
- [x] 1.2 In the solar system layer (`near-layers.ts`) draw the Sun with `SUN_R = 13.5` and its glow scaled by 1.5, and give it a selectable area of `max(24, 2 × SUN_R + 4)`; verify with a unit test that the doubled Mercury lies wholly outside the Sun with at least 2 units to spare, and that the Sun lies inside its selectable area

## 2. Planets and Voyager 1

- [x] 2.1 Draw every planet with `PLANET_SCALE = 2` times `orbit.size` (Saturn's rings included), with a selectable area of `max(28, drawn diameter + 4)` and name offsets derived from half that area; verify with a unit test that each planet's sphere is twice its earlier size and lies inside its selectable area, that each name starts beside its sphere (and its rings) or, for Jupiter and Neptune, below it, and that no two planets overlap
- [x] 2.2 Draw Voyager 1 with `VOYAGER_SIZE = 36`, a selectable area of `max(28, VOYAGER_SIZE + 4)` and its name beyond the picture; change `voyagerY()` so the picture's top edge stays below the header as today; verify with the unit tests of `voyagerY()` (adjusted) that Voyager stays beyond Neptune's orbit where there is room and that its top edge stays at `VOYAGER_SAFE_TOP` on short screens

## 3. Texts

- [x] 3.1 Update `concepts/Module A The Journey Outwards.md` (picture description of "Das Sonnensystem", German and English): Voyager 1 at the edge as a small picture of the probe, no longer "the smallest object"; verify by reading the changed lines

## 4. Layout and end-to-end

- [x] 4.0 Move Jupiter on its orbit from 40° to 54° (about (22.5, 97.1)) and put Voyager's name centred below the probe (design decision 5); verify with the unit tests that Jupiter lies on its orbit and that Voyager's name starts below the picture
- [x] 4.1 Add an e2e check in `e2e/outward-journey.e2e.ts`: at "Das Sonnensystem" on 390 × 844, 384 × 832, 320 × 640 and 1440 × 900, Jupiter is about twice as wide as before relative to its orbit, Mercury lies outside the Sun, the names keep 10 px and are visible on top, and no body or name overlaps the header, the stage texts, the distance readout or the scale bar's selectable areas (on 320 × 640 without Neptune and Uranus, design decision 6); run it and verify it passes
- [x] 4.2 Run the existing Modul A e2e tests for Voyager 1 (close-up, short phone); select Jupiter by its name in the new e2e check (no such test existed); verify they pass
- [x] 4.3 Look at the stage on phone sizes and on desktop in the browser, including the zoom from "Erde und Mond" to "Das Sonnensystem" and on to "Benachbarte Sternensysteme"; verify no overlap and a smooth transition, and report any collision back before adjusting anything else

## 5. Finish

- [x] 5.1 Retake `docs/screenshots/a3-sonnensystem.jpg` (1440 × 900, German, as before) and verify it shows the larger bodies
- [x] 5.2 Run `npx ng test --watch=false` (line coverage at least 85 %), `npm run lint` (zero errors) and the Modul A e2e tests; verify all pass
