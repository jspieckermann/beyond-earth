## Why

At the stage "Das Sonnensystem" of Modul A, the planets are small dots on a phone: Mercury, Mars and Venus are only a few pixels across, so their real surfaces and the light from the Sun hardly come across. Drawing the bodies twice as large makes them recognisable as worlds, while the orbits and their distances stay as they are.

## What Changes

- At "Das Sonnensystem", the eight planets are drawn twice as large as now (for example Mercury 7 → 14, Jupiter 20 → 40 base units); Saturn's rings grow with Saturn.
- The Sun is drawn 1.5 times as large as now (radius 9 → 13.5 base units), not twice: twice would make it reach Mercury's orbit (radius 18). Its glow grows with it.
- Mercury's orbit widens from radius 18 to 23 base units, with Mercury moved outwards along the same direction from the Sun: otherwise the doubled Mercury (radius 7) would overlap the larger Sun. It stays well inside Venus's orbit (34).
- Voyager 1 is drawn twice as large (its picture 18 → 36 base units) and stays at the edge, beyond Neptune's orbit and below the header.
- Every selectable area grows where needed, so a body is never larger than the area that selects it; each name stays next to its body (beside it, or below it for Jupiter, Neptune and Voyager 1) without overlapping it.
- Jupiter moves a little further along its orbit (from 40° to 54° below the Sun's horizontal), so the larger Jupiter stays clear of the scale bar's selectable areas on phones; Voyager's name moves below the probe, clear of the scale bar.
- All other orbits, the asteroid belt, the positions of the other planets and the Sun's position stay unchanged.
- On short phones (640–667 px high) Neptune's orbit is taller than the free space between the header and the stage text, so Neptune lies partly under the distance readout and Uranus touches the stage text, as before this change (only larger). Fixing that would mean drawing the stage smaller there; decided with the user to accept it.
- Font sizes are not changed anywhere.
- The concept's picture description no longer calls Voyager 1 "the smallest object"; the fact sheet ("much larger than the scale of the orbits") stays as it is.

## Capabilities

### New Capabilities

### Modified Capabilities
- `outward-journey`: the requirement "Stage pictures and details" says that at "Das Sonnensystem" the planets and Voyager 1 are drawn twice and the Sun one and a half times as large as before, that Mercury lies wholly clear of the Sun, and no longer that Voyager 1 is the smallest object.

## Impact

- Data: `src/app/outward-journey/data/planets.ts` (Mercury's orbit radius and position, Jupiter's position on its orbit).
- Code: `src/app/outward-journey/scene/layers/near-layers.ts` (the solar system layer: drawn sizes of the planets, the Sun and Voyager 1, their selectable areas, the name offsets and Voyager's safe distance from the header).
- Texts: `concepts/Module A The Journey Outwards.md` (picture description of "Das Sonnensystem", German and English).
- Tests: unit tests of the solar system layer and of Voyager's position; an e2e check that the bodies are larger and the names are not covered at phone and desktop sizes; the existing Voyager and planet-name e2e tests.
- Screenshots: `docs/screenshots/a3-sonnensystem.jpg` becomes outdated.
- No new dependencies; no changes to the planet close-ups, other stages, the Earth marker or the zoom.
