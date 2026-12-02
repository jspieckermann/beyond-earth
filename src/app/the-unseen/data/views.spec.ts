import { catalogProblems } from '../../core/catalog-check';
import { MAIN_JOURNEY_VIEWS, VIEWS, VIEW_IDS, findView } from './views';
import { UNSEEN_TEXT } from '../i18n';

describe('Modul E views and texts', () => {
  it('lists the five views in order, in both languages', () => {
    expect(VIEWS.de.map((v) => v.id)).toEqual([...VIEW_IDS]);
    expect(VIEWS.en.map((v) => v.id)).toEqual([...VIEW_IDS]);
    expect(VIEWS.de.map((v) => v.name)).toEqual(['Sichtbar', 'Nahes Infrarot', 'Fernes Infrarot', 'Radio', 'Gamma']);
    expect(MAIN_JOURNEY_VIEWS).toEqual(['sichtbar', 'nah-ir', 'radio']);
  });

  it('gives every view all its texts, and each picture its own alternative text', () => {
    for (const lang of ['de', 'en'] as const) {
      for (const v of VIEWS[lang]) {
        for (const text of [v.name, v.line, v.explanation, v.seen, v.learned, v.alt]) {
          expect(text.trim(), `${lang} ${v.id}`).not.toBe('');
        }
        // Short enough to read at a glance: at most three sentences each.
        for (const text of [v.seen, v.learned]) {
          expect(text.split(/[.!?](\s|$)/).filter((s) => s.trim()).length, `${lang} ${v.id}: ${text}`).toBeLessThanOrEqual(3);
        }
      }
      const alts = VIEWS[lang].map((v) => v.alt);
      expect(new Set(alts).size).toBe(alts.length);
    }
    expect(findView('nah-ir', 'de').alt).toContain('Der Staub verschwindet');
  });

  it('has complete English texts', () => {
    expect(catalogProblems(UNSEEN_TEXT)).toEqual([]);
    expect(catalogProblems(VIEWS)).toEqual([]);
  });
});
