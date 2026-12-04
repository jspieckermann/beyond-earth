## Context

See proposal.md for the motivation. The stage "Erde und Mond" is drawn by the Earth–Moon layer in `near-layers.ts`. Everything in that layer is measured in base units at a true scale where the Earth has a radius of 3.2 units (`EARTH_R`); the Moon's orbit radius follows from it. The spheres are drawn larger than that: the Earth with `EARTH_VIEW_R = 20` units (6.25 × true size, "gut sechsmal"), the Moon with a radius derived from `EARTH_VIEW_R` in the true ratio 1,737.4 : 6,371. "Planeten in die Lücke" scales both spheres by `TRUE_SIZE = EARTH_R / EARTH_VIEW_R` back to their real size, and shifts the Earth's name by `EARTH_VIEW_R − EARTH_R` so it stays next to the shrunken sphere.

The whole layer, labels included, is scaled by the journey's zoom transform. Font sizes are set in the layer's styles and are not touched by this change.

## Goals / Non-Goals

**Goals:**
- Double the drawn size of both spheres through the one constant they are derived from, so the true ratio and the "true size" shrink keep working without further changes.
- Keep both names readable, next to their spheres and inside their selectable areas.

**Non-Goals:**
- No change to the true scale of the layer (`EARTH_R`, `KM_PER_UNIT`), the Moon's distance, its angle, the orbit or the planets in the gap.
- No change to the stage "Die Erde" (its own Earth layer with radius 160), the Sun or the planets of "Das Sonnensystem", the Earth marker or the zoom math.
- No change to font sizes.

## Decisions

1. **Double `EARTH_VIEW_R` from 20 to 40.** The Moon radius (`MOON_VIEW_R`), the Earth's hit area (`earthR * 2`), the Earth's label position (`left: calc(100% + 4px)` of the hit area), the shrink factor `TRUE_SIZE` and the label shift for the gap all derive from it, so one constant carries the whole change. Enlargement becomes 40 / 3.2 = 12.5 × ("gut zwölfmal").
   *Alternative:* a CSS `scale(2)` on the spheres. Rejected: it would stack with the "true size" transform, need its own label offsets and leave the hit areas at the old size.

2. **Derive the Moon's hit area and label offset from its radius.** The Moon button is a fixed 28 × 28 px area and its name sits at a fixed `left: 18px`. With the new radius (about 10.9 units, 21.8 across) the sphere still fits the 28 px area, but the name would start inside the sphere. The label offset becomes `hit centre + moon radius + 4 px`, and the hit area becomes `max(28 px, sphere diameter + small margin)`, both computed from `MOON_VIEW_R`, so the name never overlaps the sphere and the whole sphere stays selectable.
   *Alternative:* keep the fixed values and only move the label by hand. Rejected: the next change of the radius would break it again.

3. **The Earth's name moves below the sphere.** Right of the doubled sphere, the name "Erde" would reach into the selectable area of the scale bar on a 390 px wide phone (the scale bar's buttons start at 242 px, the name would span 239–267 px), so a tap on the name would hit the scale bar. The name sits centred below the sphere on all sizes instead; with "Planeten in die Lücke" it moves up by `EARTH_VIEW_R − EARTH_R` to the shrunken sphere. Decided with the user during implementation.
   *Alternatives:* the name left of the sphere, keeping it right and accepting the overlap, or narrowing the scale bar's buttons (another component, out of scope).

4. **Texts follow the new factor.** The fact sheet line in `stages.ts` / `stages.en.ts` changes from "gut sechsmal" / "just over six times" to "gut zwölfmal" / "just over twelve times"; the concept's picture description and fact check table change the same way. A unit test ties the wording to the constant (12.5 → "zwölf"), so text and drawing cannot drift apart.

## Risks / Trade-offs

- [On small phones the larger Earth could reach the stage texts, the scale bar or the distance readout] → check at 320 × 640, 390 × 844 and 1440 × 900 that the sphere and both names are not covered by any overlay and do not cover the stage texts; if they do, the existing marker area and layout keep priority and the drawn size is reported back before adjusting anything else.
- [The Earth sphere covers more of the gap between Earth and Moon, so the gap looks a little shorter until "Planeten in die Lücke" shrinks the spheres] → accepted; this is the trade-off the request asks for, and the comparison itself is made at true size.
- [The crossfade from "Die Erde" (radius 160) to "Erde und Mond" changes] → the Earth now shrinks less on the way to stage 2; check the transition visually once.
- [Screenshots `docs/screenshots/a2-mond.jpg` become outdated] → retake after implementation.
