## Why

At the stage "Erde und Mond" of Modul A, Earth and Moon are drawn only about six times larger than to scale. On phones the Moon is a tiny dot and the Earth a small ball, so their real surfaces and the fact that they are spheres hardly come across. Drawing both spheres twice as large again makes them clearly recognisable while the true distance between them, which is the point of the stage, stays as it is.

## What Changes

- At "Erde und Mond", the Earth sphere and the Moon sphere are drawn twice as large as now: about twelve times larger than to scale instead of about six times. Their true size ratio (6,371 km : 1,737 km) is kept.
- Their selectable areas grow with them where needed, so a sphere is never larger than the area that selects it.
- The labels "Erde" and "Mond" keep their font size and stay next to their spheres, without overlapping them.
- The distance between Earth and Moon, the dashed orbit and the angle stay unchanged.
- "Planeten in die Lücke" is unchanged in effect: Earth and Moon still shrink to their true size while the planets are in the gap, and the planets still almost fill it.
- The fact sheet of the stage (German and English) and the concept say "gut zwölfmal" / "just over twelve times" instead of "gut sechsmal" / "just over six times".
- Font sizes are not changed anywhere.

## Capabilities

### New Capabilities

### Modified Capabilities
- `outward-journey`: the requirement "Stage pictures and details" changes the enlargement of the Earth and Moon spheres at "Erde und Mond" from about six to about twelve times larger than to scale.

## Impact

- Code: `src/app/outward-journey/scene/layers/near-layers.ts` (`EARTH_VIEW_R`, Moon radius derived from it, Moon hit area and label offset).
- Texts: `src/app/outward-journey/data/stages.ts` and `stages.en.ts` (fact sheet), `concepts/Module A The Journey Outwards.md` (picture description and fact check table).
- Tests: unit tests of the Earth–Moon layer and the stage facts; an e2e check that the spheres are larger and the names are not covered at phone and desktop sizes.
- Screenshots: `docs/screenshots/a2-mond.jpg` shows the stage and becomes outdated.
- No new dependencies, no changes to other stages, the Earth marker or the zoom.
