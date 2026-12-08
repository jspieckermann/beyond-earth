import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { ExplorationProgress } from '../core/exploration-progress';
import { Language } from '../core/language';
import { MATCH_MEDIA } from '../core/layout-mode';
import { provideLocalizedTitles } from '../core/page-title';
import { REDUCED_MOTION_QUERY } from '../outward-journey/engine/zoom-state';
import { TheJourneyPage } from './the-journey-page';

describe('TheJourneyPage', { timeout: 30_000 }, () => {
  let harness: RouterTestingHarness;

  async function open(url: string, options: { lang?: 'de' | 'en'; desktop?: boolean; explored?: 'B' } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideLocalizedTitles(),
        {
          provide: MATCH_MEDIA,
          useValue: (query: string) => ({
            matches: query === REDUCED_MOTION_QUERY ? false : !!options.desktop && query.includes('1100'),
            addEventListener: () => undefined,
            removeEventListener: () => undefined,
          }),
        },
      ],
    });
    if (options.lang) {
      TestBed.inject(Language).set(options.lang);
    }
    if (options.explored) {
      TestBed.inject(ExplorationProgress).markExplored(options.explored);
    }
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await settle();
  }

  async function settle() {
    for (let i = 0; i < 3; i++) {
      await harness.fixture.whenStable();
      await new Promise((r) => setTimeout(r));
    }
  }

  const el = () => harness.routeNativeElement as HTMLElement;
  const url = () => TestBed.inject(Router).url;
  const h1 = () => el().querySelector('h1');
  const text = () => el().textContent?.replace(/\s+/g, ' ') ?? '';
  const link = (name: string) => [...el().querySelectorAll('a')].find((a) => (a.getAttribute('aria-label') ?? a.textContent ?? '').trim().startsWith(name));
  const imgs = () => [...el().querySelectorAll<HTMLImageElement>('.pictures img')];
  const live = () => el().querySelector('[aria-live="polite"]')?.textContent?.trim();
  const src = () => imgs().map((i) => i.getAttribute('src'));
  const button = (name: string) => [...el().querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === name) as HTMLButtonElement | undefined;
  const count = () => el().querySelector('.pictures .count')?.textContent?.trim();
  const pips = () => [...el().querySelectorAll('.pictures .pip')];
  async function press(name: string) {
    button(name)?.click();
    await settle();
  }
  /** A touch swipe from x0 to x1 that starts on the given element. */
  async function swipeOn(target: Element, x0: number, x1: number) {
    target.dispatchEvent(new PointerEvent('pointerdown', { clientX: x0, clientY: 300, pointerType: 'touch', bubbles: true }));
    target.dispatchEvent(new PointerEvent('pointerup', { clientX: x1, clientY: 300, pointerType: 'touch', bubbles: true }));
    await settle();
  }

  afterEach(() => localStorage.clear());

  it('starts with the card of Modul A at /reise', async () => {
    await open('/reise');
    expect(TestBed.inject(Title).getTitle()).toBe('Die Reise · Beyond Earth');
    expect(el().querySelector('.kicker')?.textContent?.trim()).toBe('Modul A · 1 von 7');
    expect(h1()?.textContent).toBe('Die Reise nach draussen');
    expect(link('Eintauchen')?.getAttribute('href')).toBe('/module/reise-nach-draussen');
    expect(link('Weiter')?.getAttribute('href')).toBe('/reise/lichtgeschwindigkeit');
    expect(link('Zurück zum Himmel')?.getAttribute('href')).toBe('/');
    expect(el().querySelector('.back-link')).toBeNull();
    expect(src()).toEqual(['the-journey/img/de/a-erde-phone.webp']);
  });

  it('shows a module card with label, title, line, description, picture and „Eintauchen“', async () => {
    await open('/reise/lichtgeschwindigkeit');
    expect(el().querySelector('.kicker')?.textContent?.trim()).toBe('Modul B · 2 von 7');
    expect(h1()?.textContent).toBe('Reisen mit Lichtgeschwindigkeit');
    expect(el().querySelector('.line')?.textContent).toBe('„Acht Minuten bis zur Sonne. Dann weiter.“');
    expect(text()).toContain('Such dir ein Ziel und ein Tempo.');
    expect(link('Eintauchen')?.getAttribute('href')).toBe('/module/lichtgeschwindigkeit');
    expect(el().querySelector('.back-link')?.getAttribute('href')).toBe('/reise');
    expect(link('Weiter')?.getAttribute('href')).toBe('/reise/galaktisches-jahr');
    expect(imgs().map((i) => i.getAttribute('src'))).toEqual(['the-journey/img/de/b-proxima-phone.webp']);
    expect(imgs()[0].getAttribute('alt')).toContain('Proxima Centauri');
    expect(text()).not.toContain('Schon vertieft');
  });

  it('marks an explored module', async () => {
    await open('/reise/lichtgeschwindigkeit', { explored: 'B' });
    expect(el().querySelector('.explored')?.textContent).toBe('Schon vertieft');
  });

  it('shows the desktop pictures on wide screens', async () => {
    await open('/reise', { desktop: true });
    expect(src()).toEqual(['the-journey/img/de/a-erde-desktop.webp']);
  });

  it('shows the closing card with Heute Nacht and the way to the sky', async () => {
    await open('/reise/heute-nacht');
    expect(h1()?.textContent).toBe('Und jetzt: raus');
    expect(text()).toContain('„Und all das kannst du sehen. Heute Nacht, über dir.“');
    expect(link('Heute Nacht öffnen')?.getAttribute('href')).toBe('/heute-nacht');
    expect(link('Zum Himmel')?.getAttribute('href')).toBe('/');
    expect(link('Weiter')).toBeUndefined();
  });

  it('shows card 6 for Modul F, diving into the start with both telescopes', async () => {
    await open('/reise/augen-im-all');
    expect(el().querySelector('.kicker')?.textContent?.trim()).toBe('Modul F · 6 von 7');
    expect(h1()?.textContent).toBe('Die Augen im All');
    expect(text()).toContain('Blättere durch die schönsten Bilder von Hubble und Webb');
    expect(link('Eintauchen')?.getAttribute('href')).toBe('/module/augen-im-all');
    expect(link('Weiter')?.getAttribute('href')).toBe('/reise/heute-nacht');
    expect(imgs().map((img) => img.getAttribute('alt'))[0]).toContain('Hubble');
  });

  it('announces card 2 of 7 after turning from card 1', async () => {
    await open('/reise');
    el().querySelector('h1')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await settle();
    expect(live()).toBe('Karte 2 von 7: Reisen mit Lichtgeschwindigkeit');
  });

  it('sends an unknown card to card 1', async () => {
    await open('/reise/irgendwas');
    expect(url()).toBe('/reise');
  });

  it('marks the current dot and jumps with a dot', async () => {
    await open('/reise/galaktisches-jahr');
    const dots = [...el().querySelectorAll('.dots a')];
    expect(dots).toHaveLength(7);
    expect(dots[2].getAttribute('aria-current')).toBe('step');
    expect(dots[4].getAttribute('aria-label')).toBe('Karte 5 von 7: Das Unsichtbare');
    expect(dots[4].getAttribute('href')).toBe('/reise/das-unsichtbare');
    expect(dots[0].getAttribute('href')).toBe('/reise');
  });

  it('turns cards with the arrow keys, moves focus and announces the card', async () => {
    await open('/reise/lichtgeschwindigkeit');
    el().querySelector('h1')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await settle();
    expect(url()).toBe('/reise/galaktisches-jahr');
    expect(document.activeElement?.textContent).toBe('Das galaktische Jahr');
    expect(live()).toBe('Karte 3 von 7: Das galaktische Jahr');
    expect(el().querySelector('.card')?.classList).not.toContain('back');
    el().querySelector('h1')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await settle();
    expect(url()).toBe('/reise/lichtgeschwindigkeit');
    expect(el().querySelector('.card')?.classList).toContain('back');
  });

  it('ignores the arrow keys in a text field', async () => {
    await open('/reise/lichtgeschwindigkeit');
    const field = document.createElement('input');
    el().querySelector('.words')?.appendChild(field);
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await settle();
    expect(url()).toBe('/reise/lichtgeschwindigkeit');
  });

  it('turns cards with a swipe, but not with a mouse drag or a vertical move', async () => {
    await open('/reise/zeitmaschine');
    const card = () => el().querySelector('.card') as HTMLElement;
    const swipe = (x0: number, x1: number, y1 = 300, pointerType = 'touch') => {
      card().dispatchEvent(new PointerEvent('pointerdown', { clientX: x0, clientY: 300, pointerType, bubbles: true }));
      card().dispatchEvent(new PointerEvent('pointerup', { clientX: x1, clientY: y1, pointerType, bubbles: true }));
    };
    swipe(300, 300, 100);
    swipe(300, 100, 300, 'mouse');
    await settle();
    expect(url()).toBe('/reise/zeitmaschine');
    swipe(300, 100);
    await settle();
    expect(url()).toBe('/reise/das-unsichtbare');
    swipe(100, 300);
    await settle();
    expect(url()).toBe('/reise/zeitmaschine');
  });

  it('speaks English and shows the English pictures', async () => {
    await open('/reise/das-unsichtbare', { lang: 'en' });
    expect(el().querySelector('.kicker')?.textContent?.trim()).toBe('Module E · 5 of 7');
    expect(h1()?.textContent).toBe('The unseen');
    expect(el().querySelector('.line')?.textContent).toBe('“What lies behind the dust.”');
    expect(link('Dive in')?.getAttribute('href')).toBe('/module/das-unsichtbare');
    expect(src()).toEqual(['the-journey/img/en/e-sichtbar-phone.webp']);
    expect(button('Next picture')).toBeTruthy();
    expect(count()).toBe('Picture 1 of 2');
  });

  it('switches the pictures when the language changes, without leaving the card', async () => {
    await open('/reise/das-unsichtbare');
    TestBed.inject(Language).set('en');
    await settle();
    expect(url()).toBe('/reise/das-unsichtbare');
    expect(imgs()[0].getAttribute('src')).toBe('the-journey/img/en/e-sichtbar-phone.webp');
    expect(imgs()[0].getAttribute('alt')).toContain('Module E');
  });

  it('shows one picture at a time and steps through a card with several, stopping at both ends', async () => {
    await open('/reise');
    expect(el().querySelector('.pictures')?.getAttribute('role')).toBe('group');
    expect(el().querySelector('.pictures')?.getAttribute('aria-label')).toBe('Bilder');
    expect(count()).toBe('Bild 1 von 3');
    expect(pips().map((p) => p.classList.contains('now'))).toEqual([true, false, false]);
    expect(button('Vorheriges Bild')?.getAttribute('aria-disabled')).toBe('true');
    expect(button('Nächstes Bild')?.getAttribute('aria-disabled')).toBe('false');
    // At the first picture „Vorheriges Bild“ changes nothing.
    await press('Vorheriges Bild');
    expect(src()).toEqual(['the-journey/img/de/a-erde-phone.webp']);
    await press('Nächstes Bild');
    expect(src()).toEqual(['the-journey/img/de/a-sonnensystem-phone.webp']);
    expect(imgs()[0].classList).not.toContain('back');
    await press('Nächstes Bild');
    expect(src()).toEqual(['the-journey/img/de/a-milchstrasse-phone.webp']);
    expect(count()).toBe('Bild 3 von 3');
    expect(button('Nächstes Bild')?.getAttribute('aria-disabled')).toBe('true');
    // At the last picture „Nächstes Bild“ changes nothing, and the card stays.
    await press('Nächstes Bild');
    expect(src()).toEqual(['the-journey/img/de/a-milchstrasse-phone.webp']);
    expect(url()).toBe('/reise');
    await press('Vorheriges Bild');
    expect(src()).toEqual(['the-journey/img/de/a-sonnensystem-phone.webp']);
    expect(imgs()[0].classList).toContain('back');
  });

  it('shows a card with one picture without carousel controls', async () => {
    await open('/reise/lichtgeschwindigkeit');
    expect(imgs()).toHaveLength(1);
    expect(button('Vorheriges Bild')).toBeUndefined();
    expect(button('Nächstes Bild')).toBeUndefined();
    expect(pips()).toHaveLength(0);
    expect(count()).toBeUndefined();
    expect(el().querySelector('.pictures')?.getAttribute('role')).toBeNull();
  });

  it('opens every card at its first picture, and keeps the shown picture when the language changes', async () => {
    await open('/reise/zeitmaschine');
    await press('Nächstes Bild');
    expect(src()).toEqual(['the-journey/img/de/d-lichtleiste-phone.webp']);
    el().querySelector('h1')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await settle();
    expect(src()).toEqual(['the-journey/img/de/e-sichtbar-phone.webp']);
    await press('Nächstes Bild');
    TestBed.inject(Language).set('en');
    await settle();
    expect(src()).toEqual(['the-journey/img/en/e-nah-ir-phone.webp']);
    expect(count()).toBe('Picture 2 of 2');
    el().querySelector('h1')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await settle();
    expect(src()).toEqual(['the-journey/img/en/d-geburtsstern-phone.webp']);
  });

  it('swipes through the pictures on the picture, then turns the card; beside the picture it turns the card', async () => {
    await open('/reise');
    const frame = () => el().querySelector('.frame') as HTMLElement;
    await swipeOn(frame(), 300, 100);
    expect(src()).toEqual(['the-journey/img/de/a-sonnensystem-phone.webp']);
    await swipeOn(frame(), 300, 100);
    expect(src()).toEqual(['the-journey/img/de/a-milchstrasse-phone.webp']);
    expect(url()).toBe('/reise');
    await swipeOn(frame(), 300, 100);
    expect(url()).toBe('/reise/lichtgeschwindigkeit');
    // Back on card 1 (at its first picture), a swipe on the text turns the card at once.
    await swipeOn(el().querySelector('.card') as HTMLElement, 100, 300);
    expect(url()).toBe('/reise');
    await swipeOn(el().querySelector('.words') as HTMLElement, 300, 100);
    expect(url()).toBe('/reise/lichtgeschwindigkeit');
  });

  it('stores nothing', async () => {
    await open('/reise/lichtgeschwindigkeit');
    const before = Object.keys(localStorage).sort();
    el().querySelector('h1')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await settle();
    expect(Object.keys(localStorage).sort()).toEqual(before);
  });

  it('is the page of the route', async () => {
    await open('/reise');
    expect(harness.fixture.debugElement.query((d) => d.componentInstance instanceof TheJourneyPage)).toBeTruthy();
  });
});
