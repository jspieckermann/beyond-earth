import { TextureData } from '../sphere-renderer';
import { globeTexture } from './body-globe';

/** A 2 × 1 texture: one warm, one dark pixel, like a patch of the Sun's surface. */
const SUN_PATCH: TextureData = { width: 2, height: 1, data: new Uint8ClampedArray([255, 180, 80, 255, 120, 60, 20, 255]) };

describe('globeTexture', () => {
  it('draws the texture as loaded without a tint', () => {
    expect(globeTexture(SUN_PATCH, null)).toBe(SUN_PATCH);
  });

  it('recolours the texture in the tint, keeping its brightness pattern', () => {
    // A red dwarf's tint: red stays strongest, blue weakest.
    const tinted = globeTexture(SUN_PATCH, '#ff5a3a');
    expect(tinted).not.toBe(SUN_PATCH);
    expect(tinted.data[0]).toBeGreaterThan(tinted.data[1]);
    expect(tinted.data[1]).toBeGreaterThan(tinted.data[2]);
    // The brighter pixel stays brighter.
    expect(tinted.data[0]).toBeGreaterThan(tinted.data[4]);
    // A white tint makes it grey-white: the channels come close together.
    const white = globeTexture(SUN_PATCH, '#ffffff');
    expect(Math.abs(white.data[0] - white.data[2])).toBeLessThan(2);
  });

  it('keeps the faint bands of a brown dwarf visible in its dark tint, while the Sun’s surface stays soft', () => {
    // Two band colours as in Saturn's texture: about 70 % and 100 % brightness.
    const BANDS: TextureData = { width: 2, height: 1, data: new Uint8ClampedArray([170, 165, 160, 255, 244, 236, 228, 255]) };
    const ratio = (t: TextureData) => t.data[0] / t.data[4];
    const dwarf = globeTexture(BANDS, '#6e3428', 'saturn');
    const sunLike = globeTexture(BANDS, '#6e3428', 'sonne');
    // The bands differ by more than they do in the texture itself, the Sun's softened pattern by less.
    expect(ratio(dwarf)).toBeLessThan(0.55);
    expect(ratio(sunLike)).toBeGreaterThan(0.85);
  });
});
