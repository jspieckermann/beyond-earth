import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CLOCK } from '../core/clock';
import { catalogProblems } from '../core/catalog-check';
import { Language } from '../core/language';
import { TonightService } from '../core/tonight';
import { OBJECTS, objects } from './data/objects';
import { OBJECT_EN } from './data/objects.en';
import { EYE_VIEWS, eyeViews } from './data/pictures';
import { PlaceListLoader, storedPlace } from './data/places';
import PLACE_LIST from './data/places.json';
import { COMPASS_ROUTES, ZENITH_ROUTES } from './data/routes';
import { COMPASS_ROUTE_EN, ZENITH_ROUTE_EN } from './data/routes.en';
import { tonightFacts } from './data/facts';
import { compassWord, fistWords, positionWords, relativeStep, wholeFists } from './engine/directions';
import { momentsFor } from './engine/moments';
import { NightPlace, nightFor } from './engine/night';
import { conditionsFor, moonLine, summarize } from './engine/summary';
import { dayAndMonth, spokenTime, weekday } from './engine/time';
import { NightSky, listFor } from './engine/visibility';
import { PlacePicker } from './place/place-picker';
import { SKY_WORDS, TONIGHT_SENTENCES, TONIGHT_UI } from './i18n';
import { Tonight } from './tonight';

const HAMBURG: NightPlace = { lat: 53.55, lon: 9.99, tz: 'Europe/Berlin' };
const NOV_26 = new Date('2026-11-26T15:00:00Z');
const GERMAN = /[äöüß]|\b(der|die|das|und|nicht|Uhr|Süden|Fäuste|Faust|hoch|Dreh)\b/;

describe('Heute Nacht in English', () => {
  it('has complete English texts for the words, sentences, page, objects, pictures, routes and facts', () => {
    expect(catalogProblems(SKY_WORDS)).toEqual([]);
    expect(catalogProblems(TONIGHT_SENTENCES)).toEqual([]);
    expect(catalogProblems(TONIGHT_UI)).toEqual([]);
    expect(catalogProblems({ de: tonightFacts('de'), en: tonightFacts('en') })).toEqual([]);
    expect(Object.keys(OBJECT_EN).sort()).toEqual(OBJECTS.map((o) => o.id).sort());
    expect(catalogProblems({ de: objects('de').map((o) => o.name), en: objects('en').map((o) => o.name) })).toEqual([]);
    for (const [key, view] of Object.entries(eyeViews('en'))) {
      const german = EYE_VIEWS[key as keyof typeof EYE_VIEWS];
      expect(view.marks.map((m) => m.label).length, key).toBe(german.marks.length);
      expect(`${view.caption} ${view.marks.map((m) => m.label).join(' ')}`, key).not.toMatch(GERMAN);
    }
    expect(Object.keys(COMPASS_ROUTE_EN).sort()).toEqual(COMPASS_ROUTES.map((r) => r.id).sort());
    expect(Object.keys(ZENITH_ROUTE_EN).sort()).toEqual(ZENITH_ROUTES.map((r) => r.id).sort());
  });

  it('speaks of directions, heights and times in English', () => {
    expect(compassWord(180, 'en')).toMatchObject({ name: 'South', towards: 'south', at: 'in the south' });
    expect(compassWord(180)).toMatchObject({ name: 'Süden', towards: 'nach Süden', at: 'im Süden' });
    expect(fistWords(0.5, 'en')).toBe('half a fist');
    expect(fistWords(1, 'en')).toBe('one fist');
    expect(fistWords(3.5, 'en')).toBe('just over three fists');
    expect(fistWords(0, 'en')).toBe('just above the horizon');
    expect(wholeFists(37, 'en')).toBe('Four fists');
    expect(positionWords({ alt: 37, az: 180 }, 'en')).toBe('South · Four fists high');
    expect(positionWords({ alt: 80, az: 180 }, 'en')).toBe('Almost straight above you');
    expect(relativeStep({ alt: 20, az: 100 }, { alt: 40, az: 90 }, 'en')).toBe('two fists higher, a little to the left');
    expect(relativeStep({ alt: 20, az: 100 }, { alt: 20, az: 101 }, 'en')).toBe('right next to it');
    expect(spokenTime(new Date('2026-11-26T22:00:00Z'), 'Europe/Berlin', 'en')).toBe('23:00');
    expect(spokenTime(new Date('2026-11-26T22:00:00Z'), 'Europe/Berlin')).toBe('23 Uhr');
    expect(weekday({ year: 2026, month: 12, day: 1 }, 'en')).toBe('Tuesday');
    expect(dayAndMonth({ year: 2026, month: 12, day: 3 }, 'en')).toBe('3 December');
  });

  it('describes tonight in Hamburg in English, without German words', () => {
    const night = nightFor(HAMBURG, { year: 2026, month: 11, day: 26 });
    const moments = momentsFor(night, HAMBURG.tz, 'en');
    expect(moments.map((m) => m.name)).toEqual(['Evening', 'Midnight', 'Morning']);
    expect(moments[0].clock).toMatch(/^\d{1,2}:00$/);
    const sky = new NightSky(HAMBURG, night, 2, 'en');
    const list = listFor(sky, moments[0]);
    const saturn = list.visible.find((v) => v.id === 'saturn');
    expect(saturn?.position).toBe('South · Four fists high');
    expect(saturn?.easeWord).toBe('Easy');
    expect(saturn?.steps?.[0]).toBe('Turn south.');
    expect(saturn?.span).toMatch(/^until \d{1,2}:\d{2}$/);
    for (const v of list.visible) {
      expect(`${v.name} ${v.kind} ${v.eye} ${v.position} ${v.span} ${(v.steps ?? []).join(' ')}`, v.id).not.toMatch(GERMAN);
    }
    for (const h of list.hidden) {
      expect(`${h.name} ${h.reason} ${h.detail}`, h.id).not.toMatch(GERMAN);
    }
    const c = conditionsFor(night, HAMBURG.tz, list.moonDisturbs, 'en');
    expect(c.dark.value).toMatch(/^Dark from \d{1,2}:\d{2}$/);
    expect(c.moon.value).toMatch(/^Moon \d+ %$/);
    expect(moonLine(night, HAMBURG.tz, 'en')).not.toMatch(GERMAN);
    const card = summarize({ name: 'Hamburg', lat: 53.55, lon: 9.99, tz: 'Europe/Berlin', source: 'list' }, 2, NOV_26, 'en');
    expect(card.headline).toMatch(/with the naked eye/);
    expect(`${card.headline} ${card.darkFrom} ${card.moon} ${card.milkyWayNext ?? ''}`).not.toMatch(GERMAN);
  });

  it('writes the Milky Way route in English', () => {
    const night = nightFor(HAMBURG, { year: 2026, month: 8, day: 12 });
    const moments = momentsFor(night, HAMBURG.tz, 'en');
    const list = listFor(new NightSky(HAMBURG, night, 5, 'en'), moments[1]);
    const band = list.visible.find((v) => v.id === 'milchstrasse');
    expect(band?.steps?.length).toBeGreaterThan(0);
    expect((band?.steps ?? []).join(' ')).not.toMatch(GERMAN);
  });

  describe('the page', { timeout: 30_000 }, () => {
    let fixture: ComponentFixture<Tonight>;
    let el: HTMLElement;

    afterEach(() => {
      el.remove();
      localStorage.clear();
      document.documentElement.lang = 'de';
    });

    it('shows London with guides in English and keeps the place when the language changes', async () => {
      TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: CLOCK, useValue: () => NOV_26 }] });
      const loader = TestBed.inject(PlaceListLoader);
      const list = await loader.load();
      const london = list.find((p) => p.name === 'London' && p.cc === 'GB');
      TestBed.inject(TonightService).choosePlace(storedPlace(london!));
      TestBed.inject(TonightService).setDarkness(2);
      fixture = TestBed.createComponent(Tonight);
      el = fixture.nativeElement as HTMLElement;
      document.body.append(el);
      await fixture.whenStable();
      expect(el.querySelector('h1')?.textContent).toBe('Heute Nacht');
      TestBed.inject(Language).set('en');
      await fixture.whenStable();
      const text = el.textContent?.replace(/\s+/g, ' ') ?? '';
      expect(el.querySelector('h1')?.textContent).toBe('Tonight');
      expect(el.querySelector('h2')?.textContent).toBe('Where are you tonight?');
      expect((el.querySelector('#place-search') as HTMLInputElement).value).toBe('London');
      expect(text).toContain('England, United Kingdom');
      expect(text).toContain('How to find it');
      expect(text).not.toContain('There is no guide for this place yet');
      expect(text).toContain('Before you go out');
    });
  });

  describe('the place field', { timeout: 30_000 }, () => {
    let fixture: ComponentFixture<PlacePicker>;
    let el: HTMLElement;

    afterEach(() => {
      el.remove();
      localStorage.clear();
    });

    it('says the places are loading when typed into before the list is there, then shows them', async () => {
      TestBed.configureTestingModule({});
      TestBed.inject(Language).set('en');
      fixture = TestBed.createComponent(PlacePicker);
      el = fixture.nativeElement as HTMLElement;
      document.body.append(el);
      await fixture.whenStable();
      const field = el.querySelector<HTMLInputElement>('#place-search') as HTMLInputElement;
      field.dispatchEvent(new Event('focus'));
      field.value = 'Munich';
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
      expect(el.querySelector('.popup')?.textContent).toContain('Loading places …');
      await TestBed.inject(PlaceListLoader).load();
      await fixture.whenStable();
      const first = el.querySelector('[role="option"]');
      expect(first?.querySelector('.name')?.textContent).toBe('Munich');
      expect(first?.querySelector('.region')?.textContent).toBe('Bavaria');
      expect(PLACE_LIST.length).toBeGreaterThan(6000);
    });
  });
});
