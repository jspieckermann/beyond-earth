## Context

See proposal.md for the motivation. The stage "Das Sonnensystem" is drawn by the solar system layer in `near-layers.ts`, in base units that the journey's zoom transform scales as a whole, names included. The positions and drawn diameters of the planets come from `orbit` in `data/planets.ts` (`size` 7–20 units); the orbits (`ORBIT_RADII`, 18–212 units), the asteroid belt and the Sun's offset are separate constants. The layer draws:

- each planet as a sphere of diameter `orbit.size` inside a fixed 28 × 28 unit button centred on the planet, its name at `left: 14 + halfWidth + 3` beside it (Saturn's `halfWidth` includes its rings, 2.3 × its diameter), or for Jupiter and Neptune centred below at `top: 14 + size / 2`;
- the Sun as a sphere of radius 9 with a glow (`box-shadow: 0 0 22px 8px`) and a fixed 24 × 24 unit button;
- Voyager 1 as an 18 × 18 unit picture, a 28 × 28 unit button and its name at `left: 25px`; its vertical position is limited by `voyagerY()` so the probe never rises above `VOYAGER_SAFE_TOP` (84 px), below the header.

`orbit.size` is used nowhere else; the planet close-ups draw their own spheres.

## Goals / Non-Goals

**Goals:**
- Planets and Voyager 1 twice as large, the Sun one and a half times as large, each through one constant.
- Every body inside its selectable area, every name next to its body and readable, nothing under the header, the distance readout, the scale bar or the stage texts.

**Non-Goals:**
- No change to the other orbits, the belt, the other planet positions (except Jupiter's place on its orbit, decision 5), the Sun's position, the planet close-ups, other stages, the Earth marker or the zoom.
- No change to font sizes or to the fact sheet texts (they say "much larger than the scale of the orbits", which stays true).

## Decisions

1. **Scale factors in the layer, sizes in the data unchanged.** `PLANET_SCALE = 2` multiplies `orbit.size` where the layer draws a planet (sphere, rings, label offsets); `SUN_R = 13.5` replaces the literal 9; `VOYAGER_SIZE = 36` replaces 18. `orbit.size` keeps meaning "the planet's size in the picture's original proportions", so the planet sizes in the data stay untouched (only Mercury's orbit and Jupiter's place on its orbit change, see decisions 2 and 5), and each factor sits in one place.
   *Alternative:* double every `orbit.size` in `planets.ts`. Rejected: it spreads the change over eight data entries and hides the factor the request is about.

2. **Sun 1.5 ×, Mercury's orbit 18 → 23.** At radius 18 the Sun would reach Mercury's orbit, so the Sun grows only to 13.5 (glow `0 0 33px 12px`, same factor). Even then the doubled Mercury (radius 7), today 18.4 units from the Sun's centre, would overlap the Sun by about 2 units, and moving it along its orbit cannot help. So Mercury's orbit radius (`ORBIT_RADII[0]`) becomes 23 and Mercury moves outwards along its present direction from the Sun, to about (−68, −11.3): its inner edge then lies 2.5 units outside the Sun, its distance to Venus (radius 10) is about 40 units, and its outer edge (30) stays inside Venus's orbit (34). Decided with the user.
   *Alternatives:* Sun only 1.2 × (Mercury clear by less than a pixel), letting Mercury overlap the Sun's edge, or leaving the Sun as it is.

3. **Selectable areas and name offsets derive from the drawn size.** Each planet button becomes `max(28, drawn diameter + 4)` units square (Jupiter 44, Saturn 36, the others stay 28; Saturn's rings are decoration and may reach beyond). Name offsets use half that button instead of the literal 14: beside the planet `hit / 2 + halfWidth + 3`, below it `hit / 2 + size / 2`. The Sun's button becomes `max(24, 2 × SUN_R + 4)` = 31 units; Voyager's `max(28, VOYAGER_SIZE + 4)` = 40 units, its name below it (see decision 5).

4. **Voyager keeps its top edge below the header.** `voyagerY()` today limits Voyager's centre to `VOYAGER_SAFE_TOP`. With the larger picture it limits the centre so that the picture's top edge stays where it is today: the centre may rise at most to `VOYAGER_SAFE_TOP + (VOYAGER_SIZE − 18) / 2 × unit`. Where there is room above, Voyager stays at its place beyond Neptune's orbit, as today.

5. **Jupiter moves along its orbit, Voyager's name goes below the probe.** The e2e check found that on phones of 384–412 px width the doubled Jupiter reaches into the selectable area of the scale bar's "Erde" stage (at 390 × 844 by 17 × 18 px; before the change already by 7 × 8 px), and that Voyager's name beside the larger picture reaches 4 px into the selectable area of "Universum". Jupiter moves from 40° to 54° on its orbit (to about (22.5, 97.1)), and Voyager's name sits centred below the picture, like Jupiter's and Neptune's (`top: hit / 2 + VOYAGER_SIZE / 2`). Decided with the user. Looking at the result in the browser also showed that Saturn and its rings sat off the centre of their selectable area (by 19 px at 390 × 844; before the change by about 4 px): the button's grid column grew with the rings. The button now has one cell as large as itself (`grid-template: 100% / 100%`), so the rings overflow it on both sides and Saturn's name lies clear of them.
   *Alternatives considered:* moving Uranus and Neptune too. A search over all angles of Jupiter, Uranus and Neptune and all places of Voyager, at seven phone sizes from 320 × 640 to 412 × 915 in German and English, found no layout that is free everywhere: on phones 640–667 px high, Neptune's orbit (about 350 px across) is taller than the free space between the header and the stage text.

6. **Known limit on short phones.** On phones 640–667 px high, Neptune lies partly under the distance readout and Uranus touches the stage text, as before the change (now with larger spheres), and Voyager on such screens stays below the header inside Neptune's orbit, as before. The e2e check covers those sizes without these two planets. Fixing them would need the whole stage drawn smaller there (about 75 %), which the user did not choose.

## Risks / Trade-offs

- [Mercury's orbit is no longer to the scale of the others] → the orbits were already schematic (the fact sheet says the bodies are not to scale); the order of the orbits and the gap to Venus stay.
- [Larger bodies and names on phones can reach the scale bar, the distance readout or the stage texts; Jupiter's and Neptune's names below them move down, Voyager's name moves right towards the scale bar on short phones] → check at 320 × 640, 360 × 640, 390 × 844 and 1440 × 900; if anything collides, the overlays keep priority and the collision is reported back before adjusting anything else.
- [Bodies overlap each other or other orbits' planets] → with the current positions the closest pairs (Saturn's rings and Neptune, Mercury and Venus) stay apart; the unit test checks all pairs.
- [Larger canvases for the sphere textures cost a little more drawing time] → accepted; still a handful of small canvases.
- [Screenshot `docs/screenshots/a3-sonnensystem.jpg` becomes outdated] → retake after implementation.
