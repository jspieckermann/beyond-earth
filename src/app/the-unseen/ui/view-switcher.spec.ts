import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { journeyTestProviders } from '../../outward-journey/testing';
import { VIEWS, ViewId } from '../data/views';
import { ViewSwitcher, layerOpacity, viewsAround } from './view-switcher';

@Component({
  imports: [ViewSwitcher],
  template: `<app-view-switcher [views]="views" [(chosen)]="chosen" [detailed]="detailed()" />`,
})
class Host {
  readonly views = VIEWS.de;
  readonly chosen = signal<ViewId>('sichtbar');
  readonly detailed = signal(true);
}

describe('layerOpacity and viewsAround', () => {
  it('cross-fades the next picture over the previous one', () => {
    expect([0, 1, 2].map((i) => layerOpacity(i, 0))).toEqual([1, 0, 0]);
    expect([0, 1, 2].map((i) => layerOpacity(i, 1))).toEqual([1, 1, 0]);
    expect(layerOpacity(1, 0.25)).toBeCloseTo(0.25);
    expect(layerOpacity(2, 0.25)).toBe(0);
  });

  it('needs the pictures between which the slider lies and their neighbours', () => {
    expect(viewsAround(0, 5)).toEqual([0, 1]);
    expect(viewsAround(2, 5)).toEqual([1, 2, 3]);
    expect(viewsAround(2.4, 5)).toEqual([1, 2, 3, 4]);
    expect(viewsAround(4, 5)).toEqual([3, 4]);
  });
});

describe('ViewSwitcher', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  async function render() {
    TestBed.configureTestingModule({ providers: journeyTestProviders() });
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await fixture.whenStable();
  }

  const images = () => [...el.querySelectorAll<HTMLImageElement>('.picture img')];
  const srcs = () => images().map((i) => i.getAttribute('src'));
  const slider = () => el.querySelector<HTMLInputElement>('input[type="range"]') as HTMLInputElement;
  const key = async (k: string) => {
    slider().dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  const drag = async (value: number) => {
    slider().dispatchEvent(new Event('pointerdown'));
    slider().value = String(value);
    slider().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  afterEach(() => el.remove());

  it('is a labelled slider through the five views that names the chosen one', async () => {
    await render();
    expect(slider().min).toBe('0');
    expect(slider().max).toBe('4');
    expect(slider().getAttribute('aria-valuetext')).toBe('Sichtbar');
    expect(el.querySelector(`label[for="${slider().id}"]`)?.textContent?.trim()).toBe('Ansicht wählen');
    expect([...el.querySelectorAll('.tick')].map((t) => t.textContent?.trim())).toEqual(['Sichtbar', 'Nahes Infrarot', 'Fernes Infrarot', 'Radio', 'Gamma']);
  });

  it('requests only the pictures next to the slider, in three widths', async () => {
    await render();
    expect(srcs()).toEqual(['unseen/img/sichtbar-960.webp', 'unseen/img/nah-ir-960.webp']);
    expect(images()[0].getAttribute('srcset')).toContain('unseen/img/sichtbar-1920.webp 1920w');
    expect(images()[0].alt).toContain('sichtbaren Licht');
    // The neighbour waiting below is hidden from assistive technology.
    expect(images()[1].getAttribute('aria-hidden')).toBe('true');
  });

  it('moves one whole view with the arrow keys and jumps to the ends', async () => {
    await render();
    await key('ArrowRight');
    expect(fixture.componentInstance.chosen()).toBe('nah-ir');
    expect(slider().getAttribute('aria-valuetext')).toBe('Nahes Infrarot');
    expect(el.querySelector('[aria-live="polite"]')?.textContent).toContain('Hinter dem Staub');
    await key('End');
    expect(fixture.componentInstance.chosen()).toBe('gamma');
    await key('ArrowRight');
    expect(fixture.componentInstance.chosen()).toBe('gamma');
    await key('Home');
    expect(fixture.componentInstance.chosen()).toBe('sichtbar');
  });

  it('blends two pictures while dragging and settles on the nearest view', async () => {
    await render();
    images().forEach((i) => i.dispatchEvent(new Event('load')));
    await drag(0.3);
    expect(el.querySelector('app-view-switcher')?.classList).toContain('dragging');
    expect(Number(images()[0].style.opacity)).toBe(1);
    expect(Number(images()[1].style.opacity)).toBeCloseTo(0.3);
    expect(fixture.componentInstance.chosen()).toBe('sichtbar');

    await drag(0.7);
    expect(fixture.componentInstance.chosen()).toBe('nah-ir');
    slider().dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(el.querySelector('app-view-switcher')?.classList).not.toContain('dragging');
    expect(Number(images()[1].style.opacity)).toBe(1);
    expect(srcs()).toContain('unseen/img/fern-ir-960.webp');
  });

  it('shows a picture only once it has loaded', async () => {
    await render();
    expect(images()[0].style.opacity).toBe('0');
    images()[0].dispatchEvent(new Event('load'));
    await fixture.whenStable();
    expect(images()[0].style.opacity).toBe('1');
  });

  it('follows a view chosen from outside', async () => {
    await render();
    fixture.componentInstance.chosen.set('radio');
    await fixture.whenStable();
    expect(Number(slider().value)).toBe(3);
    expect(slider().getAttribute('aria-valuetext')).toBe('Radio');
  });

  it('names the source of the shown view below the picture', async () => {
    await render();
    expect(el.querySelector('.credit')?.textContent).toContain('ESA/Gaia/DPAC');
    await key('ArrowRight');
    await key('ArrowRight');
    expect(el.querySelector('.credit')?.textContent).toContain('IRIS');
    expect(el.querySelector('[aria-live="polite"]')?.textContent).toContain('Jetzt leuchtet der Staub selbst.');
  });

  const terms = () => [...el.querySelectorAll('.detail dt')].map((d) => d.textContent?.trim());

  it('says what each view shows compared with the eye and what only its light reveals, without announcing it', async () => {
    await render();
    expect(terms()).toEqual(['Was du siehst', 'Wo dein Auge an seine Grenze stösst']);
    fixture.componentInstance.chosen.set('radio');
    await fixture.whenStable();
    expect(terms()).toEqual(['Was du siehst', 'Was nur dieses Licht verrät']);
    expect(el.querySelector('.detail')?.textContent).toContain('1974 Sagittarius A* entdeckt');
    expect(el.querySelector('[aria-live="polite"]')?.textContent).not.toContain('1974');
    expect(el.querySelector('.explanation')).toBeNull();
  });

  it('shows the short explanation instead in the main journey', async () => {
    await render();
    fixture.componentInstance.detailed.set(false);
    await fixture.whenStable();
    expect(el.querySelector('.detail')).toBeNull();
    expect(el.querySelector('.explanation')?.textContent).toBe('Dunkle Wolken aus Staub verdecken das Zentrum.');
  });

  it('offers no "Bild teilen"', async () => {
    await render();
    expect(el.querySelector('.share')).toBeNull();
    expect(el.textContent).not.toContain('Bild teilen');
  });
});
