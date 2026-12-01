import { ComponentFixture, TestBed } from '@angular/core/testing';
import { catalogProblems } from '../core/catalog-check';
import { Language } from '../core/language';
import { journeyTestProviders } from '../outward-journey/testing';
import { factsFor, sectionFacts } from './data/scenes';
import { STATIONS, stations } from './data/stations';
import { formatCompleted, formatKm, formatRounds, formatRoundsBack, formatTimeBack } from './engine/galactic';
import { ruler } from './engine/orbit';
import { GalacticYear } from './galactic-year';
import { GALACTIC_TEXT } from './i18n';

describe('Modul C in English', () => {
  it('has complete English texts for the page, the stations and the facts', () => {
    expect(catalogProblems(GALACTIC_TEXT)).toEqual([]);
    expect(catalogProblems({ de: stations('de'), en: stations('en') })).toEqual([]);
    expect(catalogProblems({ de: sectionFacts('de'), en: sectionFacts('en') })).toEqual([]);
    expect(stations('en').map((s) => [s.id, s.rounds])).toEqual(STATIONS.map((s) => [s.id, s.rounds]));
  });

  it('formats times, rounds and distances in English', () => {
    expect(formatTimeBack(0.5, false, 'en')).toBe('115 million years ago');
    expect(formatTimeBack(0.5, true, 'en')).toBe('115 million years ago');
    expect(formatTimeBack(20, false, 'en')).toBe('4.6 billion years ago');
    expect(formatTimeBack(0, false, 'en')).toBe('today');
    expect(formatRoundsBack(1, 'en')).toBe('1 round');
    expect(formatRoundsBack(2.44, 'en')).toBe('2.4 rounds');
    expect(formatRoundsBack(0, 'en')).toBe('on the way');
    expect(formatCompleted(0, 'en')).toBe('So far: about 20 rounds around the centre');
    expect(formatCompleted(1, 'en')).toBe('By then: 19 rounds around the centre');
    expect(formatCompleted(19, 'en')).toBe('By then: 1 round around the centre');
    expect(formatCompleted(20, 'en')).toBe('By then: not a single round yet');
    expect(formatKm(13_800, 'en')).toBe('13,800 km');
    expect(formatKm(7.3e9, 'en')).toBe('7.3 billion kilometres');
    expect(formatRounds(0.29, 'en')).toBe('0.29');
    expect(ruler(20, 'today').labels[0].text).toBe('today');
    expect(formatTimeBack(0.5)).toBe('vor 115 Mio. Jahren');
  });

  it('offers the branch in English only in free exploration', () => {
    expect(factsFor('runde', true, 'en').branches?.[0].label).toBe('What keeps the Sun on its orbit?');
    expect(factsFor('runde', false, 'en').branches).toEqual([]);
    expect(factsFor('zurueck', true, 'en').sources[0].kind).toBe('Picture (reconstruction)');
    expect(factsFor('zurueck', true, 'en').sources[0].source).toContain('Public domain');
  });

  describe('the page', { timeout: 30_000 }, () => {
    let fixture: ComponentFixture<GalacticYear>;
    let el: HTMLElement;

    afterEach(() => {
      el.remove();
      localStorage.clear();
      document.documentElement.lang = 'de';
    });

    it('speaks English and keeps the station when the language changes', async () => {
      TestBed.configureTestingModule({ providers: journeyTestProviders({ reducedMotion: true }) });
      fixture = TestBed.createComponent(GalacticYear);
      el = fixture.nativeElement as HTMLElement;
      document.body.appendChild(el);
      await fixture.whenStable();
      const slider = el.querySelector<HTMLInputElement>('#time-slider') as HTMLInputElement;
      slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
      await fixture.whenStable();
      TestBed.inject(Language).set('en');
      await fixture.whenStable();
      const text = el.textContent?.replace(/\s+/g, ' ') ?? '';
      expect(el.querySelector('h1')?.textContent).toBe('The galactic year');
      expect([...el.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(['One round', 'Turning back']);
      expect(el.querySelector('.event')?.textContent).toBe('The Sun and the Earth form');
      expect(el.querySelector('.time-row .big')?.textContent).toBe('4.6 billion years ago');
      expect(el.querySelector('.time-row .rounds')?.textContent).toBe('20 rounds back');
      expect(el.querySelector('.completed')?.textContent).toBe('By then: not a single round yet');
      expect(text).toContain('The Earth back then: ');
      expect(el.querySelector('label[for="time-slider"]')?.textContent).toBe('Drag the Sun back along its orbit');
      expect(el.querySelector('.ruler .label')?.textContent).toBe('today');
      expect(el.querySelector('a[aria-label="Back to the sky"]')).not.toBeNull();
    });
  });
});
