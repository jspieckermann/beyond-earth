import { factsFor as galacticFacts } from '../../galactic-year/data/scenes';
import { STAGES } from '../../outward-journey/data/stages';
import { projectStars } from '../engine/sky';
import { BIRTH_STARS, findBirthStar } from './birth-stars';
import { TIME_MACHINE_FACTS } from './facts';
import { FIGURES, findFigure } from './figures';
import { STATIONS, UNIT_GROUPS, findStation } from './stations';

describe('birth stars', () => {
  it('are the 26 stars of the spec, with their light-years and constellations, sorted by distance', () => {
    expect(BIRTH_STARS.map((s) => `${s.name} ${s.lightYears} ${s.constellation}`)).toEqual([
      'Sirius 8.6 Grosser Hund',
      'Prokyon 11.5 Kleiner Hund',
      'Tau Ceti 11.9 Walfisch',
      'Atair 16.7 Adler',
      'Achird 19.4 Kassiopeia',
      'Wega 25 Leier',
      'Fomalhaut 25 Südlicher Fisch',
      'Pollux 34 Zwillinge',
      'Denebola 36 Löwe',
      'Arktur 37 Bootes',
      'Kapella 43 Fuhrmann',
      'Rasalhague 49 Schlangenträger',
      'Castor 51 Zwillinge',
      'Caph 55 Kassiopeia',
      'Megrez 58 Grosser Wagen',
      'Aldebaran 65 Stier',
      'Hamal 66 Widder',
      'Regulus 79 Löwe',
      'Merak 80 Grosser Wagen',
      'Alioth 83 Grosser Wagen',
      'Mizar 83 Grosser Wagen',
      'Algol 90 Perseus',
      'Alpheratz 97 Andromeda',
      'Ruchbah 99 Kassiopeia',
      'Alkaid 104 Grosser Wagen',
      'Dubhe 123 Grosser Wagen',
    ]);
    const distances = BIRTH_STARS.map((s) => s.lightYears);
    expect([...distances].sort((a, b) => a - b)).toEqual(distances);
    expect(findBirthStar('arktur').name).toBe('Arktur');
  });

  it('each belongs to a line figure of its constellation that names it', () => {
    for (const star of BIRTH_STARS) {
      const figure = findFigure(star.figure);
      expect(figure.name, star.name).toBe(star.constellation);
      expect(figure.stars.some((s) => s.id === star.id), star.name).toBe(true);
    }
  });
});

describe('figures', () => {
  it('draw lines only between their own stars', () => {
    for (const figure of FIGURES) {
      const ids = new Set(figure.stars.map((s) => s.id));
      expect(ids.size, figure.id).toBe(figure.stars.length);
      for (const [a, b] of figure.lines) {
        expect(ids.has(a) && ids.has(b), `${figure.id}: ${a}–${b}`).toBe(true);
      }
    }
  });

  it('project every star inside the box, also around right ascension 0°', () => {
    for (const figure of FIGURES) {
      const points = projectStars(figure.stars, 1.6);
      for (const p of points.values()) {
        expect(p.x, figure.id).toBeGreaterThanOrEqual(0);
        expect(p.x, figure.id).toBeLessThanOrEqual(1.6);
        expect(p.y, figure.id).toBeGreaterThanOrEqual(0);
        expect(p.y, figure.id).toBeLessThanOrEqual(1);
      }
    }
  });

  it('show north up and east left', () => {
    const points = projectStars(findFigure('bootes').stars);
    // Nekkar lies north of Arktur, Izar east of it.
    expect(points.get('nekkar')!.y).toBeLessThan(points.get('arktur')!.y);
    expect(points.get('izar')!.x).toBeLessThan(points.get('arktur')!.x + 0.5);
    const lyra = projectStars(findFigure('leier').stars);
    // Sulafat (RA 284.7°) lies east of Wega (279.2°): left of it.
    expect(lyra.get('sulafat')!.x).toBeLessThan(lyra.get('wega')!.x);
  });
});

describe('stations', () => {
  it('are the 17 stations of the spec, sorted by light time', () => {
    expect(STATIONS.map((s) => `${s.name} (${s.time})`)).toEqual([
      'Mond (1,3 Sekunden)',
      'Sonne (8 Minuten 20 Sekunden)',
      'Jupiter (ca. 43 Minuten)',
      'Voyager 1 (fast 1 Tag)',
      'Alpha Centauri (gut 4 Jahre)',
      'Sirius (8,6 Jahre)',
      'Arktur (37 Jahre)',
      'Aldebaran (65 Jahre)',
      'Polarstern (ca. 430 Jahre)',
      'Rigel (ca. 860 Jahre)',
      'Deneb (ca. 2.600 Jahre)',
      'Doppelsternhaufen h und χ Persei (ca. 7.500 Jahre)',
      'Zentrum der Milchstrasse (ca. 26.000 Jahre)',
      'Grosse Magellansche Wolke (ca. 160.000 Jahre)',
      'Andromedagalaxie (ca. 2,5 Mio. Jahre)',
      'JADES-GS-z14-0 (ca. 13,5 Mrd. Jahre)',
      'Kosmischer Mikrowellenhintergrund (ca. 13,8 Mrd. Jahre)',
    ]);
    const years = STATIONS.map((s) => s.years);
    expect([...years].sort((a, b) => a - b)).toEqual(years);
  });

  it('group into contiguous units in the order of the spec', () => {
    const groups = STATIONS.map((s) => s.unit).filter((u, i, all) => i === 0 || all[i - 1] !== u);
    expect(groups).toEqual([...UNIT_GROUPS]);
  });

  it('each have every text, and say where they cannot be seen from Central Europe', () => {
    for (const s of STATIONS) {
      expect(s.sentence && s.then && s.alt && s.time && s.name, s.id).toBeTruthy();
    }
    expect(findStation('alpha-centauri')?.then).toContain('Von Mitteleuropa aus nicht zu sehen');
    expect(findStation('lmc')?.then).toContain('Von Mitteleuropa aus nicht zu sehen');
    expect(findStation('zentrum')?.sentence).toBe('„Dieses Licht ist losgeflogen, als Menschen ihre Hände an Höhlenwände malten.“');
    expect(findStation('zentrum')?.then).toBe('Mitten in der letzten Eiszeit. In Europa jagen Menschen Mammuts.');
    expect(findStation('gibt-es-nicht')).toBeUndefined();
  });

  it('use Modul A photos for Voyager 1, the Large Magellanic Cloud, Andromeda, JADES-GS-z14-0 and the microwave background', () => {
    expect(STATIONS.filter((s) => s.picture.kind === 'photo').map((s) => s.id)).toEqual(['voyager', 'lmc', 'andromeda', 'jades', 'cmb']);
  });

  it('have reversals at Arktur, Polarstern and Andromeda only', () => {
    expect(STATIONS.filter((s) => s.reversal).map((s) => s.id)).toEqual(['arktur', 'polarstern', 'andromeda']);
  });
});

describe('standing alone', () => {
  it('no other module links to "Licht als Zeitmaschine"', () => {
    const slugs = [
      ...STAGES.flatMap((s) => s.factBranches ?? []),
      ...(['runde', 'zurueck'] as const).flatMap((part) => galacticFacts(part, true).branches ?? []),
    ].map((b) => b.slug);
    expect(slugs.length).toBeGreaterThan(0);
    expect(slugs).not.toContain('zeitmaschine');
  });
});

describe('fact sheet', () => {
  it('explains the birth star: light-year, parallax, Gaia and why "ungefähr"', () => {
    const text = TIME_MACHINE_FACTS.facts.join(' ');
    expect(text).toContain('9,46 Billionen Kilometer');
    expect(text).toContain('Parallaxe');
    expect(text).toContain('Gaia');
    expect(text).toContain('„ungefähr“');
  });

  it('names the uncertain distances and that naked-eye stars have practically never gone out', () => {
    const text = TIME_MACHINE_FACTS.facts.join(' ');
    expect(text).toContain('Deneb (zwischen ca. 1.500 und 2.600 Lichtjahren)');
    expect(text).toContain('Polarstern (zwischen ca. 320 und 450)');
    expect(text).toContain('so gut wie nie');
    expect(TIME_MACHINE_FACTS.branches).toBeUndefined();
  });
});
