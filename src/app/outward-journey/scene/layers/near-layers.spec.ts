import { ORBIT_RADII, PLANETS, SUN_OFFSET } from '../../data/planets';
import { STAGES } from '../../data/stages';
import { STAGE_EN } from '../../data/stages.en';
import {
  EARTH_R,
  EARTH_VIEW_R,
  MOON_HIT,
  MOON_LABEL_LEFT,
  MOON_VIEW_R,
  PLANET_SCALE,
  SATURN_RINGS,
  SUN_HIT,
  SUN_R,
  TRUE_SIZE,
  VOYAGER_HIT,
  VOYAGER_LABEL_TOP,
  VOYAGER_POSITION,
  VOYAGER_SAFE_TOP,
  VOYAGER_SIZE,
  planetLayout,
  voyagerY,
} from './near-layers';

describe('Earth and Moon spheres', () => {
  it('draws the Earth with a radius of 40 units and the Moon in the true ratio', () => {
    expect(EARTH_VIEW_R).toBe(40);
    expect(MOON_VIEW_R).toBeCloseTo((40 * 1_737.4) / 6_371, 6);
    expect(MOON_VIEW_R).toBeCloseTo(10.9, 1);
  });

  it('brings both spheres back to their true size', () => {
    expect(TRUE_SIZE).toBe(EARTH_R / 40);
    expect(EARTH_VIEW_R * TRUE_SIZE).toBeCloseTo(EARTH_R, 9);
  });

  it('keeps the whole Moon inside its selectable area and its name outside the sphere', () => {
    expect(MOON_HIT).toBeGreaterThanOrEqual(28);
    expect(MOON_HIT).toBeGreaterThan(MOON_VIEW_R * 2);
    expect(MOON_LABEL_LEFT).toBeGreaterThan(MOON_HIT / 2 + MOON_VIEW_R);
  });

  it('names the enlargement in the facts as it is drawn', () => {
    const factor = EARTH_VIEW_R / EARTH_R;
    expect(factor).toBe(12.5);
    // "gut zwölfmal" / "just over twelve times": more than 12, less than 13.
    expect(Math.floor(factor)).toBe(12);
    const de = STAGES.find((s) => s.id === 'mond')?.facts ?? [];
    expect(de.some((f) => f.includes('gut zwölfmal grösser'))).toBe(true);
    expect(STAGE_EN.mond.facts.some((f) => f.includes('just over twelve times larger'))).toBe(true);
  });
});

const distanceToSun = (p: { x: number; y: number }) => Math.hypot(p.x - SUN_OFFSET.x, p.y - SUN_OFFSET.y);
const planet = (id: string) => PLANETS.find((p) => p.id === id) ?? PLANETS[0];
/** Original sizes in the data, the planets' drawn diameters before the enlargement. */
const EARLIER_SIZES: Record<string, number> = { merkur: 7, venus: 10, erde: 11, mars: 8, jupiter: 20, saturn: 16, uranus: 12, neptun: 12 };

describe('Sun and Mercury', () => {
  it('puts Mercury on its slightly wider orbit and keeps the order of the orbits', () => {
    expect(ORBIT_RADII[0]).toBe(23);
    expect(distanceToSun(planet('merkur').orbit)).toBeCloseTo(23, 0);
    expect(Math.abs(distanceToSun(planet('merkur').orbit) - 23)).toBeLessThan(0.5);
    expect([...ORBIT_RADII]).toEqual([...ORBIT_RADII].sort((a, b) => a - b));
    expect(new Set(ORBIT_RADII).size).toBe(ORBIT_RADII.length);
  });

  it('puts Jupiter a little further along its orbit, at 54°, clear of the scale bar on phones', () => {
    const jupiter = planet('jupiter').orbit;
    expect(Math.abs(distanceToSun(jupiter) - ORBIT_RADII[4])).toBeLessThan(0.5);
    expect((Math.atan2(jupiter.y - SUN_OFFSET.y, jupiter.x - SUN_OFFSET.x) * 180) / Math.PI).toBeCloseTo(54, 0);
  });

  it('draws the Sun one and a half times as large, inside its selectable area', () => {
    expect(SUN_R).toBe(13.5);
    expect(SUN_HIT).toBe(31);
    expect(SUN_HIT).toBeGreaterThan(SUN_R * 2);
  });

  it('keeps the doubled Mercury wholly outside the Sun with at least 2 units to spare', () => {
    const mercury = planet('merkur');
    const gap = distanceToSun(mercury.orbit) - planetLayout(mercury).size / 2 - SUN_R;
    expect(gap).toBeGreaterThanOrEqual(2);
  });
});

describe('Planets in the solar system', () => {
  it('draws every planet twice its earlier size, inside its selectable area', () => {
    expect(PLANET_SCALE).toBe(2);
    for (const p of PLANETS) {
      const layout = planetLayout(p);
      expect(layout.size, p.id).toBe(EARLIER_SIZES[p.id] * 2);
      expect(layout.hit, p.id).toBeGreaterThanOrEqual(28);
      expect(layout.hit, p.id).toBeGreaterThan(layout.size);
    }
    expect(planetLayout(planet('jupiter')).hit).toBe(44);
    expect(planetLayout(planet('saturn')).hit).toBe(36);
  });

  it("widens Saturn's rings with the planet", () => {
    const saturn = planetLayout(planet('saturn'));
    expect(saturn.halfWidth).toBeCloseTo((32 * SATURN_RINGS) / 2, 9);
  });

  it('starts each name beside its sphere (and rings), or below it for Jupiter and Neptune', () => {
    for (const p of PLANETS) {
      const l = planetLayout(p);
      if (p.id === 'jupiter' || p.id === 'neptun') {
        expect(l.labelBelow, p.id).toBe(true);
        expect(l.labelLeft, p.id).toBe(l.hit / 2);
        expect(l.labelTop, p.id).toBe(l.hit / 2 + l.size / 2);
      } else {
        expect(l.labelBelow, p.id).toBe(false);
        expect(l.labelLeft, p.id).toBeGreaterThan(l.hit / 2 + l.halfWidth);
        // Same height relative to the planet's centre as before.
        expect(l.labelTop - l.hit / 2, p.id).toBe(-16);
      }
    }
  });

  it('lets no two planets overlap, Saturn with its rings', () => {
    const reach = (p: (typeof PLANETS)[number]) => {
      const l = planetLayout(p);
      return p.id === 'saturn' ? l.halfWidth : l.size / 2;
    };
    for (const a of PLANETS) {
      for (const b of PLANETS) {
        if (a.id < b.id) {
          const d = Math.hypot(a.orbit.x - b.orbit.x, a.orbit.y - b.orbit.y);
          expect(d, `${a.id}–${b.id}`).toBeGreaterThan(reach(a) + reach(b));
        }
      }
    }
  });
});

describe('Voyager 1', () => {
  it('draws the probe twice as large, inside its selectable area, with its name below the picture', () => {
    expect(VOYAGER_SIZE).toBe(36);
    expect(VOYAGER_HIT).toBe(40);
    expect(VOYAGER_LABEL_TOP).toBeGreaterThanOrEqual(VOYAGER_HIT / 2 + VOYAGER_SIZE / 2);
  });

  it('stays at its place just outside Neptune when there is room above', () => {
    expect(voyagerY(500, 1.18)).toBe(VOYAGER_POSITION.y);
    expect(distanceToSun(VOYAGER_POSITION)).toBeGreaterThan(ORBIT_RADII[7]);
    expect(VOYAGER_POSITION.y).toBeLessThan(planet('neptun').orbit.y);
  });

  it('stays beyond Neptune’s orbit on desktop, a little lower so the larger picture keeps clear of the header', () => {
    // 1440 × 900: focus at 405 px, 1.18 px per base unit.
    const y = voyagerY(405, 1.18);
    expect(y).toBeGreaterThan(VOYAGER_POSITION.y);
    expect(y - VOYAGER_POSITION.y).toBeLessThan(5);
    expect(distanceToSun({ x: VOYAGER_POSITION.x, y }) - VOYAGER_SIZE / 2).toBeGreaterThan(ORBIT_RADII[7]);
  });

  it('moves down on short screens, keeping the top edge of the picture where it was', () => {
    // 390 × 664: focus at 259 px, 0.874 px per base unit.
    const unit = 0.874;
    const y = voyagerY(259, unit);
    expect(y).toBeGreaterThan(VOYAGER_POSITION.y);
    const top = 259 + (y - VOYAGER_SIZE / 2) * unit;
    // The earlier, 18 units large picture had its top edge 9 units above VOYAGER_SAFE_TOP.
    expect(top).toBeCloseTo(VOYAGER_SAFE_TOP - 9 * unit);
  });
});
