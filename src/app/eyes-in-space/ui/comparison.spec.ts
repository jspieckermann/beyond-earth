import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { Language } from '../../core/language';

describe('EyesComparison', { timeout: 30_000 }, () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding())] });
    harness = await RouterTestingHarness.create();
    document.body.appendChild(harness.fixture.nativeElement);
  });

  afterEach(() => {
    (harness.fixture.nativeElement as HTMLElement).remove();
    localStorage.clear();
  });

  const el = () => harness.routeNativeElement as HTMLElement;
  const url = () => TestBed.inject(Router).url;
  const range = () => el().querySelector('input[type="range"]') as HTMLInputElement;
  const frame = () => el().querySelector('.frame') as HTMLElement;

  async function open(path: string) {
    await harness.navigateByUrl(path);
    await settle();
  }

  async function settle() {
    for (let i = 0; i < 3; i++) {
      await harness.fixture.whenStable();
      await new Promise((r) => setTimeout(r));
    }
  }

  it('opens from Webb’s Pillars of Creation (9) with both aligned pictures and the line in the middle', async () => {
    await open('/module/augen-im-all/9');
    (el().querySelector('a[href$="/vergleich"]') as HTMLElement).click();
    await settle();
    expect(url()).toBe('/module/augen-im-all/9/vergleich');
    const sources = [...el().querySelectorAll('.frame img')].map((img) => img.getAttribute('src'));
    expect(sources[0]).toMatch(/^\/eyes\/img\/cmp-saeulen-der-schoepfung-hubble-\d+\.webp$/);
    expect(sources[1]).toMatch(/^\/eyes\/img\/cmp-saeulen-der-schoepfung-webb-\d+\.webp$/);
    expect(range().value).toBe('50');
    expect(range().step).toBe('5');
    expect(range().getAttribute('aria-label')).toBe('Trennlinie zwischen Hubble und Webb');
    expect(frame().style.getPropertyValue('--line')).toBe('50%');
  });

  it('shows the labels, the one sentence and both credits', async () => {
    await open('/module/augen-im-all/8/vergleich');
    const text = el().textContent ?? '';
    expect(text).toContain('Hubble · sichtbares Licht');
    expect(text).toContain('Webb · Infrarot');
    expect(text).toContain('Wo Hubble Staub sieht, sieht Webb die Sterne darin.');
    expect(text).toContain('Hubble: NASA, ESA/Hubble and the Hubble Heritage Team · CC BY 4.0');
    expect(text).toContain('Webb: NASA, ESA, CSA, STScI; J. DePasquale');
    const alts = [...el().querySelectorAll('.frame img')].map((img) => img.getAttribute('alt') ?? '');
    expect(alts.every((alt) => alt.length > 20)).toBe(true);
  });

  it('compares the Crab Nebula from Hubble’s picture 6', async () => {
    await open('/module/augen-im-all/6/vergleich');
    expect(el().querySelector('.frame img')?.getAttribute('src')).toContain('cmp-krebsnebel-hubble');
    expect(el().textContent).toContain('Wo Hubble glühendes Gas sieht');
  });

  it('moves the line with the range', async () => {
    await open('/module/augen-im-all/7/vergleich');
    range().value = '55';
    range().dispatchEvent(new Event('input', { bubbles: true }));
    await harness.fixture.whenStable();
    expect(frame().style.getPropertyValue('--line')).toBe('55%');
    expect(range().getAttribute('aria-valuetext')).toBe('55 %');
  });

  it('closes back to the picture it was opened from, with „Schliessen“ or Escape', async () => {
    await open('/module/augen-im-all/9/vergleich');
    const close = [...el().querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Schliessen') as HTMLElement;
    close.click();
    await settle();
    expect(url()).toBe('/module/augen-im-all/9');
    await open('/module/augen-im-all/6/vergleich');
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    expect(url()).toBe('/module/augen-im-all/6');
  });

  it('speaks English', async () => {
    TestBed.inject(Language).set('en');
    await open('/module/augen-im-all/9/vergleich');
    expect(el().textContent).toContain('Where Hubble sees dust, Webb sees the stars inside it.');
    expect(range().getAttribute('aria-label')).toBe('Dividing line between Hubble and Webb');
  });
});
