import { ComponentFixture, TestBed } from '@angular/core/testing';
import { catalogProblems } from '../core/catalog-check';
import { Language } from '../core/language';
import { journeyTestProviders } from '../outward-journey/testing';
import { destinationGroups, findDestination, searchDestinations } from './data/destinations';
import { pictureCredit } from '../outward-journey/data/body-picture';
import { formatCount, formatDistance, formatDuration, formatKms, formatPercent } from './engine/format';
import { TRAVEL_RULES, historyAnchor, travel } from './engine/travel';
import { LIGHT_SPEED_TEXT } from './i18n';
import { LightSpeedJourney, announce } from './light-speed-journey';

const NOW = new Date(Date.UTC(2026, 10, 23, 12));

describe('Modul B in English', () => {
  it('has complete English texts that match the travel rules', () => {
    expect(catalogProblems(LIGHT_SPEED_TEXT, ['Boötes'])).toEqual([]);
    expect(LIGHT_SPEED_TEXT.en.anchors).toHaveLength(TRAVEL_RULES.anchors.length);
    expect(LIGHT_SPEED_TEXT.de.anchors).toEqual(TRAVEL_RULES.anchors.map((a) => a.text));
    expect(LIGHT_SPEED_TEXT.en.facts.facts[3]).toContain(`${TRAVEL_RULES.generationYears} years`);
    expect(LIGHT_SPEED_TEXT.en.facts.facts[3]).toContain(`${TRAVEL_RULES.oneGenerationUpTo} years`);
  });

  it('formats durations, speeds, counts and distances in English', () => {
    expect(formatDuration(30 / (365.25 * 86400), 'en')).toBe('30 seconds');
    expect(formatDuration(60 / (365.25 * 86400), 'en')).toBe('1 minute');
    expect(formatDuration(5 / (365.25 * 24), 'en')).toBe('5 hours');
    expect(formatDuration(1 / 365.25, 'en')).toBe('1 day');
    expect(formatDuration(1, 'en')).toBe('1 year');
    expect(formatDuration(21.2, 'en')).toBe('21.2 years');
    expect(formatDuration(424.4, 'en')).toBe('424 years');
    expect(formatDuration(2.5e7, 'en')).toBe('25 million years');
    expect(formatDuration(3.7e9, 'en')).toBe('3.7 billion years');
    expect(formatPercent(0.104, 'en')).toBe('10.4');
    expect(formatPercent(0.999999, 'en')).toBe('99.9999');
    expect(formatKms(0.1, 'en')).toBe('29,979');
    expect(formatCount(2991, 'en')).toBe('2,991');
    expect(formatDistance(4.24, 'en')).toBe('4.24 light-years');
    expect(formatDistance(2.5e6, 'en')).toBe('about 2.5 million light-years');
    expect(formatDistance(55e6 / 9.4607e12, 'en')).toBe('55 million km');
    expect(formatDistance(4.6e9, 'en')).toBe('about 4.6 billion light-years');
    expect(formatDuration(21.2)).toBe('21,2 Jahre');
  });

  it('builds the sentences of a journey in English', () => {
    const one = travel({ kind: 'journey', lightYears: 4.24 }, 0.2, NOW, null, 'en');
    expect(one.outcome).toBe('Whoever sets off, arrives.');
    expect(announce('Proxima Centauri', 0.2, one, 'en')).toBe(
      'Proxima Centauri, 20 % of the speed of light: on Earth 21.2 years, on board 20.8 years. Whoever sets off, arrives.',
    );
    const far = travel({ kind: 'journey', lightYears: 4.6e9, lowerBound: true }, 0.5, NOW, null, 'en');
    expect(announce('Webb’s First Deep Field', 0.5, far, 'en')).toContain('on Earth at least 9.2 billion years');
    expect(travel({ kind: 'never' }, 0.5, NOW, null, 'en').outcome).toMatch(/^Never\./);
    expect(travel({ kind: 'here' }, 0.5, NOW, null, 'en').outcome).toMatch(/^You do not need to travel/);
    expect(historyAnchor(3, 'en')).toBe('3 generations: that is about as far back as the Second World War.');
    expect(historyAnchor(50_000, 'en')).toBe('50,000 generations: more than there have ever been people of our species (about 12,000 generations).');
    expect(travel({ kind: 'journey', lightYears: 4.24 }, 0.01, NOW, 1989, 'en').kind === 'journey').toBe(true);
    const birth = travel({ kind: 'journey', lightYears: 4.24 }, 0.5, NOW, 1989, 'en');
    expect(birth.kind === 'journey' && birth.birthLine).toBe('Had you set off when you were born, you would already have arrived: in the year 1997.');
    const slow = travel({ kind: 'journey', lightYears: 4.24 }, 0.0001, NOW, 1989, 'en');
    expect(slow.kind === 'journey' && slow.birthLine).toBe('Had you set off when you were born, you would have covered 0.088 % of the way by today.');
  });

  it('lists and searches the destinations by their English names', () => {
    expect(destinationGroups('en').map((g) => g.title)).toEqual([
      'The Earth',
      'Earth and Moon',
      'The solar system',
      'Neighbouring star systems',
      'The whole Milky Way',
      'The Local Group',
      'The whole universe',
    ]);
    expect(findDestination('barnard', 'en')?.name).toBe('Barnard’s Star');
    expect(findDestination('erde', 'en')?.distanceLabel).toBe('This is where we live');
    expect(searchDestinations('MAGELLANIC', 'en').flatMap((g) => g.destinations.map((d) => d.name))).toEqual([
      'Large Magellanic Cloud',
      'Small Magellanic Cloud',
    ]);
    expect(searchDestinations('Wolke', 'en')).toEqual([]);
    expect(pictureCredit('andromeda', 'en')).toBe('Picture: Adam Evans · CC BY 2.0');
    expect(pictureCredit('voyager', 'en')).toContain('Public domain');
  });

  describe('the planner', { timeout: 30_000 }, () => {
    let fixture: ComponentFixture<LightSpeedJourney>;
    let el: HTMLElement;

    afterEach(() => {
      el.remove();
      document.body.replaceChildren();
      localStorage.clear();
      document.documentElement.lang = 'de';
    });

    it('speaks English and keeps the chosen destination when the language changes', async () => {
      TestBed.configureTestingModule({ providers: journeyTestProviders({ now: NOW }) });
      fixture = TestBed.createComponent(LightSpeedJourney);
      fixture.componentRef.setInput('destinationId', 'andromeda');
      el = fixture.nativeElement as HTMLElement;
      document.body.appendChild(el);
      await fixture.whenStable();
      expect(el.querySelector('.goal-name')?.textContent).toBe('Andromeda');
      TestBed.inject(Language).set('en');
      await fixture.whenStable();
      const text = el.textContent?.replace(/\s+/g, ' ') ?? '';
      expect(el.querySelector('h1')?.textContent).toBe('Travelling at the speed of light');
      expect(el.querySelector('.goal-name')?.textContent).toBe('Andromeda');
      expect(el.querySelector('.goal-distance')?.textContent).toBe('about 2.5 million light-years');
      expect(text).toContain('Change destination');
      expect(text).toContain('of the speed of light');
      expect([...el.querySelectorAll('dt')].map((d) => d.textContent)).toEqual(['On board', 'On Earth', 'Generations on board', 'Generations on Earth']);
      expect(text).toContain('25 million years');
      expect(text).toContain('How do we know this?');
      expect(el.querySelector('a[aria-label="Back to the sky"]')).not.toBeNull();
    });
  });
});
