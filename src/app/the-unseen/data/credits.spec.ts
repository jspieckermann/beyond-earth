import { UNSEEN_FILES, unseenCredits } from './credits';
import manifest from './pictures.json';

const sizes = manifest as Record<string, { width: number; height: number }>;
const VIEWS = ['sichtbar', 'nah-ir', 'fern-ir', 'radio', 'gamma'] as const;

describe('Modul E credits and pictures', () => {
  it('has a credit with source and licence for every picture, in both languages', () => {
    for (const lang of ['de', 'en'] as const) {
      const credits = unseenCredits(lang);
      for (const id of VIEWS) {
        expect(credits[id].source, id).toBeTruthy();
        expect(credits[id].licence, id).toBeTruthy();
        expect(credits[id].title, id).toBeTruthy();
      }
    }
    expect(unseenCredits('en').gamma.licence).toBe('Public domain');
  });

  it('lists only files that the build script wrote', () => {
    for (const files of Object.values(UNSEEN_FILES)) {
      for (const file of files) {
        expect(sizes[file], file).toBeTruthy();
      }
    }
    expect(Object.keys(sizes).sort()).toEqual(Object.values(UNSEEN_FILES).flat().sort());
  });

  it('gives all five views identical sizes, so they show the same part of the sky', () => {
    for (const width of [480, 960, 1920]) {
      const dims = VIEWS.map((id) => sizes[`${id}-${width}.webp`]);
      expect(new Set(dims.map((d) => `${d.width}×${d.height}`)).size).toBe(1);
      expect(dims[0].width / dims[0].height).toBeCloseTo(1.5, 3);
    }
  });
});
