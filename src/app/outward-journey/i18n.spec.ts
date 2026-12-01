import { ComponentFixture, TestBed } from '@angular/core/testing';
import { catalogProblems } from '../core/catalog-check';
import { Language } from '../core/language';
import { SettingsChrome } from '../core/settings-chrome';
import { CREDIT_KIND_LABELS, credits } from './data/credits';
import { BodyId, PLANETS, findBody, findPlanet, moons, planets } from './data/planets';
import { STAGES, journeyLines, stages } from './data/stages';
import { formatAge } from './engine/age';
import { formatDistance, formatLightTime } from './engine/format';
import { JOURNEY_TEXT } from './i18n';
import { OutwardJourney } from './outward-journey';
import { journeyTestProviders } from './testing';

const ALL_BODIES: readonly BodyId[] = [
  ...PLANETS.map((p) => p.id),
  'mond',
  'sonne',
  'voyager',
  'alpha-centauri-a',
  'alpha-centauri-b',
  'proxima',
  'barnard',
  'luhman-16',
  'wise-0855',
  'wolf-359',
  'lalande-21185',
  'sirius',
  'sgr-a',
  'scutum-centaurus-arm',
  'sagittarius-arm',
  'orion-arm',
  'perseus-arm',
  'milchstrasse',
  'andromeda',
  'dreiecksgalaxie',
  'grosse-magellansche-wolke',
  'kleine-magellansche-wolke',
  'laniakea',
  'bootes-leerraum',
  'herkules-mauer',
  'geschosshaufen',
  'webb-deep-field',
  'jades-gs-z14-0',
  'ton-618',
  'mikrowellenhintergrund',
];

/** Names that keep a letter English does not use. */
const KEEP = ['Boötes', 'χ Persei'];

describe('Modul A in English', () => {
  it('formats distances and light times in English', () => {
    expect(STAGES.map((s) => formatDistance(s.distanceM, 'en'))).toEqual([
      '12,742 km',
      '384,400 km',
      '4.5 billion km',
      '4.24 light-years',
      '100,000 light-years',
      '10 million light-years',
      '93 billion light-years',
    ]);
    expect(STAGES.map((s) => formatLightTime(s.distanceM, 'en'))).toEqual([
      '0.04 s',
      '1.3 s',
      '4 h 10 min',
      '4.2 years',
      '100,000 years',
      '10 million years',
      'for 13.8 billion years',
    ]);
    expect(formatDistance(2e11, 'en')).toBe('200 million km');
    expect(formatLightTime(9.4607304725808e15 * 1.02, 'en')).toBe('1 year');
    expect(formatLightTime(1e14, 'en')).toBe('4 days');
    expect(formatAge(16.4, 'en')).toBe('16');
    expect(formatAge(4.25, 'en')).toBe('4.3');
  });

  it('keeps the German formats', () => {
    expect(formatDistance(2e11)).toBe('200 Mio. km');
    expect(formatLightTime(9.4607304725808e15 * 1.02)).toBe('1 Jahre');
    expect(formatAge(4.25)).toBe('4,3');
  });

  it('has complete English texts for the journey, its stages, bodies, moons and credits', () => {
    expect(catalogProblems(JOURNEY_TEXT)).toEqual([]);
    expect(catalogProblems({ de: stages('de'), en: stages('en') }, KEEP)).toEqual([]);
    expect(catalogProblems({ de: journeyLines('de'), en: journeyLines('en') })).toEqual([]);
    expect(catalogProblems({ de: planets('de'), en: planets('en') }, KEEP)).toEqual([]);
    expect(catalogProblems({ de: moons('de'), en: moons('en') })).toEqual([]);
    expect(catalogProblems({ de: CREDIT_KIND_LABELS.de, en: CREDIT_KIND_LABELS.en })).toEqual([]);
    const en = credits('en');
    for (const credit of Object.values(en)) {
      expect(`${credit.title} ${credit.source} ${credit.licence}`).not.toMatch(/[äöüß]|Gemeinfrei/);
    }
    for (const id of ALL_BODIES) {
      // The planet behind a body holds numbers, not texts: compare the texts only.
      const withoutPlanet = (body: ReturnType<typeof findBody>) => Object.fromEntries(Object.entries(body).filter(([key]) => key !== 'planet'));
      expect(catalogProblems({ de: withoutPlanet(findBody(id)), en: withoutPlanet(findBody(id, undefined, 'en')) }, KEEP), id).toEqual([]);
    }
  });

  it('translates the texts but keeps the facts and the ids', () => {
    const mars = findPlanet('mars', 'en');
    expect(mars.name).toBe('Mars');
    expect(mars.period).toBe(findPlanet('mars').period);
    expect(findPlanet('neptun', 'en').name).toBe('Neptune');
    expect(findBody('barnard', undefined, 'en').name).toBe('Barnard’s Star');
    expect(findBody('jupiter', undefined, 'en').facts[0]).toBe('Diameter 139,820 km');
    expect(findBody('jupiter', undefined, 'en').reference).toBe('to the Sun');
    expect(stages('en').map((s) => s.id)).toEqual(STAGES.map((s) => s.id));
    expect(stages('en')[4].factBranches?.map((b) => [b.label, b.slug])).toEqual([
      ['How long does one lap around the galaxy take?', 'galaktisches-jahr'],
      ['What does the dust hide?', 'das-unsichtbare'],
    ]);
    expect(stages('en')[0].factBranches).toBeUndefined();
  });

  it('returns close-ups to the stage they were opened from, in English', () => {
    expect(findBody('sonne', 'alpha-centauri', 'en').backLabel).toBe('Back to the neighbouring star systems');
    expect(findBody('sonne', undefined, 'en').backLabel).toBe('Back to the solar system');
    expect(findBody('erde', 'milchstrasse', 'en').backTo).toBe('Milky Way');
    expect(findBody('mond', undefined, 'en').backTo).toBe('Earth and Moon');
    expect(findBody('andromeda', undefined, 'en').backLabel).toBe('Back to the Local Group stage');
    expect(findBody('ton-618', undefined, 'en').backTo).toBe('Universe');
    expect(findBody('sgr-a', undefined, 'en').backTo).toBe('Milky Way');
    expect(findBody('erde', 'milchstrasse').backTo).toBe('Milchstrasse');
  });

  describe('the journey', { timeout: 30_000 }, () => {
    let fixture: ComponentFixture<OutwardJourney>;
    let el: HTMLElement;

    afterEach(() => {
      vi.useRealTimers();
      el.remove();
      localStorage.clear();
      document.documentElement.lang = 'de';
    });

    it('speaks English, also after a switch, and keeps an open close-up', async () => {
      TestBed.configureTestingModule({ providers: journeyTestProviders() });
      fixture = TestBed.createComponent(OutwardJourney);
      fixture.componentRef.setInput('startStage', 'alpha-centauri');
      fixture.componentRef.setInput('startBody', 'sirius');
      el = fixture.nativeElement as HTMLElement;
      document.body.appendChild(el);
      await fixture.whenStable();
      vi.useFakeTimers();
      vi.advanceTimersByTime(50);
      fixture.detectChanges();
      TestBed.inject(Language).set('en');
      fixture.detectChanges();
      expect(el.querySelector('h1')?.textContent).toBe('The journey outwards');
      expect(el.querySelector('a[aria-label="Back to the sky"]')).not.toBeNull();
      expect(el.querySelector('app-planet-closeup h2')?.textContent).toBe('Sirius');
      expect(el.querySelector('app-planet-closeup .back')?.getAttribute('aria-label')).toBe('Back to the neighbouring star systems');
      expect(el.querySelector('app-planet-closeup')?.textContent).toContain('How do we know this?');
      expect(el.querySelector('app-distance-readout')?.textContent).toContain('light-years');
      expect(el.querySelector('app-scale-bar nav')?.getAttribute('aria-label')).toBe('Scale');
      expect([...el.querySelectorAll('app-scale-bar button')].map((b) => b.textContent?.trim())).toContain('Neighbouring star systems');
      // The open close-up hides the app-wide settings control, which would sit on its label.
      expect(TestBed.inject(SettingsChrome).hidden()).toBe(true);
      fixture.destroy();
      expect(TestBed.inject(SettingsChrome).hidden()).toBe(false);
    });
  });
});
