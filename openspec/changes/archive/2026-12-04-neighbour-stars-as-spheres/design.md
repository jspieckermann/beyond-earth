## Context

See proposal.md for the motivation. The stage "Benachbarte Sternensysteme" is drawn by the star system layer in `star-layers.ts`, in base units relative to the Earth, scaled as a whole by the journey's zoom transform (names included). Today it draws:

- twelve dots (`DOTS`: the Sun, Alpha Centauri A and B, Proxima, Barnard, the two dots of Luhman 16, WISE 0855-0714, Wolf 359, Lalande 21185, Sirius A and B), 2–9 units across, each a CSS circle with a `box-shadow` glow;
- ten transparent buttons (`STAR_TARGETS`), each a 24 × 24 unit area around a star (A and B split the gap between them), with the name placed by a fixed style per star; their ids are also used by the module "Reisen mit Lichtgeschwindigkeit";
- the 5-light-year ring around `STAR_SUN` (−8.5, −0.5), 22 units per light year.

The Earth marker is not part of the layer: from this stage outwards it is a fixed-size screen element (a 10 px dot with a 4 px ring, its name to the right) placed at the Earth's position, i.e. at the layer's origin, 8.5 units right of the Sun.

The close-ups already draw each star as a sphere: the texture `sonne` (or `saturn` for the brown dwarfs) recoloured with `tintTexture` in the star's `tint`, rendered emissive. The data for this (`texture`, `tint`, `color` per body) lives in `data/planets.ts`. `BodyGlobe`, which draws the Sun and the planets in the solar system layer, has no tint yet.

## Goals / Non-Goals

**Goals:**
- The Sun and the neighbours as glowing, tinted spheres, graded by size as in the chosen mockup, each surface visible on a phone.
- The same look as the close-ups, from the same data, so a star looks alike in the stage and up close.
- No overlap between spheres, names, the Earth marker and the overlays; every sphere inside its selectable area.

**Non-Goals:**
- No change to the close-ups, the star data, the zoom, the flight through the emptiness, the other stages or the light-speed module.
- No true-to-scale sizes (decided with the user: graded and readable).
- No change to font sizes.

## Decisions

1. **Spheres with `BodyGlobe`, given an optional tint.** `BodyGlobe` gains an optional `tint` input; when set, the loaded texture is recoloured with the existing `tintTexture` before it is drawn, exactly as in the close-ups. Each star is drawn emissive with the texture, tint and colour of its body in the data (`findBody(id)`), so the stage and the close-up cannot drift apart; the Sun uses `sonne` untinted. The two spheres that have no close-up of their own (Luhman 16's second brown dwarf, Sirius B) reuse Luhman 16's body and a white tint (`#ffffff`). The glow stays a `box-shadow` around each sphere, scaled with its size (about `0 0 1.4d 0.35d` in the star's glow colour, as in the mockup). Textures load once the view comes near the stage (`loadFrom` a little below the stage's zoom position); until then the disc in the star's colour stands in, as for the planets.
   *Alternatives:* drawing the spheres with CSS (texture as background, a blend for the tint, a gradient for the rim), as in the mockup. Rejected: it looks flatter than the close-ups and duplicates their colouring.

2. **Sizes in one table in the layer.** Diameters in base units: Sirius A 23, Alpha Centauri A 18, the Sun 16, Alpha Centauri B 14, Lalande 21185 13, Proxima, Barnard and Wolf 359 10, both brown dwarfs of Luhman 16 and WISE 0855-0714 9, Sirius B 6.5 (the chosen mockup, about 1.3 times the first one). Larger stars stay larger; the white dwarf is the smallest.

3. **Positions relative to the Sun; companions turned around the Sun.** Every star's position is stored relative to the Sun, at its distance as today. Where two spheres would overlap (Alpha Centauri A and B, the two of Luhman 16, Sirius A and B), the companion is turned around the Sun, keeping its distance from it, by just enough that the spheres are at least 2 units apart; the direction is the one that keeps its name and its neighbour's name clear. So all distances from the Sun stay to scale (the directions were simplified already). Implementing showed that Alpha Centauri B (3.96 instead of 4.37 light years) and Sirius B (8.32 instead of 8.6) were not at their true distance before; both now stand at their main star's distance, as the spec asks. Alpha Centauri B is turned until it lies wholly right of A, so the two selectable areas can still split the space between them with a vertical line. The pairs Luhman 16 and Sirius get one selectable area around both spheres, with the name beyond the pair.

4. **The Sun moves clear of the Earth marker, the star field with it.** The Earth marker stays at the Earth's position (the layer's origin) and keeps its screen size (radius about 9 px with its ring). The Sun's centre moves from 8.5 to about 22 units left of the Earth, so its sphere (radius 8) leaves at least 2 px to the marker's ring at the smallest unit (0.8 px per base unit). Since positions are relative to the Sun (decision 3), the whole star field and the ring move with it.
   *Alternatives:* moving only the Sun (would change every distance), or moving the marker (it marks where the Earth is and is shared by all later stages).

5. **Selectable areas and names derived from the drawn size.** Each star's selectable area becomes `max(24, d + 4)` units square around its centre; Alpha Centauri A and B still split the space between them. Names are placed beside (or, for the Sun, Proxima and Luhman 16, below) the selectable area as today, with their offsets derived from the area's size instead of fixed values, so a larger sphere pushes its name out; the names of Alpha Centauri B and Sirius move right with their spheres. The browser check found two collisions on 320 × 640 that existed before this change: Luhman 16's name ran under the collapsed scale bar's stage name, and the ring's name "5 Lichtjahre" touched the stage heading. Decided with the user: Luhman 16's name moves below the pair, and the ring's name sits just inside the ring's lowest point; the end-to-end check covers both.

6. **Texts.** A fact is added to the stage, in German and English: the stars are drawn much larger than to the scale of their distances, otherwise they would be invisibly small. The stage's alt text says the Sun is a glowing sphere instead of "ein heller Punkt" / "a bright point"; the concept's picture description follows.

## Risks / Trade-offs

- [Larger spheres and moved names on phones reach the scale bar, the distance readout or the stage texts] → check at 320 × 640, 384 × 832, 390 × 844 and 1440 × 900 in German and English; if anything collides, the overlays keep priority and the collision is reported back before adjusting anything else.
- [Twelve canvases at about four pixels per base unit cost a little drawing time when the stage is reached] → accepted; they are small, drawn once after their texture loads, and the textures are shared with the close-ups.
- [Moving the star field 13.5 units left shifts the picture slightly] → the ring and all stars move together; the composition stays the same.
- [Turning companions around the Sun changes their direction slightly] → directions are simplified already and the fact sheet says so.
- [Screenshot `docs/screenshots/a4-alpha-centauri.jpg` becomes outdated] → retake after implementation.

## Follow-up after the browser check

7. **The brown dwarfs show their bands.** The tint squeezed every texture's brightness to 70–100 % so the Sun's granulation would not turn into patches. Saturn's bands, which the brown dwarfs borrow, kept only about 9 % of variation that way, invisible in their dark tint: Luhman 16 and WISE 0855-0714 looked like flat discs. The contrast a tint keeps now depends on the texture (`tintContrast`): 0.3 for the Sun's surface as before, 1.8 for the banded one, which strengthens the bands. The stage, the close-ups and the pictures in Modul B use the same rule.

8. **The Earth marker shows the Earth.** The marker's blue dot becomes a 12 px Earth sphere (`BodyGlobe` with the texture `erde`, lit almost from the front), inside the same pulsing glow. With its ring it reaches 10 px from the Earth's place instead of 9, so the Sun moves from 22 to 23.5 units left of the Earth (decision 4) to keep 2 px between them at 0.8 px per base unit.
