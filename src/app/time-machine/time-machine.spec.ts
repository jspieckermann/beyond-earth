import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BirthYear } from '../core/birth-year';
import { ExplorationProgress } from '../core/exploration-progress';
import { Haptics } from '../core/haptics';
import { JourneyTestOptions, journeyTestProviders } from '../outward-journey/testing';
import { TimeMachine } from './time-machine';

/** A stand-in for IntersectionObserver: tests decide when an element is seen. */
class FakeObserver {
  static all: FakeObserver[] = [];
  readonly elements: Element[] = [];
  constructor(
    private readonly callback: IntersectionObserverCallback,
    readonly options: IntersectionObserverInit = {},
  ) {
    FakeObserver.all.push(this);
  }
  observe(el: Element) {
    this.elements.push(el);
  }
  disconnect() {
    FakeObserver.all = FakeObserver.all.filter((o) => o !== this);
  }
  static see(selector: string) {
    for (const o of [...FakeObserver.all]) {
      const el = o.elements.find((e) => e.matches(selector));
      if (el) {
        o.callback([{ isIntersecting: true, target: el } as unknown as IntersectionObserverEntry], o as unknown as IntersectionObserver);
      }
    }
  }
}

describe('TimeMachine', { timeout: 30_000 }, () => {
  let fixture: ComponentFixture<TimeMachine>;
  let el: HTMLElement;
  let pulse: ReturnType<typeof vi.fn<() => void>>;

  async function render(inputs: Record<string, unknown> = {}, options: JourneyTestOptions & { birthYear?: number } = {}) {
    if (options.birthYear) {
      localStorage.setItem('be.birthYear', JSON.stringify(options.birthYear));
    }
    TestBed.configureTestingModule({ providers: journeyTestProviders({ now: new Date(Date.UTC(2026, 10, 20, 12)), ...options }) });
    pulse = vi.fn<() => void>();
    TestBed.inject(Haptics).pulse = pulse;
    fixture = TestBed.createComponent(TimeMachine);
    for (const [k, v] of Object.entries(inputs)) {
      fixture.componentRef.setInput(k, v);
    }
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await fixture.whenStable();
  }

  const text = () => el.textContent?.replace(/\s+/g, ' ') ?? '';
  const control = (name: string) =>
    [...el.querySelectorAll<HTMLElement>('button, a')].find((b) =>
      (b.getAttribute('aria-label') ?? b.textContent ?? '').replace(/\s+/g, ' ').trim().startsWith(name),
    ) as HTMLElement;
  const input = () => el.querySelector<HTMLInputElement>('#birth-year') as HTMLInputElement;
  const live = () => el.querySelector('app-birth-star [aria-live="polite"]')?.textContent ?? '';
  const names = () => [...el.querySelectorAll('app-light-ladder li.entry h3')].map((h) => h.textContent?.trim());
  const ladder = () =>
    [...el.querySelectorAll('app-light-ladder li')].map((li) =>
      li.classList.contains('life') ? li.textContent?.replace(/\s+/g, ' ').trim() : li.querySelector('h3')?.textContent?.trim() ?? `[${li.textContent?.trim()}]`,
    );
  const explored = () => TestBed.inject(ExplorationProgress).isExplored('D');

  async function enter(year: string) {
    input().value = year;
    input().dispatchEvent(new Event('input'));
    await fixture.whenStable();
    control('Stern finden').click();
    await fixture.whenStable();
  }

  beforeEach(() => {
    FakeObserver.all = [];
    vi.stubGlobal('IntersectionObserver', FakeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    el?.remove();
    document.body.replaceChildren();
    localStorage.clear();
  });

  it('opens with focus on its heading, a way back, the entry first and then the two parts', async () => {
    await render();
    expect(document.activeElement?.tagName).toBe('H1');
    expect(document.activeElement?.textContent).toBe('Licht als Zeitmaschine');
    expect(control('Zurück zum Himmel').getAttribute('href')).toBe('/');
    const first = el.querySelector('.entry p');
    expect(first?.textContent).toBe('„Wenn du einen Stern siehst, siehst du ihn nicht so, wie er jetzt ist. Du siehst ihn so, wie er früher war.“');
    expect(text()).toContain('Es ist wie bei einem Brief, der lange unterwegs war');
    expect(text()).toContain('Jeder Blick zu den Sternen ist ein Blick in die Vergangenheit.');
    expect([...el.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(['Dein Geburtsstern', 'Die Lichtleiste']);
    const order = [...el.querySelectorAll('.page > .entry, section')].map((n) => n.className.split(' ')[0]);
    expect(order).toEqual(['entry', 'birth', 'ladder']);
  });

  it('invites without a birth year and shows Arktur as an example', async () => {
    await render();
    expect(text()).toContain('„Irgendwo am Himmel gibt es einen Stern, dessen Licht genau so alt ist wie du.“');
    expect(el.querySelector('label[for="birth-year"]')?.textContent).toBe('Dein Geburtsjahr');
    expect(text()).toContain('Dein Geburtsjahr bleibt auf diesem Gerät.');
    expect(text()).toContain('Zum BeispielArktur');
    expect(text()).toContain('Das Licht, das heute von Arktur ankommt, ist um 1990 losgeflogen, kurz nachdem die Mauer gefallen war.');
    expect(el.querySelector('li.entry.birth')).toBeNull();
    expect(el.querySelector('li.life')).toBeNull();
    expect(control('Bild teilen')).toBeUndefined();
    expect(explored()).toBe(false);
  });

  it('explains an invalid year at the field and stores nothing', async () => {
    await render();
    await enter('1850');
    expect(el.querySelector('#birth-year-error')?.textContent).toBe('Bitte ein Jahr zwischen 1900 und 2026.');
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().getAttribute('aria-describedby')).toBe('birth-year-error');
    expect(TestBed.inject(BirthYear).year()).toBeNull();
    expect(pulse).not.toHaveBeenCalled();
  });

  it('finds Arktur for 1989, announces it once, pulses once and marks the module explored', async () => {
    await render();
    await enter('1989');
    expect(el.querySelector('app-birth-star .name')?.textContent).toBe('Arktur');
    expect(text()).toContain('„Im Jahr deiner Geburt ist ein Lichtstrahl von Arktur aufgebrochen. Heute ist er angekommen.“');
    expect(text()).toContain('37 Lichtjahre entfernt · im Sternbild Bootes');
    expect(text()).toContain('Dein Geburtsstern wandert mit dir. Mit jedem Geburtstag liegt er ein Lichtjahr weiter draussen.');
    expect(text()).not.toContain('Nächstes Jahr');
    expect(el.querySelector('app-star-figure svg')?.getAttribute('aria-label')).toBe('Das Sternbild Bootes. Arktur leuchtet hervorgehoben.');
    expect(live()).toBe('Im Jahr deiner Geburt ist ein Lichtstrahl von Arktur aufgebrochen. Heute ist er angekommen.');
    expect(pulse).toHaveBeenCalledTimes(1);
    expect(explored()).toBe(true);
    expect(control('Bild teilen')).toBeDefined();
  });

  it('shows a stored year at once, silently, and names next year\'s star when it changes', async () => {
    await render({}, { birthYear: 1986 });
    expect(el.querySelector('app-birth-star .name')?.textContent).toBe('Arktur');
    expect(text()).toContain('Nächstes Jahr: Kapella.');
    expect(live()).toBe('');
    expect(pulse).not.toHaveBeenCalled();
    expect(explored()).toBe(true);
    expect(input().value).toBe('1986');
  });

  it('changes the star when the year changes, and forgets it', async () => {
    await render({}, { birthYear: 1989 });
    input().value = '1995';
    input().dispatchEvent(new Event('input'));
    input().dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(el.querySelector('app-birth-star .name')?.textContent).toBe('Pollux');
    expect(live()).toContain('Pollux');
    control('Vergessen').click();
    await fixture.whenStable();
    expect(TestBed.inject(BirthYear).year()).toBeNull();
    expect(text()).toContain('Zum BeispielArktur');
    expect(el.querySelector('li.life')).toBeNull();
  });

  it('lists the 17 stations from the Moon to the microwave background and ends the page', async () => {
    await render();
    expect(names()).toHaveLength(17);
    expect(names()[0]).toBe('Mond');
    expect(names()[16]).toBe('Kosmischer Mikrowellenhintergrund');
    expect(text()).toContain('Je weiter du scrollst, desto älter ist das Licht.');
    expect(el.querySelector('.ladder > .closing')?.textContent).toBe('„Weiter zurück kann niemand sehen.“');
    expect([...el.querySelectorAll('li.unit')].every((li) => li.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(el.querySelector('li[data-id="andromeda"] .credit')?.textContent).toContain('Bild:');
    expect(el.querySelector('li[data-id="andromeda"] img')?.getAttribute('src')).toContain('andromeda');
  });

  it('highlights the birth star and draws the life line for 1989', async () => {
    await render({}, { birthYear: 1989 });
    const rows = ladder();
    expect(rows.slice(rows.indexOf('Arktur'), rows.indexOf('Aldebaran') + 1)).toEqual(['Arktur', 'Dein Leben beginnt · 1989', 'Aldebaran']);
    expect(el.querySelector('li.entry.birth h3')?.textContent).toBe('Arktur');
    expect(el.querySelector('li.entry.birth .tag')?.textContent).toBe('dein Geburtsstern');
  });

  it('inserts Kapella between Arktur and Aldebaran', async () => {
    await render({}, { birthYear: 1983 });
    const rows = ladder();
    expect(rows.slice(rows.indexOf('Arktur'), rows.indexOf('Aldebaran') + 1)).toEqual(['Arktur', 'Kapella', 'Dein Leben beginnt · 1983', 'Aldebaran']);
  });

  it('keeps the reversals closed until asked, with the Earth of 1989 seen from Arktur', async () => {
    await render();
    const reversal = el.querySelector<HTMLElement>('#reversal-arktur') as HTMLElement;
    expect(reversal.hidden).toBe(true);
    const button = el.querySelector<HTMLButtonElement>('li[data-id="arktur"] .reverse') as HTMLButtonElement;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    await fixture.whenStable();
    expect(reversal.hidden).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(reversal.textContent).toBe('„Und andersherum: Wer heute auf Arktur stünde und mit einem riesigen Fernrohr zur Erde schaute, sähe die Erde von 1989.“');
    expect(el.querySelectorAll('.reverse')).toHaveLength(3);
  });

  it('marks the module explored when the Andromeda galaxy comes into view, not by reading the entry', async () => {
    await render();
    expect(explored()).toBe(false);
    FakeObserver.see('li[data-id="andromeda"]');
    expect(explored()).toBe(true);
  });

  it('pulses once per visit when the life line passes the middle of the screen', async () => {
    await render({}, { birthYear: 1989 });
    const watcher = FakeObserver.all.find((o) => o.elements.some((e) => e.matches('li.life')));
    expect(watcher?.options.rootMargin).toBe('-50% 0px -50% 0px');
    FakeObserver.see('li.life');
    expect(pulse).toHaveBeenCalledTimes(1);
    input().value = '1983';
    input().dispatchEvent(new Event('input'));
    input().dispatchEvent(new Event('change'));
    await fixture.whenStable();
    FakeObserver.see('li.life');
    // One for the new star, none for the life line again.
    expect(pulse).toHaveBeenCalledTimes(2);
  });

  it('offers one fact sheet for both parts below "Bild teilen" and returns focus to its opener', async () => {
    await render({}, { birthYear: 1989 });
    const openers = el.querySelectorAll<HTMLElement>('.facts-opener');
    expect(openers).toHaveLength(1);
    const opener = openers[0];
    expect(opener.closest('[data-part="geburtsstern"]')).not.toBeNull();
    expect(control('Bild teilen').compareDocumentPosition(opener) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    opener.click();
    await fixture.whenStable();
    expect(text()).toContain('Parallaxe');
    expect(text()).toContain('Deneb (zwischen ca. 1.500 und 2.600 Lichtjahren)');
    control('Fakten schliessen').click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(opener);
  });

  it('contains no links to other modules', async () => {
    await render({}, { birthYear: 1989 });
    for (const button of el.querySelectorAll<HTMLButtonElement>('.reverse')) {
      button.click();
    }
    await fixture.whenStable();
    expect([...el.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/']);
    expect(text()).not.toContain('Heute Nacht');
  });

  it('opens the birth-star card from "Bild teilen"', async () => {
    await render({}, { birthYear: 1989 });
    control('Bild teilen').click();
    await vi.waitFor(() => expect(el.querySelector('app-share-card-dialog')).not.toBeNull());
    await fixture.whenStable();
    expect(el.querySelector('app-share-card-dialog .card-text, app-share-card-dialog img')).not.toBeNull();
  });

  describe('main-journey variant', () => {
    it('shows four stations with Arktur as the example, no sharing, and signals completion', async () => {
      await render({ variant: 'hauptreise' });
      expect(names()).toEqual(['Sonne', 'Arktur', 'Zentrum der Milchstrasse', 'Andromedagalaxie']);
      expect(el.querySelectorAll('li.unit, li.life, .reverse')).toHaveLength(0);
      control('Überspringen').click();
      await fixture.whenStable();
      expect(text()).toContain('Zum BeispielArktur');
      expect(control('Bild teilen')).toBeUndefined();
      expect(text()).toContain('„Und manches Licht kommt nie bei uns an. Der Staub schluckt es.“');
      expect(control('Wie genau weiss man das?').getAttribute('aria-label')).toBe('Wie genau weiss man das?');
      const done = vi.fn();
      fixture.componentInstance.completed.subscribe(done);
      control('Weiter').click();
      expect(done).toHaveBeenCalledTimes(1);
    });

    it('puts the birth star among the four stations', async () => {
      await render({ variant: 'hauptreise' }, { birthYear: 1983 });
      expect(names()).toEqual(['Sonne', 'Kapella', 'Zentrum der Milchstrasse', 'Andromedagalaxie']);
      expect(el.querySelector('app-birth-star .card .name')?.textContent).toBe('Kapella');
      expect(text()).not.toContain('Nächstes Jahr');
    });
  });
});
