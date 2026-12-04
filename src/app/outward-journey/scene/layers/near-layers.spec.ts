import { STAGES } from '../../data/stages';
import { STAGE_EN } from '../../data/stages.en';
import {
  EARTH_R,
  EARTH_VIEW_R,
  MOON_HIT,
  MOON_LABEL_LEFT,
  MOON_VIEW_R,
  TRUE_SIZE,
  VOYAGER_POSITION,
  VOYAGER_SAFE_TOP,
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

describe('Voyager 1 position', () => {
  it('stays just outside Neptune when there is room above', () => {
    // 1440 × 900: focus at 405 px, 1.18 px per base unit.
    expect(voyagerY(405, 1.18)).toBe(VOYAGER_POSITION.y);
  });

  it('moves down below the header on short screens', () => {
    // 390 × 664: focus at 259 px, 0.874 px per base unit.
    const y = voyagerY(259, 0.874);
    expect(y).toBeGreaterThan(VOYAGER_POSITION.y);
    expect(259 + y * 0.874).toBeCloseTo(VOYAGER_SAFE_TOP);
  });
});
