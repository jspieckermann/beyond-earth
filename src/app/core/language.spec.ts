import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { catalogProblems } from './catalog-check';
import { dateFormat, formatNumber, lowerCase, numberFormat } from './format';
import { BROWSER_STORAGE } from './local-store';
import { LANGUAGE_KEY, Language, PREFERRED_LANGUAGES, detectLanguage, localized } from './language';

function blockedStorage(): Storage {
  const fail = () => {
    throw new Error('blocked');
  };
  return { length: 0, clear: fail, getItem: fail, key: fail, removeItem: fail, setItem: fail };
}

describe('detectLanguage', () => {
  it('chooses German for any German region', () => {
    expect(detectLanguage(['de-AT'])).toBe('de');
    expect(detectLanguage(['de_CH', 'en'])).toBe('de');
  });

  it('chooses the first of German and English', () => {
    expect(detectLanguage(['fr-FR', 'en-US', 'de'])).toBe('en');
    expect(detectLanguage(['fr-FR', 'de-DE'])).toBe('de');
    expect(detectLanguage(['EN-gb'])).toBe('en');
  });

  it('falls back to English', () => {
    expect(detectLanguage([])).toBe('en');
    expect(detectLanguage(['fr', 'it'])).toBe('en');
  });
});

describe('Language', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'de';
  });

  it('follows the browser on a first visit and declares the language', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PREFERRED_LANGUAGES, useValue: ['fr-FR', 'en-US'] }] });
    const language = TestBed.inject(Language);
    TestBed.tick();
    expect(language.current()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('runs the unit tests in German by default', () => {
    expect(TestBed.inject(Language).current()).toBe('de');
  });

  it('stores a choice that wins over the browser later', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PREFERRED_LANGUAGES, useValue: ['en'] }] });
    TestBed.inject(Language).set('de');
    expect(localStorage.getItem(LANGUAGE_KEY)).toBe('de');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: PREFERRED_LANGUAGES, useValue: ['en'] }] });
    expect(TestBed.inject(Language).current()).toBe('de');
  });

  it('ignores a stored value it does not know', () => {
    localStorage.setItem(LANGUAGE_KEY, 'fr');
    TestBed.configureTestingModule({ providers: [{ provide: PREFERRED_LANGUAGES, useValue: ['en'] }] });
    expect(TestBed.inject(Language).current()).toBe('en');
  });

  it('switches the declared language at once', () => {
    const language = TestBed.inject(Language);
    TestBed.tick();
    expect(document.documentElement.lang).toBe('de');
    language.set('en');
    TestBed.tick();
    expect(document.documentElement.lang).toBe('en');
  });

  it('keeps the choice for the visit when storage is refused', () => {
    TestBed.configureTestingModule({ providers: [{ provide: BROWSER_STORAGE, useValue: blockedStorage() }] });
    const language = TestBed.inject(Language);
    language.set('en');
    expect(language.current()).toBe('en');
  });

  it('gives components the catalog of the current language', async () => {
    @Component({ selector: 'app-probe', template: '{{ t().hello }}' })
    class Probe {
      protected readonly t = localized({ de: { hello: 'Hallo' }, en: { hello: 'Hello' } });
    }
    const fixture = TestBed.createComponent(Probe);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toBe('Hallo');
    TestBed.inject(Language).set('en');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toBe('Hello');
  });
});

describe('format', () => {
  it('formats numbers per language', () => {
    expect(formatNumber('de', 1234.5)).toBe('1.234,5');
    expect(formatNumber('en', 1234.5)).toBe('1,234.5');
    expect(numberFormat('de', { maximumFractionDigits: 1 })).toBe(numberFormat('de', { maximumFractionDigits: 1 }));
  });

  it('formats long dates per language', () => {
    const date = new Date(2026, 10, 18);
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
    expect(dateFormat('de', options).format(date)).toBe('Mittwoch, 18. November');
    expect(dateFormat('en', options).format(date)).toBe('Wednesday 18 November');
    expect(dateFormat('en', options)).toBe(dateFormat('en', options));
  });

  it('lowers case per language', () => {
    expect(lowerCase('de', 'ÜBER')).toBe('über');
    expect(lowerCase('en', 'Arcturus')).toBe('arcturus');
  });
});

describe('catalogProblems', () => {
  it('accepts complete catalogs', () => {
    const fn = (n: number) => `${n}`;
    expect(catalogProblems({ de: { a: 'Zurück', b: [fn], c: { d: 'Mond' } }, en: { a: 'Back', b: [fn], c: { d: 'Moon' } } })).toEqual([]);
  });

  it('reports what is missing or wrong', () => {
    const problems = catalogProblems({
      de: { a: 'Zurück', b: 'Mond', c: ['x', 'y'], d: 'Sonne', e: () => '' },
      en: { a: 'Zurück', b: ' ', c: ['x'], f: 'Sun', e: 'text' },
    });
    expect(problems).toEqual([
      '.a: German letters in English "Zurück"',
      '.b: empty text',
      '.c: 2 entries in German, 1 in English',
      '.d: missing in English',
      '.e: function in German, string in English',
      '.f: missing in German',
    ]);
  });

  it('allows names that keep German letters', () => {
    expect(catalogProblems({ de: { a: 'München' }, en: { a: 'near Lüneburg' } }, ['Lüneburg'])).toEqual([]);
  });
});
