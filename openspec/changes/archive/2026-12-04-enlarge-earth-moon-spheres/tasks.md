## 1. Larger spheres

- [x] 1.1 In `src/app/outward-journey/scene/layers/near-layers.ts` set `EARTH_VIEW_R` to 40 and update its doc comment ("gut zwölfmal"); verify with a unit test that the Earth sphere's radius is 40 units, the Moon's is `40 × 1,737.4 / 6,371` (≈ 10.9), and `TRUE_SIZE` still brings both back to true size (`EARTH_R / 40`)
- [x] 1.2 Derive the Moon's hit area (at least 28 px, at least the sphere's diameter plus a small margin) and the offset of its name (hit centre + Moon radius + 4 px) from `MOON_VIEW_R`; verify with a unit test that the name starts outside the sphere and the whole sphere lies inside the hit area, and that clicking the name "Mond" still opens the Moon close-up (existing overlay test)
- [x] 1.3 Verify with a unit test that the name "Erde" sits centred below the enlarged sphere (design decision 3) and, with "Planeten in die Lücke", still moves next to the shrunken sphere; and that the planets in the gap keep their positions (start at the Earth's true edge, almost fill the gap)

## 2. Texts

- [x] 2.1 Change the fact sheet line of "Erde und Mond" in `src/app/outward-journey/data/stages.ts` ("gut zwölfmal grösser") and `stages.en.ts` ("just over twelve times larger"); verify with a unit test that ties the wording to `EARTH_VIEW_R / EARTH_R` (12.5)
- [x] 2.2 Update `concepts/Module A The Journey Outwards.md` (picture description of "Erde und Mond" and the fact check table row) to "gut zwölfmal"; verify by reading the changed lines

## 3. Layout and end-to-end

- [x] 3.1 Add an e2e check in `e2e/outward-journey.e2e.ts`: at "Erde und Mond" on phone (390 × 844), small phone (320 × 640) and desktop (1440 × 900) the Earth sphere is about twice as wide as before (≈ 80 base units × layer scale), the names "Erde" and "Mond" keep their font size (11 px before layer scale) and are not covered by the header, the distance readout, the scale bar or the stage texts; run it and verify it passes
- [x] 3.2 Look at the stage on a phone size and on desktop in the browser, including the zoom from "Die Erde" to "Erde und Mond" and "Planeten in die Lücke"; verify no overlap and a smooth transition, and fix anything that collides before going on

## 4. Finish

- [x] 4.1 Retake `docs/screenshots/a2-mond.jpg` (1440 × 900, German, as before) and verify it shows the larger spheres
- [x] 4.2 Run `npx ng test --watch=false` (line coverage at least 85 %), `npm run lint` (zero errors) and the Modul A e2e tests; verify all pass
