import { TestBed } from '@angular/core/testing';
import { hasRoutes } from '../engine/region';
import PLACE_LIST from './places.json';
import {
  MAX_SUGGESTIONS,
  PlaceList,
  PlaceListLoader,
  countryName,
  darkSkySuggestions,
  deviceLabels,
  devicePlace,
  labelOf,
  listedPlace,
  nearestTown,
  normalize,
  placeName,
  placeRegion,
  searchPlaces,
  storedPlace,
  suggestedDarkness,
  suggestionReason,
} from './places';

const LIST = PLACE_LIST as PlaceList;
const find = (name: string) => LIST.find((p) => p.name === name || p.de === name || p.en === name) ?? null;
const names = (query: string, lang: 'de' | 'en') => searchPlaces(LIST, query).map((p) => placeName(p, lang));

describe('the worldwide place list', () => {
  it('grades towns by size: DACH from 15.000, the rest of Europe from 50.000, elsewhere from 100.000', () => {
    const towns = LIST.filter((p) => !p.dark);
    const europe = new Set(['FR', 'GB', 'IT', 'ES', 'PL', 'NL', 'SE']);
    for (const p of towns) {
      if (['DE', 'AT', 'CH'].includes(p.cc)) {
        expect(p.pop).toBeGreaterThanOrEqual(15_000);
      } else if (europe.has(p.cc)) {
        expect(p.pop).toBeGreaterThanOrEqual(50_000);
      } else if (['US', 'CA', 'AU', 'JP', 'BR'].includes(p.cc)) {
        expect(p.pop).toBeGreaterThanOrEqual(100_000);
      }
    }
    expect(towns.length).toBeGreaterThan(6000);
    expect(find('Voiron')).toBeNull();
    expect(find('Lüneburg')?.cc).toBe('DE');
  });

  it('keeps rounded coordinates, a time zone and a country for every place', () => {
    for (const p of LIST) {
      expect(Math.round(p.lat * 100) / 100).toBe(p.lat);
      expect(Math.round(p.lon * 100) / 100).toBe(p.lon);
      expect(p.tz).toMatch(/^[A-Za-z_]+\/[A-Za-z_/-]+$/);
      expect(p.cc).toMatch(/^[A-Z]{2}$/);
    }
  });

  it('holds the dark-sky places of the German-speaking countries and of Europe', () => {
    const dark = LIST.filter((p) => p.dark);
    expect(dark.map((p) => p.name)).toEqual(expect.arrayContaining(['Sternenpark Westhavelland', 'Sternenpark Rhön', 'Galloway Forest Park', 'Kerry Dark Sky Reserve']));
    expect(new Set(dark.map((p) => p.cc)).size).toBeGreaterThan(10);
  });
});

describe('the place search', () => {
  it('finds a place by its German, English and local name and shows the name of the language', () => {
    expect(names('Munich', 'en')[0]).toBe('Munich');
    expect(names('Munich', 'de')[0]).toBe('München');
    expect(names('München', 'en')[0]).toBe('Munich');
    expect(names('Mailand', 'en')[0]).toBe('Milan');
    expect(names('Milan', 'de')[0]).toBe('Mailand');
    expect(names('Munchen', 'de')[0]).toBe('München');
    expect(names('Muenchen', 'de')[0]).toBe('München');
    expect(names('Zur', 'de')[0]).toBe('Zürich');
    expect(names('Lüne', 'en')).toContain('Lüneburg');
  });

  it('shows the region with the country in the language', () => {
    expect(placeRegion(find('Edinburgh')!, 'en')).toBe('Scotland, United Kingdom');
    expect(placeRegion(find('Edinburgh')!, 'de')).toBe('Scotland, Vereinigtes Königreich');
    expect(placeRegion(find('München')!, 'de')).toBe('Bayern');
    expect(placeRegion(find('München')!, 'en')).toBe('Bavaria');
    expect(placeRegion(find('Wien')!, 'de')).toBe('Wien, Österreich');
    expect(placeRegion(find('Galloway Forest Park')!, 'de')).toBe('Sternenpark · Vereinigtes Königreich');
    expect(placeRegion(find('Galloway Forest Park')!, 'en')).toBe('Dark-sky park · United Kingdom');
    expect(countryName('CH', 'en')).toBe('Switzerland');
  });

  it('finds Edinburgh and Galloway Forest', () => {
    expect(names('Edinb', 'en')[0]).toBe('Edinburgh');
    expect(names('Galloway', 'en')).toContain('Galloway Forest Park');
  });

  it('ranks prefixes first, then by size, and shows at most eight', () => {
    expect(searchPlaces(LIST, 'a')).toHaveLength(MAX_SUGGESTIONS);
    expect(searchPlaces(LIST, '  ')).toEqual([]);
    expect(normalize(placeName(searchPlaces(LIST, 'berg')[0], 'de')).startsWith('berg')).toBe(true);
    expect(names('Lon', 'en')[0]).toBe('London');
  });
});

describe('the suggestions and the stored place', () => {
  it('suggests the darkness from the kind of place, in both languages', () => {
    expect(suggestedDarkness(find('Sternenpark Rhön'))).toBe(5);
    expect(suggestedDarkness(find('Hamburg'))).toBe(1);
    expect(suggestedDarkness(find('Lüneburg'))).toBe(2);
    expect(suggestedDarkness(null)).toBe(2);
    expect(suggestionReason(find('Hamburg'))).toBe('Vorgeschlagen für eine Grossstadt.');
    expect(suggestionReason(find('Lüneburg'), 'en')).toBe('Suggested for a town.');
    expect(suggestionReason(find('Galloway Forest Park'), 'en')).toBe('Suggested for a dark-sky place.');
    expect(suggestionReason(null, 'en')).toBe('Suggested for your location.');
  });

  it('offers the dark-sky places nearest to the stored place, else to the device time zone, else in Germany', () => {
    const edinburgh = find('Edinburgh')!;
    expect(darkSkySuggestions(LIST, edinburgh, 'Europe/Berlin').map((p) => p.name)).toEqual(['Moffat', 'Northumberland Dark Sky Park']);
    expect(darkSkySuggestions(LIST, null, 'Europe/London').every((p) => p.cc === 'GB')).toBe(true);
    expect(darkSkySuggestions(LIST, null, 'Antarctica/Troll').every((p) => p.cc === 'DE')).toBe(true);
    expect(darkSkySuggestions(LIST, null, 'Antarctica/Troll')).toHaveLength(2);
  });

  it('stores a listed place with its names in both languages and finds it again, also when stored before', () => {
    const stored = storedPlace(find('München')!);
    expect(stored.name).toBe('München');
    expect(labelOf(stored, 'en')).toEqual({ name: 'Munich', region: 'Bavaria' });
    expect(listedPlace(LIST, stored)?.en).toBeUndefined();
    expect(listedPlace(LIST, { name: 'München', region: 'Bayern', lat: 48.14, lon: 11.58, tz: 'Europe/Berlin', source: 'list' })?.name).toBe('Munich');
    expect(listedPlace(LIST, { name: 'Dein Standort', lat: 53.55, lon: 10, tz: 'Europe/Berlin', source: 'device' })).toBeNull();
    expect(labelOf({ name: 'Hamburg', region: 'Hamburg', lat: 53.55, lon: 9.99, tz: 'Europe/Berlin', source: 'list' }, 'en')).toEqual({ name: 'Hamburg', region: 'Hamburg' });
  });

  it('names the device location after the nearest town within 25 km, also abroad', () => {
    expect(deviceLabels(LIST, 53.55, 10).de.name).toBe('Dein Standort (Hamburg)');
    expect(deviceLabels(LIST, 48.15, 11.6).en.name).toBe('Your location (Munich)');
    expect(deviceLabels(LIST, 40.42, -3.7).de.name).toBe('Dein Standort (Madrid)');
    expect(deviceLabels(LIST, 72, -40).de.name).toBe('Dein Standort');
    expect(deviceLabels(LIST, 72, -40).en).toEqual({ name: 'Your location', region: 'Rounded location' });
    expect(nearestTown(LIST, 50.5, 9.95)?.dark).toBeFalsy();
    expect(devicePlace(LIST, 53.55, 10, 'Europe/Berlin')).toMatchObject({ name: 'Dein Standort (Hamburg)', source: 'device' });
  });

  it('loads the list once, in the background', async () => {
    const loader = TestBed.inject(PlaceListLoader);
    expect(loader.list()).toBeNull();
    const list = await loader.load();
    expect(loader.list()).toBe(list);
    expect(await loader.load()).toBe(list);
    expect(list.length).toBe(LIST.length);
  });
});

describe('the guides', () => {
  it('hold between 45° and 56° North at any longitude', () => {
    expect(hasRoutes(find('London')!)).toBe(true);
    expect(hasRoutes(find('Montréal')!)).toBe(true);
    expect(hasRoutes(find('Hamburg')!)).toBe(true);
    expect(hasRoutes({ lat: 40.42, lon: -3.7 })).toBe(false);
    expect(hasRoutes({ lat: 59.33, lon: 18.07 })).toBe(false);
  });
});
