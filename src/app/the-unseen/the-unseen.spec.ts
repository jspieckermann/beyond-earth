import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExplorationProgress } from '../core/exploration-progress';
import { Language } from '../core/language';
import { JourneyTestOptions, journeyTestProviders } from '../outward-journey/testing';
import { TheUnseen } from './the-unseen';

describe('TheUnseen', { timeout: 30_000 }, () => {
  let fixture: ComponentFixture<TheUnseen>;
  let el: HTMLElement;

  async function render(inputs: Record<string, unknown> = {}, options: JourneyTestOptions & { lang?: 'de' | 'en' } = {}) {
    TestBed.configureTestingModule({ providers: journeyTestProviders({ now: new Date(Date.UTC(2026, 11, 1, 12)), ...options }) });
    if (options.lang) {
      TestBed.inject(Language).set(options.lang);
    }
    fixture = TestBed.createComponent(TheUnseen);
    for (const [k, v] of Object.entries(inputs)) {
      fixture.componentRef.setInput(k, v);
    }
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await fixture.whenStable();
  }

  const text = () => el.textContent?.replace(/\s+/g, ' ') ?? '';
  const viewSlider = () => el.querySelector<HTMLInputElement>('app-view-switcher input[type="range"]') as HTMLInputElement;
  const ticks = () => [...el.querySelectorAll('app-view-switcher .tick')].map((t) => t.textContent?.trim());
  const explored = () => TestBed.inject(ExplorationProgress).isExplored('E');
  const button = (name: string) =>
    [...el.querySelectorAll<HTMLElement>('button, a')].find((b) => (b.getAttribute('aria-label') ?? b.textContent ?? '').trim().startsWith(name)) as HTMLElement;

  afterEach(() => {
    el?.remove();
    localStorage.clear();
  });

  it('opens with the title as heading, focused, and a way back to the sky', async () => {
    await render();
    const h1 = el.querySelector('h1');
    expect(h1?.textContent?.trim()).toBe('Das Unsichtbare');
    expect(document.activeElement).toBe(h1);
    expect(el.querySelector('a[aria-label="Zurück zum Himmel"]')?.getAttribute('href')).toBe('/');
  });

  it('shows the entry first, then the views, without a closing sentence', async () => {
    await render();
    expect(el.querySelector('.entry .lead')?.textContent).toBe('„Dein Auge sieht nur eine Farbe des Himmels. Hier sind die anderen.“');
    expect([...el.querySelectorAll('section h2')].map((h) => h.textContent?.trim())).toEqual(['Ein Band, viele Lichter']);
    expect(el.querySelector('.closing')).toBeNull();
    expect(el.querySelector('app-light-band')).toBeNull();
    const entry = el.querySelector('.entry')?.textContent ?? '';
    expect(entry).toContain('nur einen schmalen Streifen');
    expect(entry).not.toContain('Klavier');
    expect(entry).toContain('hinter Staub');
    expect(el.querySelectorAll('.entry .aha')).toHaveLength(3);
  });

  it('starts with the visible view and offers five views in order', async () => {
    await render();
    expect(ticks()).toEqual(['Sichtbar', 'Nahes Infrarot', 'Fernes Infrarot', 'Radio', 'Gamma']);
    expect(viewSlider().getAttribute('aria-valuetext')).toBe('Sichtbar');
    expect(text()).toContain('„So sieht dein Auge die Milchstrasse. Die dunklen Flecken sind keine Lücken, das ist Staub.“');
    expect(explored()).toBe(false);
  });

  it('switches to another view, says its sentence and marks the module explored', async () => {
    await render();
    viewSlider().dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    viewSlider().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    await fixture.whenStable();
    expect(el.querySelector('app-view-switcher [aria-live="polite"]')?.textContent).toContain('„Schnelle Teilchen in den Magnetfeldern der Galaxie. Und mittendrin etwas, das funkt.“');
    expect(el.querySelector('app-view-switcher .credit')?.textContent).toContain('Haslam');
    expect(explored()).toBe(true);
  });

  it('lands on the views when coming from Modul A', async () => {
    await render({ startPart: 'lichter' });
    expect(document.activeElement?.textContent?.trim()).toBe('Ein Band, viele Lichter');
  });

  it('opens and closes the fact sheet, returning focus', async () => {
    await render();
    button('Wie genau weiss man das?').click();
    await fixture.whenStable();
    expect(text()).toContain('Karl Jansky');
    el.querySelector('app-fact-sheet')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(el.querySelector('app-fact-sheet')).toBeNull();
    expect(document.activeElement).toBe(button('Wie genau weiss man das?'));
  });

  it('has no links to other modules', async () => {
    await render();
    const hrefs = [...el.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(hrefs.every((h) => h === '/')).toBe(true);
  });

  it('runs a short main-journey variant, ending with "Weiter"', async () => {
    await render({ variant: 'hauptreise' });
    expect(ticks()).toEqual(['Sichtbar', 'Nahes Infrarot', 'Radio']);
    expect(el.querySelector('.stages')).toBeNull();
    expect(button('Bild teilen')).toBeUndefined();
    expect(text()).toContain('„Und alles, was du hier siehst, ist alt. Licht braucht Zeit.“');
    const done = vi.fn();
    fixture.componentInstance.completed.subscribe(done);
    button('Weiter').click();
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('offers no "Bild teilen"', async () => {
    await render();
    expect(button('Bild teilen')).toBeUndefined();
    expect(el.querySelector('app-share-card-dialog')).toBeNull();
  });

  it('speaks English', async () => {
    await render({}, { lang: 'en' });
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('The unseen');
    expect([...el.querySelectorAll('section h2')].map((h) => h.textContent?.trim())).toEqual(['One band, many lights']);
  });
});
