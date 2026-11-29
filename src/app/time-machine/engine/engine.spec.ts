import { findBirthStar } from '../data/birth-stars';
import { STATIONS } from '../data/stations';
import { FIGURE_WIDTH, figureDrawing, figureSvg, starRadius } from './figure-drawing';
import { LadderRow, ladderRows } from './ladder';
import { ageIn, birthSentence, birthStarFor, cardSentence, closestStar, lifeLineIndex, nextYearStar, reversalYear } from './light';

const YEAR = 2026;
const forAge = (age: number) => birthStarFor(YEAR, YEAR - age);

describe('the birth star', () => {
  it('is Arktur for someone born 1989, in the year of the birth', () => {
    expect(ageIn(YEAR, 1989)).toBe(37);
    const result = birthStarFor(YEAR, 1989);
    expect(result.star.name).toBe('Arktur');
    expect(birthSentence(result)).toBe('„Im Jahr deiner Geburt ist ein Lichtstrahl von Arktur aufgebrochen. Heute ist er angekommen.“');
  });

  it('breaks ties by "Heute Nacht", then by brightness', () => {
    expect(closestStar(25).name).toBe('Wega');
    expect(closestStar(83).name).toBe('Alioth');
    expect(closestStar(40).name).toBe('Arktur');
  });

  it('is Dubhe for the oldest users', () => {
    expect(birthStarFor(YEAR, 1900).star.name).toBe('Dubhe');
  });

  it('tells honestly how its light relates to the birth', () => {
    expect(birthSentence(forAge(36))).toBe('„Im Jahr deiner Geburt ist ein Lichtstrahl von Denebola aufgebrochen. Heute ist er angekommen.“');
    expect(birthSentence(forAge(31))).toBe(
      '„Das Licht, das heute von Pollux ankommt, ist 3 Jahre vor deiner Geburt losgeflogen. Es war schon zu dir unterwegs, bevor es dich gab.“',
    );
    expect(birthSentence(forAge(39))).toBe('„Das Licht, das heute von Arktur ankommt, ist losgeflogen, als du 2 Jahre alt warst.“');
  });

  it('says "ein Jahr" for a difference of one year', () => {
    // 10: Sirius (8,6) is 1,4 away; 13: Tau Ceti (11,9) is 1,1 away. With whole ages and this list, light one year older never occurs.
    expect(birthSentence(forAge(10))).toBe('„Das Licht, das heute von Sirius ankommt, ist losgeflogen, als du ein Jahr alt warst.“');
    expect(birthSentence(forAge(13))).toBe('„Das Licht, das heute von Tau Ceti ankommt, ist losgeflogen, als du ein Jahr alt warst.“');
    expect(birthSentence({ star: findBirthStar('atair'), relation: { kind: 'older', years: 1 } })).toContain('ist ein Jahr vor deiner Geburt losgeflogen');
  });

  it('is still on its way for children under 8', () => {
    const result = birthStarFor(YEAR, 2021);
    expect(result.star.name).toBe('Sirius');
    expect(birthSentence(result)).toBe('„Dein Licht ist noch unterwegs. Im Jahr 2030 kommt das Licht von Sirius an, das bei deiner Geburt losgeflogen ist.“');
    expect(birthStarFor(YEAR, 2018).relation.kind).toBe('same');
  });

  it('names next year\'s star only when it changes', () => {
    expect(nextYearStar(YEAR, 1989)).toBeNull();
    expect(nextYearStar(YEAR, YEAR - 40)?.name).toBe('Kapella');
  });

  it('gives a card sentence for each relation that never contains the year or the age', () => {
    const cases = [YEAR - 37, YEAR - 31, YEAR - 39, 2021];
    expect(cases.map((b) => cardSentence(birthStarFor(YEAR, b)))).toEqual([
      'Das Licht, das heute von ihm ankommt, ist im Jahr meiner Geburt losgeflogen.',
      'Das Licht, das heute von ihm ankommt, war schon zu mir unterwegs, als ich geboren wurde.',
      'Das Licht, das heute von ihm ankommt, ist nach meiner Geburt losgeflogen.',
      'Sein Licht aus meinem Geburtsjahr ist noch zu mir unterwegs.',
    ]);
    for (const b of cases) {
      const text = cardSentence(birthStarFor(YEAR, b));
      expect(text).not.toMatch(/\d/);
    }
  });
});

describe('life line and reversals', () => {
  it('crosses before the first light that set off before the birth', () => {
    const years = STATIONS.map((s) => s.years);
    expect(STATIONS[lifeLineIndex(years, 37)].name).toBe('Aldebaran');
    expect(STATIONS[lifeLineIndex(years, 5)].name).toBe('Sirius');
    expect(lifeLineIndex([1, 2], 5)).toBe(2);
  });

  it('shows the Earth of 1989 from Arktur in 2026', () => {
    expect(reversalYear(YEAR, 37)).toBe(1989);
  });
});

describe('the ladder', () => {
  const entries = (rows: LadderRow[]) => rows.map((r) => (r.kind === 'entry' ? (r.birth ? `*${r.name}` : r.name) : r.kind === 'life' ? `| ${r.year}` : `[${r.label}]`));
  const full = { year: YEAR, units: true, lifeLine: true, reversals: true };
  const birth = (birthYear: number) => {
    const r = birthStarFor(YEAR, birthYear);
    return { star: r.star, birthYear, age: ageIn(YEAR, birthYear) };
  };

  it('lists the stations with unit labels and no life line without a birth year', () => {
    const rows = entries(ladderRows(STATIONS, { ...full, birth: null }));
    expect(rows.filter((r) => r.startsWith('['))).toEqual([
      '[Sekunden und Minuten]',
      '[Tage]',
      '[Jahre]',
      '[Jahrhunderte]',
      '[Jahrtausende]',
      '[Jahrmillionen]',
      '[Jahrmilliarden]',
    ]);
    expect(rows.some((r) => r.startsWith('|') || r.startsWith('*'))).toBe(false);
    expect(rows.filter((r) => !r.startsWith('['))).toHaveLength(17);
  });

  it('merges the birth star with its station and draws the life line before Aldebaran', () => {
    const rows = entries(ladderRows(STATIONS, { ...full, birth: birth(1989) }));
    expect(rows.slice(rows.indexOf('*Arktur'), rows.indexOf('Aldebaran') + 1)).toEqual(['*Arktur', '| 1989', 'Aldebaran']);
    expect(rows.filter((r) => r === 'Arktur')).toHaveLength(0);
  });

  it('inserts a birth star that is not a station at its light time', () => {
    const rows = entries(ladderRows(STATIONS, { ...full, birth: birth(YEAR - 43) }));
    expect(rows.slice(rows.indexOf('Arktur'), rows.indexOf('Aldebaran') + 1)).toEqual(['Arktur', '*Kapella', `| ${YEAR - 43}`, 'Aldebaran']);
    const kapella = ladderRows(STATIONS, { ...full, birth: birth(YEAR - 43) }).find((r) => r.kind === 'entry' && r.id === 'kapella');
    expect(kapella).toMatchObject({ time: '43 Jahre', then: 'um 1983.' });
  });

  it('puts a star beyond 100 light-years under "Jahrhunderte" and the life line before that label', () => {
    const rows = entries(ladderRows(STATIONS, { ...full, birth: birth(1900) }));
    expect(rows.slice(rows.indexOf('Aldebaran'), rows.indexOf('Polarstern') + 1)).toEqual(['Aldebaran', '[Jahrhunderte]', '*Dubhe', '| 1900', 'Polarstern']);
  });

  it('builds the reversal at Arktur from the current year', () => {
    const arktur = ladderRows(STATIONS, { ...full, birth: null }).find((r) => r.kind === 'entry' && r.id === 'arktur');
    expect(arktur).toMatchObject({
      reversal: '„Und andersherum: Wer heute auf Arktur stünde und mit einem riesigen Fernrohr zur Erde schaute, sähe die Erde von 1989.“',
    });
  });

  it('leaves out labels, life line and reversals when asked', () => {
    const rows = ladderRows(STATIONS, { year: YEAR, units: false, lifeLine: false, reversals: false, birth: birth(1989) });
    expect(rows.every((r) => r.kind === 'entry' && r.reversal === null)).toBe(true);
  });

  it('places the life line last when every light set off after the birth', () => {
    const rows = entries(ladderRows(STATIONS.slice(0, 2), { ...full, units: false, birth: birth(1989) }));
    expect(rows).toEqual(['Mond', 'Sonne', '*Arktur', '| 1989']);
  });
});

describe('figure drawing', () => {
  it('sizes brighter stars larger, within limits', () => {
    expect(starRadius(-1.46)).toBeGreaterThan(starRadius(3.5));
    expect(starRadius(9)).toBe(0.006);
    expect(starRadius(-9)).toBe(0.03);
  });

  it('highlights the birth star and lays every point in the box', () => {
    const drawing = figureDrawing('bootes', 'arktur');
    expect(drawing.name).toBe('Bootes');
    expect(drawing.stars.filter((s) => s.highlight).map((s) => s.id)).toEqual(['arktur']);
    expect(drawing.glow).not.toBeNull();
    expect(drawing.lines).toHaveLength(7);
    expect(figureDrawing('bootes', null).glow).toBeNull();
  });

  it('makes a standalone SVG for the card', () => {
    const svg = figureSvg(figureDrawing(findBirthStar('kapella').figure, 'kapella'), 960);
    expect(svg).toContain(`viewBox="0 0 ${FIGURE_WIDTH} 1"`);
    expect(svg).toContain('width="960" height="600"');
    expect(svg).toContain('fill="#fff4dc"');
    expect(figureSvg(figureDrawing('bootes', null), 480)).not.toContain('url(#glow)"/>' + '<circle');
  });
});
