/** WCAG relative luminance of a hex colour. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Alpha-blends `rgb` over the background, both as hex. */
function over(rgb: [number, number, number, number], background: string): string {
  const bg = [1, 3, 5].map((i) => parseInt(background.slice(i, i + 2), 16));
  return `#${rgb
    .slice(0, 3)
    .map((c, i) => Math.round(c * rgb[3] + bg[i] * (1 - rgb[3])).toString(16).padStart(2, '0'))
    .join('')}`;
}

/** The day palette of styles.css (keep both in step). */
const SURFACE: [number, number, number, number] = [28, 36, 70, 0.85];
const BOX_LINE: [number, number, number, number] = [195, 198, 214, 0.45];
const BACKGROUNDS = ['#03050c', '#060a18', '#0b1124'];
const TEXT = { ink: '#ece8dd', bright: '#f3eee2', soft: '#c3c6d6', muted: '#a9aec4', dim: '#9da2b8', starlight: '#f3d9a4' };

describe('the day palette', () => {
  it('draws the outline of a box at 3:1 against the sky around it', () => {
    for (const bg of BACKGROUNDS) {
      expect(contrast(over(BOX_LINE, over(SURFACE, bg)), bg), `box line on ${bg}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps text at 4.5:1 inside a box', () => {
    for (const bg of BACKGROUNDS) {
      const surface = over(SURFACE, bg);
      for (const [name, colour] of Object.entries(TEXT)) {
        expect(contrast(colour, surface), `${name} on the surface over ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
