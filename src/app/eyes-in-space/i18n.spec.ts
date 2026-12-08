import { LANGUAGES } from '../core/language';
import { GALLERY, GALLERY_SIZE, PAIRS, TELESCOPES } from './data/pictures';
import { EYES_TEXT } from './i18n';

/** Every string of a catalog, with its path. */
function strings(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') {
    return [[path, value]];
  }
  if (Array.isArray(value)) {
    return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => strings(v, `${path}.${k}`));
  }
  return [];
}

describe('EYES_TEXT', () => {
  it('has every text in both languages, with no empty one', () => {
    const de = strings(EYES_TEXT.de);
    const en = strings(EYES_TEXT.en);
    expect(en.map(([path]) => path)).toEqual(de.map(([path]) => path));
    for (const [path, text] of [...de, ...en]) {
      expect(text.trim(), path).not.toBe('');
    }
  });

  it('has the 20 pictures of the gallery with name, sentence, distance, instrument, fact and alt text', () => {
    for (const lang of LANGUAGES) {
      const pictures = EYES_TEXT[lang].pictures;
      expect(Object.keys(pictures)).toEqual(GALLERY.map((p) => p.stem));
      expect(Object.keys(pictures)).toHaveLength(GALLERY_SIZE);
      for (const [stem, p] of Object.entries(pictures)) {
        for (const key of ['name', 'sentence', 'distance', 'instrument', 'fact', 'alt'] as const) {
          expect(p[key].length, `${lang} ${stem} ${key}`).toBeGreaterThan(2);
        }
      }
    }
  });

  it('describes what each picture shows, not only its name', () => {
    for (const lang of LANGUAGES) {
      const t = EYES_TEXT[lang];
      for (const p of Object.values(t.pictures)) {
        expect(p.alt).not.toBe(p.name);
        expect(p.alt.length).toBeGreaterThan(p.name.length + 20);
      }
      for (const telescope of TELESCOPES) {
        const tel = t.telescopes[telescope];
        expect(tel.alt).not.toBe(tel.name);
      }
    }
  });

  it('has the telescopes, their seven facts, the two colour explanations and the comparison sentences', () => {
    for (const lang of LANGUAGES) {
      const t = EYES_TEXT[lang];
      for (const telescope of TELESCOPES) {
        expect(t.telescopes[telescope].facts).toHaveLength(7);
        expect(t.telescopes[telescope].colours.length).toBeGreaterThan(t.telescopes[telescope].coloursShort.length);
      }
      for (const pair of PAIRS) {
        expect(t.compare.sentences[pair].length).toBeGreaterThan(10);
      }
    }
    expect(EYES_TEXT.de.telescopes.webb.facts.map(([label]) => label)).toEqual([
      'Betrieben von',
      'Benannt nach',
      'Spiegel',
      'Ort',
      'Licht',
      'Start',
      'Besonderes',
    ]);
  });

  it('sets both telescopes against each other on the start', () => {
    for (const lang of LANGUAGES) {
      const start = EYES_TEXT[lang].start;
      expect(start.rows).toHaveLength(5);
      for (const row of start.rows) {
        expect(row).toHaveLength(3);
      }
      expect(start.lead).toMatch(/Hubble/);
      expect(start.lead).toMatch(/Webb/);
    }
    expect(EYES_TEXT.de.start.rows.map(([label]) => label)).toEqual(['Im All seit', 'Spiegel', 'Licht', 'Ort', 'Betrieben von']);
  });

  it('builds the control texts in both languages', () => {
    expect(EYES_TEXT.de.gallery.announce(6, 'Krebsnebel', 'Hubble', 'Satz.')).toBe('Bild 6 von 20: Krebsnebel, Hubble. Satz.');
    expect(EYES_TEXT.en.gallery.announce(6, 'Crab Nebula', 'Hubble', 'Sentence.')).toBe('Picture 6 of 20: Crab Nebula, Hubble. Sentence.');
    expect(EYES_TEXT.de.compare.open('Hubble')).toBe('Mit Hubble vergleichen');
    expect(EYES_TEXT.de.gallery.progress(4)).toBe('4 / 20');
    expect(EYES_TEXT.de.gallery.line('Hubble', 'ca. 6.500 Lichtjahre', 2014)).toBe('Hubble · ca. 6.500 Lichtjahre · 2014');
  });
});
