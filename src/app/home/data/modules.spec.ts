import { MODULE_IDS } from '../../core/models';
import { SKY_HEIGHT, SKY_MODULES, SKY_WIDTH, findModuleBySlug } from './modules';

describe('SKY_MODULES', () => {
  it('lists the six modules along the band in the order A, B, C, D, E, F', () => {
    expect(SKY_MODULES.map((m) => m.id)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect([...MODULE_IDS]).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(SKY_MODULES.map((m) => m.title)).toEqual([
      'Die Reise nach draussen',
      'Reisen mit Lichtgeschwindigkeit',
      'Das galaktische Jahr',
      'Licht als Zeitmaschine',
      'Das Unsichtbare',
      'Die Augen im All',
    ]);
  });

  it('runs from lower left to upper right', () => {
    const xs = SKY_MODULES.map((m) => m.x);
    const ys = SKY_MODULES.map((m) => m.y);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
    expect([...ys].sort((a, b) => b - a)).toEqual(ys);
  });

  it('keeps every star inside the sky stage and slugs unique', () => {
    for (const m of SKY_MODULES) {
      expect(m.x).toBeGreaterThan(0);
      expect(m.x).toBeLessThan(SKY_WIDTH);
      expect(m.y).toBeGreaterThan(0);
      expect(m.y).toBeLessThan(SKY_HEIGHT);
    }
    expect(new Set(SKY_MODULES.map((m) => m.slug)).size).toBe(6);
  });

  it('finds modules by slug, and no longer knows the Sandkorn-Welt or Sterne zählen', () => {
    expect(findModuleBySlug('sterne-zaehlen')).toBeUndefined();
    expect(findModuleBySlug('lichtgeschwindigkeit')?.id).toBe('B');
    expect(findModuleBySlug('sandkorn-welt')).toBeUndefined();
    expect(findModuleBySlug('nope')).toBeUndefined();
    expect(findModuleBySlug(null)).toBeUndefined();
  });

  it('spreads the six stars evenly along the band in both layouts', () => {
    const spacing = (points: { x: number; y: number }[]) =>
      points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
    for (const gaps of [spacing(SKY_MODULES.map((m) => ({ x: m.x, y: m.y }))), spacing(SKY_MODULES.map((m) => m.wide))]) {
      // Neighbouring distances differ from each other by at most a quarter.
      expect(Math.max(...gaps) / Math.min(...gaps)).toBeLessThanOrEqual(1.25);
    }
  });
});
