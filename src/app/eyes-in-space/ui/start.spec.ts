import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { Language } from '../../core/language';

describe('EyesStart', { timeout: 30_000 }, () => {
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
  const button = (label: string) => [...el().querySelectorAll('button')].find((b) => b.textContent?.trim() === label) as HTMLElement;

  async function open(path = '/module/augen-im-all') {
    await harness.navigateByUrl(path);
    await settle();
  }

  async function settle() {
    await harness.fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    await harness.fixture.whenStable();
  }

  it('introduces both telescopes together, with no choice between them', async () => {
    await open();
    const text = el().textContent?.replace(/\s+/g, ' ') ?? '';
    expect(text).toContain('Zwei Teleskope schauen für uns ins All.');
    expect(text).toContain('Hier zeigen beide je zehn Bilder, von nah nach fern.');
    expect(el().querySelectorAll('a[href*="/hubble"], a[href*="/webb"]')).toHaveLength(0);
  });

  it('shows both telescope photos whole, with their names, years and credits', async () => {
    await open();
    const figures = [...el().querySelectorAll('figure')];
    expect(figures.map((f) => f.querySelector('.name')?.textContent?.trim())).toEqual(['Hubble', 'James Webb']);
    expect(figures.map((f) => f.querySelector('.since')?.textContent?.trim())).toEqual(['seit 1990', 'seit 2021']);
    expect(figures[0].querySelector('img')?.getAttribute('src')).toMatch(/^\/eyes\/img\/hubble-teleskop-\d+\.webp$/);
    expect(figures[1].querySelector('img')?.getAttribute('alt')).toContain('Hauptspiegel von Webb');
    expect(figures[0].querySelector('.credit')?.textContent?.trim()).toBe('Bild: NASA');
    expect(figures[1].querySelector('.credit')?.textContent?.trim()).toBe('Bild: NASA/Goddard/Chris Gunn');
  });

  it('sets the two telescopes against each other in one table', async () => {
    await open();
    const table = el().querySelector('table') as HTMLTableElement;
    expect(table.caption?.textContent?.trim()).toBe('Hubble und Webb im Vergleich');
    expect([...table.querySelectorAll('thead th')].map((th) => [th.textContent?.trim(), th.getAttribute('scope')])).toEqual([
      ['Hubble', 'col'],
      ['Webb', 'col'],
    ]);
    const rows = [...table.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent?.trim()));
    expect(rows.map((r) => r[0])).toEqual(['Im All seit', 'Spiegel', 'Licht', 'Ort', 'Betrieben von']);
    expect(rows[1]).toEqual(['Spiegel', '2,4 Meter', '6,5 Meter, 18 goldene Waben']);
  });

  it('leads on to picture 1 with its link and with the right arrow key', async () => {
    await open();
    const begin = el().querySelector('a.begin') as HTMLAnchorElement;
    expect(begin.textContent?.trim()).toBe('Zu den 20 Bildern');
    expect(begin.getAttribute('href')).toBe('/module/augen-im-all/1');
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    await settle();
    expect(url()).toBe('/module/augen-im-all/1');
  });

  it('tells both stories with their fact tables in the sheet, and returns focus when it closes', async () => {
    await open();
    const more = button('Mehr über die beiden');
    more.focus();
    more.click();
    await settle();
    const sheet = el().querySelector('app-fact-sheet') as HTMLElement;
    expect(sheet.textContent).toContain('Hubble und Webb');
    expect(sheet.textContent).toContain('Seit dem 24. April 1990 kreist Hubble um die Erde');
    expect(sheet.textContent).toContain('Am 25. Dezember 2021 flog Webb los');
    expect(sheet.querySelectorAll('app-eyes-telescope-facts')).toHaveLength(2);
    expect(document.activeElement?.id).toBe('facts-title');
    // The arrow key belongs to the sheet while it is open.
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    await settle();
    expect(url()).toBe('/module/augen-im-all');
    sheet.querySelector('section')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    expect(el().querySelector('app-fact-sheet')).toBeNull();
    expect(document.activeElement).toBe(button('Mehr über die beiden'));
  });

  it('speaks English', async () => {
    TestBed.inject(Language).set('en');
    await open();
    expect(el().querySelector('a.begin')?.textContent?.trim()).toBe('On to the 20 pictures');
    expect(el().textContent).toContain('Two telescopes look into space for us.');
    expect(el().querySelector('caption')?.textContent?.trim()).toBe('Hubble and Webb compared');
  });
});
