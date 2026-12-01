import { OBJECTS, StepContext } from './objects';
import { ALLOWED_LICENCES, EYE_VIEWS, THUMBS, PICTURE_IDS, PICTURE_MANIFEST, PICTURE_SOURCES, picture } from './pictures';
import { COMPASS_ROUTES, ZENITH_ROUTES } from './routes';
import { FIGURES, STARS, figureStars, isStarId, star } from './stars';

describe('the pointer stars', () => {
  it('has about thirty pointers with known positions', () => {
    expect(STARS.filter((s) => s.pointer).length).toBeGreaterThanOrEqual(28);
    // Reference values (J2000, Yale Bright Star Catalogue).
    expect(star('wega').ra).toBeCloseTo(279.23, 1);
    expect(star('wega').dec).toBeCloseTo(38.78, 1);
    expect(star('deneb').dec).toBeCloseTo(45.28, 1);
    expect(star('kapella').ra).toBeCloseTo(79.17, 1);
    expect(star('polarstern').dec).toBeCloseTo(89.26, 1);
    for (const s of STARS) {
      expect(s.ra).toBeGreaterThanOrEqual(0);
      expect(s.ra).toBeLessThan(360);
      expect(Math.abs(s.dec)).toBeLessThanOrEqual(90);
    }
  });

  it('draws every figure from known stars', () => {
    expect(FIGURES.map((f) => f.id)).toEqual(
      expect.arrayContaining(['kassiopeia', 'schwan', 'perseus', 'fuhrmann', 'grosser-wagen', 'sommerdreieck', 'adler', 'orion', 'zwillinge', 'skorpion', 'schuetze']),
    );
    for (const f of FIGURES) {
      expect(figureStars(f).every((id) => isStarId(id))).toBe(true);
      expect(isStarId(f.label)).toBe(true);
    }
  });

  it('uses only known stars in the routes', () => {
    for (const r of [...COMPASS_ROUTES, ...ZENITH_ROUTES]) {
      expect(r.stars.every((id) => isStarId(id))).toBe(true);
    }
  });
});


const context = (overhead: boolean): StepContext => ({
  dir: 'Süden',
  towards: 'nach Süden',
  at: 'im Süden',
  fists: 'Vier Fäuste',
  overhead,
  darkness: 3,
  moonFraction: 0.5,
  evening: true,
  starAlt: () => 30,
  rel: () => 'Zwei Fäuste höher, etwas nach links',
});

describe('the object catalogue', () => {
  it('has the objects of the spec', () => {
    expect(OBJECTS.map((o) => o.id)).toEqual(
      expect.arrayContaining(['mond', 'venus', 'jupiter', 'mars', 'saturn', 'wagen', 'kassiopeia', 'sommerdreieck', 'kapella', 'arktur', 'orion', 'sirius', 'plejaden', 'skorpion', 'milchstrasse', 'andromeda']),
    );
    expect(OBJECTS.find((o) => o.id === 'milchstrasse')).toMatchObject({ minDarkness: 3, moonSensitive: true });
    expect(OBJECTS.find((o) => o.id === 'kassiopeia')?.minDarkness).toBe(2);
  });

  it('gives every object texts, valid stars, pictures and steps for both variants', () => {
    for (const o of OBJECTS) {
      for (const overhead of [false, true]) {
        const c = context(overhead);
        expect(typeof o.kind === 'string' ? o.kind : o.kind(c)).toBeTruthy();
        expect(typeof o.eye === 'string' ? o.eye : o.eye(c)).toMatch(/\.$/);
        if (o.steps) {
          const steps = o.steps(c);
          expect(steps.length, o.id).toBeGreaterThanOrEqual(3);
          expect(steps.every((s) => s.length > 10 && !s.includes('undefined'))).toBe(true);
        }
      }
      if (o.position.kind === 'star') {
        expect(isStarId(o.position.star)).toBe(true);
      }
      expect(EYE_VIEWS[o.eyeView], o.id).toBeDefined();
      if ('thumb' in o.look) {
        expect(THUMBS[o.look.thumb], o.id).toBeDefined();
      } else {
        const d = o.look.drawing;
        expect(d.stars.every((id) => isStarId(id))).toBe(true);
        expect(d.lines.flat().every((id) => d.stars.includes(id))).toBe(true);
      }
    }
  });
});

describe('the pictures', () => {
  it('exist with the stated size, built by the picture script', () => {
    for (const id of PICTURE_IDS) {
      const built = PICTURE_MANIFEST[id];
      expect(built, id).toBeDefined();
      expect([built.width, built.height], id).toEqual([picture(id).width, picture(id).height]);
      expect(built.bytes).toBeLessThan(350_000);
      // Thumbnail-only pictures ship just the 128 px square; the naked-eye photos ship the full picture.
      expect(!!built.thumbBytes).toBe(!!PICTURE_SOURCES[id].thumbOnly);
      expect(built.bytes === 0).toBe(!!PICTURE_SOURCES[id].thumbOnly);
    }
  });

  it('are freely licensed and credited', () => {
    for (const id of PICTURE_IDS) {
      const p = picture(id);
      expect(ALLOWED_LICENCES).toContain(p.licence);
      expect(p.author).toBeTruthy();
      expect(p.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });

  it('keep every mark and line inside its picture, and mark the target', () => {
    for (const [key, view] of Object.entries(EYE_VIEWS)) {
      const { width, height } = view.picture;
      for (const m of view.marks) {
        expect(m.x - m.r >= 0 && m.x + m.r <= width && m.y - m.r >= 0 && m.y + m.r <= height, `${key}: ${m.label}`).toBe(true);
      }
      for (const l of view.lines ?? []) {
        expect(l.points.every(([x, y]) => x >= 0 && x <= width && y >= 0 && y <= height), key).toBe(true);
      }
      expect(view.marks.some((m) => !m.minor), key).toBe(true);
      expect(view.caption).toMatch(/\.$/);
    }
  });
});
