import { CREDITS, creditLine } from './credits';
import SOURCES from './picture-sources.json';
import MANIFEST from './pictures.json';
import {
  GALLERY,
  GALLERY_SIZE,
  PAIRS,
  TELESCOPES,
  TELESCOPE_STEMS,
  comparisonStems,
  filesOf,
  isFirstOf,
  isTelescope,
  otherTelescope,
  pairPicture,
  partnerOf,
  pictureAt,
  pictureUrl,
} from './pictures';

const manifest: Record<string, { width: number; height: number; files: { size: number; width: number; height: number }[] }> = MANIFEST;
const allStems = () => [
  ...GALLERY.map((p) => p.stem),
  ...Object.values(TELESCOPE_STEMS),
  ...PAIRS.flatMap((p) => Object.values(comparisonStems(p))),
];

describe('Modul F pictures', () => {
  it('has one gallery of 20 pictures, ten per telescope, numbered 1 to 20', () => {
    expect(GALLERY).toHaveLength(GALLERY_SIZE);
    expect(GALLERY.map((p) => p.n)).toEqual([...Array(20).keys()].map((i) => i + 1));
    for (const telescope of TELESCOPES) {
      expect(GALLERY.filter((p) => p.telescope === telescope)).toHaveLength(10);
      expect(GALLERY.filter((p) => p.telescope === telescope).every((p) => p.stem.startsWith(`${telescope}-`))).toBe(true);
    }
    expect(new Set(GALLERY.map((p) => p.stem)).size).toBe(20);
    expect(pictureAt(1)?.stem).toBe('webb-jupiter');
    expect(pictureAt(20)?.stem).toBe('webb-erstes-tiefes-feld');
  });

  it('uses exactly the pictures of the sources file', () => {
    expect([...GALLERY.map((p) => p.stem), ...Object.values(TELESCOPE_STEMS)].sort()).toEqual(Object.keys(SOURCES.pictures).sort());
  });

  it('gives every picture, telescope photo and comparison file a credit; ESA pictures name CC BY 4.0', () => {
    for (const stem of allStems()) {
      const credit = CREDITS[stem];
      expect(credit, stem).toBeDefined();
      expect(credit.text.length, stem).toBeGreaterThan(3);
      if (credit.url.startsWith('https://esahubble.org/') || credit.url.startsWith('https://esawebb.org/')) {
        expect(credit.licence, stem).toBe('CC BY 4.0');
        expect(creditLine(credit)).toContain('CC BY 4.0');
      } else {
        expect(credit.url, stem).toMatch(/^https:\/\/images\.nasa\.gov\//);
        expect(credit.licence, stem).toBeNull();
      }
    }
    expect(CREDITS['webb-teleskop'].kind).toBe('photo');
    expect(Object.keys(CREDITS).sort()).toEqual(allStems().sort());
  });

  it('has every stem in the manifest, with sizes up to 2560 px, never enlarged', () => {
    for (const stem of allStems()) {
      const entry = manifest[stem];
      expect(entry, stem).toBeDefined();
      const sizes = entry.files.map((f) => f.size);
      expect(sizes[0], stem).toBe(640);
      expect([...sizes].sort((a, b) => a - b), stem).toEqual(sizes);
      for (const f of entry.files) {
        expect(Math.max(f.width, f.height), stem).toBe(f.size);
      }
    }
    expect(Object.keys(manifest).sort()).toEqual(allStems().sort());
    expect(manifest['hubble-saeulen-der-schoepfung'].files.map((f) => f.size)).toEqual([640, 1280, 1920, 2560]);
    // The Cat's Eye original is 1417 px: its largest file is the original size, not enlarged.
    expect(manifest['hubble-katzenaugennebel'].files.map((f) => f.size)).toEqual([640, 1280, 1417]);
    expect(filesOf('webb-kosmische-klippen').width).toBeGreaterThan(filesOf('webb-kosmische-klippen').height);
    expect(pictureUrl('webb-kosmische-klippen', 640)).toBe('/eyes/img/webb-kosmische-klippen-640.webp');
  });

  it('gives both files of each comparison identical sizes', () => {
    for (const pair of PAIRS) {
      const { hubble, webb } = comparisonStems(pair);
      expect(manifest[webb].files, pair).toEqual(manifest[hubble].files);
    }
  });

  it('pairs the two Crab Nebulae (6, 7) and the two Pillars of Creation (8, 9), Hubble first, and nothing else', () => {
    expect(partnerOf(pictureAt(6)!)).toBe(pictureAt(7));
    expect(partnerOf(pictureAt(7)!)).toBe(pictureAt(6));
    expect(partnerOf(pictureAt(8)!)).toBe(pictureAt(9));
    expect(partnerOf(pictureAt(9)!)).toBe(pictureAt(8));
    expect([6, 8].map((n) => pictureAt(n)?.telescope)).toEqual(['hubble', 'hubble']);
    expect(GALLERY.filter((p) => p.pair).map((p) => p.n)).toEqual([6, 7, 8, 9]);
    expect(partnerOf(pictureAt(3)!)).toBeUndefined();
    expect(pairPicture('krebsnebel', 'webb').n).toBe(7);
  });

  it('knows each telescope’s first picture, where the colours are explained in full', () => {
    expect(GALLERY.filter(isFirstOf).map((p) => p.n)).toEqual([1, 3]);
  });

  it('finds pictures by number', () => {
    expect(pictureAt(0)).toBeUndefined();
    expect(pictureAt(21)).toBeUndefined();
    expect(pictureAt(2.5)).toBeUndefined();
    expect(isTelescope('webb')).toBe(true);
    expect(isTelescope('mars')).toBe(false);
    expect(otherTelescope('hubble')).toBe('webb');
  });
});
