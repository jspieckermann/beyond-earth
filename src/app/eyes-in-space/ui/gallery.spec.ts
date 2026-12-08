import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { Language } from '../../core/language';
import { SettingsChrome } from '../../core/settings-chrome';
import { EYES_TEXT } from '../i18n';
import { DOUBLE_TAP_TIME } from './zoom-surface';

describe('EyesGallery', { timeout: 30_000 }, () => {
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
  const name = () => el().querySelector('app-eyes-gallery h2')?.textContent?.trim();
  const text = () => el().textContent?.replace(/\s+/g, ' ') ?? '';
  const control = (label: string) =>
    [...el().querySelectorAll<HTMLElement>('button, a')].find(
      (b) => (b.getAttribute('aria-label') ?? b.textContent ?? '').trim() === label,
    ) as HTMLElement | undefined;
  const chrome = () => el().querySelector('.chrome') as HTMLElement;
  const hidden = () => chrome().classList.contains('hidden') && chrome().inert;
  const transform = () => (el().querySelector('.zoom') as HTMLElement).style.transform;
  const stage = () => el().querySelector('.stage') as HTMLElement;
  const scaleOf = () => Number(/scale\(([\d.]+)\)/.exec(transform())?.[1]);
  const live = () => el().querySelector('[aria-live="polite"]')?.textContent?.trim();

  async function open(path: string) {
    await harness.navigateByUrl(path);
    await settle();
  }

  async function settle() {
    await harness.fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    await harness.fixture.whenStable();
  }

  async function press(key: string, init: KeyboardEventInit = {}) {
    const target = document.activeElement ?? document.body;
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
    await settle();
  }

  async function activate(label: string) {
    const c = control(label);
    expect(c, label).toBeDefined();
    c!.focus();
    c!.click();
    await settle();
  }

  function pointer(type: string, x: number, y: number, id = 1, target: Element = stage()) {
    const event = new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true, button: 0 });
    Object.defineProperty(event, 'pointerId', { value: id });
    target.dispatchEvent(event);
  }

  async function tap(x = 500, y = 300) {
    pointer('pointerdown', x, y);
    pointer('pointerup', x, y);
    await settle();
  }

  async function swipe(dx: number) {
    pointer('pointerdown', 500, 300);
    pointer('pointermove', 500 + dx / 2, 300);
    pointer('pointermove', 500 + dx, 300);
    pointer('pointerup', 500 + dx, 300);
    await settle();
  }

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  describe('pictures and paging', () => {
    it('shows the text of a picture: name, sentence, line, facts link, comparison and credit', async () => {
      await open('/module/augen-im-all/6');
      expect(name()).toBe('Krebsnebel');
      expect(text()).toContain('Die Trümmer eines Sterns, dessen Explosion Menschen im Jahr 1054 sahen, wochenlang sogar am Tag.');
      expect(el().querySelector('.line')?.textContent?.trim()).toBe('Hubble · ca. 6.500 Lichtjahre · 2005');
      expect(control('Wie genau weiss man das?')).toBeDefined();
      expect(control('Mit Webb vergleichen')?.getAttribute('href')).toBe('/module/augen-im-all/6/vergleich');
      expect(el().querySelector('.credit')?.textContent).toContain('Bild: NASA, ESA and Allison Loll/Jeff Hester');
      expect(el().querySelector('.credit')?.textContent).toContain('CC BY 4.0');
      expect(el().querySelector('.count')?.textContent?.trim()).toBe('6 / 20');
    });

    it('describes the picture in its text alternative', async () => {
      await open('/module/augen-im-all/8');
      const alt = el().querySelector('.frame img')?.getAttribute('alt') ?? '';
      expect(alt).toContain('Säulen');
      expect(alt).not.toBe('Säulen der Schöpfung');
    });

    it('pages with the arrows and keeps focus on the used control', async () => {
      await open('/module/augen-im-all/5');
      await activate('Nächstes Bild');
      expect(url()).toBe('/module/augen-im-all/6');
      expect(name()).toBe('Krebsnebel');
      expect(el().querySelector('.count')?.textContent?.trim()).toBe('6 / 20');
      expect(document.activeElement).toBe(control('Nächstes Bild'));
      await activate('Vorheriges Bild');
      expect(url()).toBe('/module/augen-im-all/5');
      expect(document.activeElement).toBe(control('Vorheriges Bild'));
    });

    it('leads back to the start from picture 1', async () => {
      await open('/module/augen-im-all/2');
      await activate('Vorheriges Bild');
      expect(url()).toBe('/module/augen-im-all/1');
      expect(el().querySelector('.count')?.textContent?.trim()).toBe('1 / 20');
      expect(control('Vorheriges Bild')).toBeUndefined();
      await activate('Zum Anfang');
      expect(url()).toBe('/module/augen-im-all');
      await open('/module/augen-im-all/1');
      await press('ArrowLeft');
      expect(url()).toBe('/module/augen-im-all');
    });

    it('has no next picture after picture 20', async () => {
      await open('/module/augen-im-all/19');
      await activate('Nächstes Bild');
      expect(url()).toBe('/module/augen-im-all/20');
      expect(control('Nächstes Bild')).toBeUndefined();
      // The arrow that was used is gone; focus goes to the picture's name.
      expect(document.activeElement).toBe(el().querySelector('app-eyes-gallery h2'));
      await press('ArrowRight');
      expect(url()).toBe('/module/augen-im-all/20');
    });

    it('names the telescope quietly in the line of every picture, with no switch', async () => {
      const telescopes: string[] = [];
      for (let n = 1; n <= 20; n++) {
        await open(`/module/augen-im-all/${n}`);
        telescopes.push(el().querySelector('.line')?.textContent?.trim().split(' · ')[0] ?? '');
      }
      expect(telescopes.filter((t) => t === 'Hubble')).toHaveLength(10);
      expect(telescopes.filter((t) => t === 'Webb')).toHaveLength(10);
      expect(el().querySelector('.switch, input[type="radio"]')).toBeNull();
    });

    it('offers the comparison only on the four pictures with a partner', async () => {
      const withCompare: number[] = [];
      for (let n = 1; n <= 20; n++) {
        await open(`/module/augen-im-all/${n}`);
        if (el().querySelector('.caption a[href$="/vergleich"]')) {
          withCompare.push(n);
        }
      }
      expect(withCompare).toEqual([6, 7, 8, 9]);
    });

    it('shows a credit on every picture, naming CC BY 4.0 for ESA pictures', async () => {
      for (const n of [1, 14]) {
        await open(`/module/augen-im-all/${n}`);
        const credit = el().querySelector('.credit')?.textContent ?? '';
        expect(credit.startsWith('Bild: '), String(n)).toBe(true);
        expect(credit, String(n)).toContain('CC BY 4.0');
      }
    });

    it('never moves on by itself', async () => {
      await open('/module/augen-im-all/2');
      await wait(400);
      expect(url()).toBe('/module/augen-im-all/2');
    });
  });

  describe('announcements', () => {
    it('announces each change of picture exactly once', async () => {
      await open('/module/augen-im-all/5');
      const said: string[] = [];
      const region = el().querySelector('[aria-live="polite"]') as HTMLElement;
      const observer = new MutationObserver(() => {
        const now = region.textContent?.trim() ?? '';
        if (said.at(-1) !== now) {
          said.push(now);
        }
      });
      observer.observe(region, { childList: true, characterData: true, subtree: true });
      await press('ArrowRight');
      await activate('Nächstes Bild');
      observer.disconnect();
      const de = EYES_TEXT.de.pictures;
      expect(said).toEqual([
        `Bild 6 von 20: Krebsnebel, Hubble. ${de['hubble-krebsnebel'].sentence}`,
        `Bild 7 von 20: Krebsnebel, Webb. ${de['webb-krebsnebel'].sentence}`,
      ]);
    });

    it('announces in English', async () => {
      TestBed.inject(Language).set('en');
      await open('/module/augen-im-all/17');
      const quintet = EYES_TEXT.en.pictures['webb-stephans-quintett'];
      expect(live()).toBe(`Picture 17 of 20: ${quintet.name}, Webb. ${quintet.sentence}`);
    });
  });

  describe('zoom and gestures', () => {
    it('zooms with the plus key, hides the controls, stops at four times and returns with Escape', async () => {
      await open('/module/augen-im-all/14');
      await press('+');
      await press('+');
      await press('+');
      expect(transform()).toContain('scale(3.375)');
      expect(hidden()).toBe(true);
      expect(TestBed.inject(SettingsChrome).hidden()).toBe(true);
      await press('+');
      await press('+');
      expect(transform()).toContain('scale(4)');
      await press('Escape');
      expect(transform()).toBe('translate(0px, 0px) scale(1)');
      expect(hidden()).toBe(false);
      expect(TestBed.inject(SettingsChrome).hidden()).toBe(false);
    });

    it('zooms out with the minus key', async () => {
      await open('/module/augen-im-all/14');
      await press('+');
      await press('-');
      expect(transform()).toContain('scale(1)');
      expect(hidden()).toBe(false);
    });

    it('pages with the arrow keys at the whole picture and moves the zoomed picture instead', async () => {
      await open('/module/augen-im-all/3');
      await press('ArrowRight');
      expect(url()).toBe('/module/augen-im-all/4');
      await press('ArrowLeft');
      expect(url()).toBe('/module/augen-im-all/3');
      await press('+');
      await press('ArrowRight');
      expect(url()).toBe('/module/augen-im-all/3');
      expect(transform()).toMatch(/translate\(-\d/);
      await press('ArrowDown');
      expect(transform()).toMatch(/translate\(-[\d.]+px, -\d/);
    });

    it('starts a new picture whole', async () => {
      await open('/module/augen-im-all/14');
      await press('+');
      await open('/module/augen-im-all/15');
      expect(transform()).toBe('translate(0px, 0px) scale(1)');
      expect(hidden()).toBe(false);
    });

    it('zooms with the mouse wheel and with a trackpad pinch', async () => {
      await open('/module/augen-im-all/14');
      stage().dispatchEvent(new WheelEvent('wheel', { deltaY: -200, clientX: 500, clientY: 380, bubbles: true, cancelable: true }));
      await settle();
      const scale = Number(/scale\(([\d.]+)\)/.exec(transform())?.[1]);
      expect(scale).toBeGreaterThan(1.2);
      await press('Escape');
      // A trackpad pinch follows the fingers: a small pinch zooms a little, a larger one more.
      stage().dispatchEvent(new WheelEvent('wheel', { deltaY: -20, ctrlKey: true, clientX: 500, clientY: 380, bubbles: true, cancelable: true }));
      await settle();
      expect(scaleOf()).toBeCloseTo(Math.exp(0.2));
      stage().dispatchEvent(new WheelEvent('wheel', { deltaY: -40, ctrlKey: true, clientX: 500, clientY: 380, bubbles: true, cancelable: true }));
      await settle();
      expect(scaleOf()).toBeCloseTo(Math.exp(0.6));
    });

    it('zooms with two fingers on the text too, where a tap leaves the text alone', async () => {
      await open('/module/augen-im-all/14');
      const caption = el().querySelector('.caption .sentence') as HTMLElement;
      pointer('pointerdown', 400, 300, 1, caption);
      pointer('pointerdown', 600, 300, 2, caption);
      pointer('pointermove', 300, 300, 1, caption);
      pointer('pointermove', 700, 300, 2, caption);
      pointer('pointerup', 300, 300, 1, caption);
      pointer('pointerup', 700, 300, 2, caption);
      await settle();
      expect(transform()).toContain('scale(2)');
      await press('Escape');
      pointer('pointerdown', 400, 300, 1, caption);
      pointer('pointerup', 400, 300, 1, caption);
      await wait(DOUBLE_TAP_TIME + 50);
      await settle();
      expect(hidden()).toBe(false);
    });

    it('zooms with two fingers and moves the zoomed picture with one', async () => {
      await open('/module/augen-im-all/14');
      pointer('pointerdown', 400, 300, 1);
      pointer('pointerdown', 600, 300, 2);
      pointer('pointermove', 300, 300, 1);
      pointer('pointermove', 700, 300, 2);
      pointer('pointerup', 300, 300, 1);
      pointer('pointerup', 700, 300, 2);
      await settle();
      expect(transform()).toContain('scale(2)');
      expect(url()).toBe('/module/augen-im-all/14');
      const before = transform();
      pointer('pointerdown', 500, 300);
      pointer('pointermove', 560, 300);
      pointer('pointerup', 560, 300);
      await settle();
      expect(transform()).not.toBe(before);
      expect(url()).toBe('/module/augen-im-all/14');
    });

    it('zooms to 2.5 times with a double tap and back with another', async () => {
      await open('/module/augen-im-all/14');
      await tap();
      await tap();
      expect(transform()).toContain('scale(2.5)');
      await tap();
      await tap();
      expect(transform()).toContain('scale(1)');
      await wait(DOUBLE_TAP_TIME + 50);
      expect(hidden()).toBe(false);
    });

    it('pages with a swipe at the whole picture', async () => {
      await open('/module/augen-im-all/3');
      await swipe(-120);
      expect(url()).toBe('/module/augen-im-all/4');
      await swipe(120);
      expect(url()).toBe('/module/augen-im-all/3');
      await swipe(-30);
      expect(url()).toBe('/module/augen-im-all/3');
    });
  });

  describe('the text', () => {
    it('leaves the text alone when the picture is tapped', async () => {
      await open('/module/augen-im-all/6');
      await tap();
      await wait(DOUBLE_TAP_TIME + 50);
      await settle();
      expect(hidden()).toBe(false);
      await tap(500, 300);
      await wait(DOUBLE_TAP_TIME + 50);
      await tap(500, 300);
      await wait(DOUBLE_TAP_TIME + 50);
      await settle();
      expect(hidden()).toBe(false);
    });

    it('offers no control to hide it', async () => {
      await open('/module/augen-im-all/6');
      expect(el().querySelector('[role="switch"]')).toBeNull();
      expect(control('Nur das Bild')).toBeUndefined();
    });
  });

  describe('loading', () => {
    const sources = () =>
      [...el().querySelectorAll('app-eyes-gallery img')].flatMap((img) =>
        [img.getAttribute('src') ?? '', ...(img.getAttribute('srcset') ?? '').split(',')].map((s) => s.trim().split(' ')[0]).filter(Boolean),
      );
    const stems = () => [...new Set(sources().map((s) => /\/eyes\/img\/(.+)-\d+\.webp/.exec(s)?.[1]))];

    it('asks only for the current and the next picture, none in the largest size', async () => {
      await open('/module/augen-im-all/6');
      expect(stems()).toEqual(['hubble-krebsnebel', 'webb-krebsnebel']);
      expect(sources().some((s) => s.endsWith('-2560.webp'))).toBe(false);
    });

    it('loads the largest file only after zooming past 1.5 times', async () => {
      await open('/module/augen-im-all/6');
      await press('+');
      expect(sources()).not.toContain('/eyes/img/hubble-krebsnebel-2560.webp');
      await press('+');
      expect(sources()).toContain('/eyes/img/hubble-krebsnebel-2560.webp');
      await press('Escape');
      expect(sources()).toContain('/eyes/img/hubble-krebsnebel-2560.webp');
    });

    it('loads nothing ahead on the last picture', async () => {
      await open('/module/augen-im-all/20');
      expect(stems()).toEqual(['webb-erstes-tiefes-feld']);
    });
  });

  describe('fact sheet and sharing', () => {
    it('tells how the Bubble Nebula picture was made, offers sharing, and returns focus on Escape', async () => {
      await open('/module/augen-im-all/10');
      await activate('Wie genau weiss man das?');
      const sheet = el().querySelector('app-fact-sheet') as HTMLElement;
      expect(sheet.textContent).toContain('45-mal so schwer wie die Sonne');
      expect(sheet.textContent).toContain('Kamera WFC3');
      expect(sheet.textContent).toContain('Jede Farbe steht für einen Filter');
      expect(control('Bild teilen')).toBeDefined();
      expect(document.activeElement?.id).toBe('facts-title');
      await press('ArrowRight');
      expect(url()).toBe('/module/augen-im-all/10');
      await press('Escape');
      expect(el().querySelector('app-fact-sheet')).toBeNull();
      expect(document.activeElement).toBe(control('Wie genau weiss man das?'));
    });

    it('explains the colours first on each telescope’s first picture', async () => {
      for (const [n, colours] of [
        [1, 'das kürzeste Infrarot in Blau, das längste in Rot'],
        [3, 'Viele Bilder von Hubble kommen dem nahe'],
      ] as const) {
        await open(`/module/augen-im-all/${n}`);
        await activate('Wie genau weiss man das?');
        const terms = [...el().querySelectorAll('.picture-facts dt')].map((d) => d.textContent?.trim());
        expect(terms[0], String(n)).toBe('Farben');
        expect(el().querySelector('.picture-facts dd')?.textContent, String(n)).toContain(colours);
        await press('Escape');
      }
    });

    it('opens the telescope picture card with the picture, its name and sentence', async () => {
      await open('/module/augen-im-all/8');
      await activate('Wie genau weiss man das?');
      await activate('Bild teilen');
      const dialog = el().querySelector('app-share-card-dialog') as HTMLElement;
      expect(dialog).not.toBeNull();
      expect(dialog.textContent).toContain('Säulen der Schöpfung');
      expect(dialog.textContent).toContain('Drei Säulen aus Gas und Staub');
    });
  });
});
