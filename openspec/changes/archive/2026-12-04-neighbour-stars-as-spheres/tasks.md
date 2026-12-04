## 1. Tinted spheres

- [x] 1.1 Give `BodyGlobe` (`scene/layers/body-globe.ts`) an optional `tint` input that recolours the loaded texture with `tintTexture` before drawing; verify with a unit test that a tinted globe draws in the tint's colour and an untinted one is unchanged

## 2. The star system layer

- [x] 2.1 In `scene/layers/star-layers.ts` store each star's position relative to the Sun and move the Sun to about 22 units left of the Earth (design decisions 3 and 4); verify with a unit test that every star's distance from the Sun is unchanged (to scale, 22 units per light year) and that the Sun's sphere leaves at least 2 px to the Earth marker's ring at 0.8 px per base unit
- [x] 2.2 Replace the dots by emissive `BodyGlobe` spheres with the texture, tint and colour of each star's body, the sizes of design decision 2 and a glow scaled with the size; turn Alpha Centauri B, the second brown dwarf of Luhman 16 and Sirius B around the Sun until the spheres are at least 2 units apart; verify with unit tests that the sizes are as in the table (Sirius A largest, Sirius B smallest, red dwarfs smaller than the Sun), that no two spheres overlap and that each star uses its close-up's texture and tint
- [x] 2.3 Derive each selectable area (`max(24, d + 4)`, A and B splitting the space between them) and each name's offset from the drawn size; verify with a unit test that every sphere lies inside its selectable area and that every name starts outside its sphere

## 3. Texts

- [x] 3.1 Add the fact that the stars are drawn much larger than to the scale of their distances to the stage "Benachbarte Sternensysteme" (`data/stages.ts`, `data/stages.en.ts`) and change its alt text from a bright point to a glowing sphere; verify with the i18n/data unit tests and by reading the changed lines
- [x] 3.2 Update the picture description of stage 4 in `concepts/Module A The Journey Outwards.md` (German and English); verify by reading the changed lines

## 4. Layout and end-to-end

- [x] 4.1 Add an e2e check in `e2e/outward-journey.e2e.ts`: at "Benachbarte Sternensysteme" on 390 × 844, 384 × 832, 320 × 640 and 1440 × 900, the stars are spheres (Sirius wider than the Sun, the Sun wider than Proxima), no two spheres overlap, the Earth marker does not cover the Sun's sphere, the names keep their font size and are visible on top, and no sphere or name overlaps the header, the stage texts, the distance readout or the scale bar's selectable areas; run it and verify it passes
- [x] 4.2 Run the existing Modul A e2e tests that select stars at this stage (close-ups, axe checks) and the light-speed module's e2e tests; verify they pass
- [x] 4.3 Look at the stage on phone sizes and on desktop in the browser, German and English, including the flight through the emptiness from "Das Sonnensystem" and on to "Die ganze Milchstrasse"; verify no overlap and that nothing but the Earth marker, the distance and the scale bar shows during the emptiness, and report any collision back before adjusting anything else

## 5. Finish

- [x] 5.1 Retake `docs/screenshots/a4-alpha-centauri.jpg` (1440 × 900, German, as before) and verify it shows the spheres
- [x] 5.2 Run `npx ng test --watch=false` (line coverage at least 85 %), `npm run lint` (zero errors) and the Modul A e2e tests; verify all pass

## 6. Follow-up after the browser check

- [x] 6.1 Keep the brown dwarfs' cloud bands visible: make the tint's contrast depend on the texture (softened for the Sun, strengthened for the bands) in the stage, the close-ups and Modul B; verify by a unit test and by looking at Luhman 16 and WISE 0855-0714 on a phone
- [x] 6.2 Draw the Earth marker as a small Earth sphere in its pulsing glow and move the Sun to 23.5 units left of the Earth; verify with the unit and end-to-end checks that the marker does not cover the Sun's sphere, and by looking at it on a phone
