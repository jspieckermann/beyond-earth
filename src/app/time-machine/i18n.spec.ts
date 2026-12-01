import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BirthYear } from '../core/birth-year';
import { catalogProblems } from '../core/catalog-check';
import { Language } from '../core/language';
import { journeyTestProviders } from '../outward-journey/testing';
import { BIRTH_STARS, birthStars } from './data/birth-stars';
import { FIGURE_NAME_EN, STATION_EN, UNIT_EN } from './data/data.en';
import { FIGURES } from './data/figures';
import { STATIONS, UNIT_GROUPS, stations, unitLabel } from './data/stations';
import { ladderRows } from './engine/ladder';
import { birthSentence, birthStarFor, cardSentence, nextYearStar } from './engine/light';
import { TIME_MACHINE_TEXT } from './i18n';
import { TimeMachine } from './time-machine';
import { pictureCredit } from './ui/station-picture';

const KEEP = ['Boötes', 'χ Persei'];

describe('Modul D in English', () => {
  it('has complete English texts for the page, the stars, the figures and the stations', () => {
    expect(catalogProblems(TIME_MACHINE_TEXT)).toEqual([]);
    expect(catalogProblems({ de: birthStars('de'), en: birthStars('en') }, KEEP)).toEqual([]);
    expect(catalogProblems({ de: stations('de'), en: stations('en') }, KEEP)).toEqual([]);
    expect(Object.keys(STATION_EN).sort()).toEqual(STATIONS.map((s) => s.id).sort());
    expect(Object.keys(FIGURE_NAME_EN).sort()).toEqual(FIGURES.map((f) => f.id).sort());
    expect(Object.keys(UNIT_EN)).toEqual([...UNIT_GROUPS]);
    expect(birthStars('en').map((s) => [s.id, s.lightYears])).toEqual(BIRTH_STARS.map((s) => [s.id, s.lightYears]));
  });

  it('builds the four birth-star sentences and card sentences in English', () => {
    const same = birthStarFor(2026, 1989, 'en');
    expect(same.star.name).toBe('Arcturus');
    expect(birthSentence(same, 'en')).toBe('“In the year you were born, a ray of light set off from Arcturus. Today it has arrived.”');
    expect(cardSentence(same, 'en')).toBe('The light arriving from it today set off in the year I was born.');
    const younger = birthStarFor(2026, 1980, 'en');
    expect(younger.relation.kind).toBe('younger');
    expect(birthSentence(younger, 'en')).toMatch(/^“The light arriving from .+ today set off when you were (one year|\d+ years) old\.”$/);
    expect(cardSentence(younger, 'en')).toBe('The light arriving from it today set off after I was born.');
    const older = birthStarFor(2026, 1995, 'en');
    expect(older.relation.kind).toBe('older');
    expect(birthSentence(older, 'en')).toMatch(/set off (one year|\d+ years) before you were born\. It was already on its way to you before you existed\.”$/);
    expect(cardSentence(older, 'en')).toBe('The light arriving from it today was already on its way to me when I was born.');
    const coming = birthStarFor(2026, 2022, 'en');
    expect(birthSentence(coming, 'en')).toBe('“Your light is still on its way. In 2031, the light from Sirius that set off when you were born will arrive.”');
    expect(cardSentence(coming, 'en')).toBe('Its light from the year I was born is still on its way to me.');
    expect(nextYearStar(2026, 1986, 'en')?.name).toBe('Capella');
    expect(birthSentence(birthStarFor(2026, 1989))).toContain('Arktur');
  });

  it('builds the ladder in English, with the reversal and the birth star', () => {
    const birth = birthStarFor(2026, 1984, 'en');
    const rows = ladderRows(stations('en'), {
      year: 2026,
      birth: { star: birth.star, birthYear: 1984, age: 42 },
      units: true,
      lifeLine: true,
      reversals: true,
      lang: 'en',
    });
    const arcturus = rows.find((r) => r.kind === 'entry' && r.id === 'arktur');
    expect(arcturus && arcturus.kind === 'entry' && arcturus.reversal).toBe(
      '“And the other way round: someone standing on Arcturus today and looking at the Earth through a giant telescope would see the Earth of 1989.”',
    );
    const star = rows.find((r) => r.kind === 'entry' && r.birth);
    expect(star && star.kind === 'entry' && star.sentence).toBe('“Your star in the constellation Auriga.”');
    expect(star && star.kind === 'entry' && star.time).toBe('43 years');
    const polaris = rows.find((r) => r.kind === 'entry' && r.id === 'polarstern');
    expect(polaris && polaris.kind === 'entry' && polaris.reversal).toContain('someone standing on Polaris');
    expect(unitLabel('Jahrmillionen', 'en')).toBe('Millions of years');
    expect(pictureCredit({ kind: 'photo', body: 'andromeda' }, 'en')).toBe('Picture: Adam Evans · CC BY 2.0');
  });

  describe('the page', { timeout: 30_000 }, () => {
    let fixture: ComponentFixture<TimeMachine>;
    let el: HTMLElement;

    afterEach(() => {
      el.remove();
      localStorage.clear();
      document.documentElement.lang = 'de';
    });

    it('speaks English and keeps the birth year when the language changes', async () => {
      TestBed.configureTestingModule({ providers: journeyTestProviders({ now: new Date(Date.UTC(2026, 10, 30)) }) });
      TestBed.inject(BirthYear).set(1989);
      fixture = TestBed.createComponent(TimeMachine);
      el = fixture.nativeElement as HTMLElement;
      document.body.appendChild(el);
      await fixture.whenStable();
      expect(el.querySelector('app-birth-star .name')?.textContent).toBe('Arktur');
      TestBed.inject(Language).set('en');
      await fixture.whenStable();
      const text = el.textContent?.replace(/\s+/g, ' ') ?? '';
      expect(el.querySelector('h1')?.textContent).toBe('Light as a time machine');
      expect([...el.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(['Your birth star', 'The ladder of light']);
      expect(el.querySelector('app-birth-star .name')?.textContent).toBe('Arcturus');
      expect(text).toContain('37 light-years away · in the constellation Boötes');
      expect(text).toContain('Your life begins · 1989');
      expect(text).toContain('When this light set off:');
      expect(el.querySelector('app-star-figure svg')?.getAttribute('aria-label')).toBe('The constellation Boötes. Arcturus is highlighted.');
      expect([...el.querySelectorAll('li.unit')].map((u) => u.textContent)).toContain('Seconds and minutes');
      expect(el.querySelector('a[aria-label="Back to the sky"]')).not.toBeNull();
    });
  });
});
