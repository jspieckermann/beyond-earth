import { findBody } from '../../data/planets';
import { MARKER_EARTH_R } from '../../ui/earth-marker';
import { STAR_SPHERES, STAR_SUN, STAR_TARGETS, StarSphere, UNITS_PER_LIGHT_YEAR } from './star-layers';

const sphere = (body: string) => STAR_SPHERES.filter((s) => s.body === body);
const one = (body: string) => sphere(body)[0];
/** Light years from the Sun as the close-up states it ("ca. 4,37 Lichtjahre"). */
const statedDistance = (s: StarSphere) => Number(/([\d,]+) Lichtjahre/.exec(findBody(s.body).distance)?.[1].replace(',', '.'));
const at = (s: StarSphere) => ({ x: STAR_SUN.x + s.dx, y: STAR_SUN.y + s.dy });

describe('Neighbouring stars as spheres', () => {
  it('places every star at its true distance from the Sun', () => {
    for (const s of STAR_SPHERES.filter((x) => x.body !== 'sonne')) {
      const lightYears = Math.hypot(s.dx, s.dy) / UNITS_PER_LIGHT_YEAR;
      expect(Math.abs(lightYears - statedDistance(s)), s.body).toBeLessThan(0.1);
    }
  });

  it('keeps the Sun clear of the Earth marker at the Earth’s place', () => {
    // The marker: a 12 px Earth sphere with a 4 px ring around the Earth (the layer's origin), at 0.8 px per base unit at least.
    const sunRight = STAR_SUN.x + one('sonne').d / 2;
    expect(-sunRight * 0.8).toBeGreaterThanOrEqual(MARKER_EARTH_R + 4 + 2);
  });

  it('grades the sizes: Sirius A largest, Sirius B smallest, red dwarfs smaller than the Sun', () => {
    const sizes = STAR_SPHERES.map((s) => s.d);
    expect(sphere('sirius')[0].d).toBe(Math.max(...sizes));
    expect(sphere('sirius')[1].d).toBe(Math.min(...sizes));
    expect(one('sonne').d).toBe(16);
    expect(one('alpha-centauri-a').d).toBeGreaterThan(one('sonne').d);
    for (const red of ['proxima', 'barnard', 'wolf-359', 'lalande-21185']) {
      expect(one(red).d, red).toBeLessThan(one('sonne').d);
    }
    expect(sphere('luhman-16')).toHaveLength(2);
  });

  it('lets no two spheres overlap', () => {
    STAR_SPHERES.forEach((a, i) =>
      STAR_SPHERES.slice(i + 1).forEach((b) => {
        expect(Math.hypot(a.dx - b.dx, a.dy - b.dy), `${a.body}–${b.body}`).toBeGreaterThanOrEqual(a.d / 2 + b.d / 2 + 2);
      }),
    );
  });

  it('draws each star with its close-up’s surface', () => {
    expect(findBody('proxima').tint).toBeTruthy();
    expect(findBody('luhman-16').texture).toBe('saturn');
    for (const s of STAR_SPHERES) {
      expect(['sonne', 'saturn'], s.body).toContain(findBody(s.body).texture);
    }
  });

  it('keeps every sphere inside its selectable area, with its name outside it', () => {
    for (const s of STAR_SPHERES) {
      const t = STAR_TARGETS.find((x) => x.id === s.body);
      expect(t, s.body).toBeTruthy();
      if (!t) continue;
      const { x, y } = at(s);
      const r = s.d / 2;
      expect(x - r, s.body).toBeGreaterThanOrEqual(t.box.left);
      expect(x + r, s.body).toBeLessThanOrEqual(t.box.left + t.box.width);
      expect(y - r, s.body).toBeGreaterThanOrEqual(t.box.top);
      expect(y + r, s.body).toBeLessThanOrEqual(t.box.top + t.box.height);
      // Names sit beside the area (left: 100% / right: 100%) or below it (top: 100%).
      expect(t.labelStyle, s.body).toMatch(/left: 100%|right: 100%|top: 100%/);
    }
  });

  it('keeps one selectable area per star system, with the ids the light-speed module uses', () => {
    expect(STAR_TARGETS.map((t) => t.id)).toEqual([
      'sonne', 'alpha-centauri-a', 'alpha-centauri-b', 'proxima', 'barnard', 'luhman-16', 'wise-0855', 'wolf-359', 'lalande-21185', 'sirius',
    ]);
    const a = STAR_TARGETS[1].box;
    const b = STAR_TARGETS[2].box;
    // Alpha Centauri A and B split the space between them.
    expect(a.left + a.width).toBeCloseTo(b.left, 9);
  });
});
