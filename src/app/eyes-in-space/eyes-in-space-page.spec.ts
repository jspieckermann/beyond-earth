import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { ExplorationProgress } from '../core/exploration-progress';
import { Language } from '../core/language';
import { provideLocalizedTitles } from '../core/page-title';
import { EyesInSpacePage } from './eyes-in-space-page';

describe('EyesInSpacePage', { timeout: 30_000 }, () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding()), provideLocalizedTitles()] });
    harness = await RouterTestingHarness.create();
    document.body.appendChild(harness.fixture.nativeElement);
  });

  afterEach(() => {
    (harness.fixture.nativeElement as HTMLElement).remove();
    localStorage.clear();
  });

  const el = () => harness.routeNativeElement as HTMLElement;
  const url = () => TestBed.inject(Router).url;
  const explored = () => TestBed.inject(ExplorationProgress).isExplored('F');

  async function open(path: string) {
    await harness.navigateByUrl(path);
    await harness.fixture.whenStable();
  }

  it('opens with the start, the title, focus on the main heading and a way back to the sky', async () => {
    await open('/module/augen-im-all');
    expect(TestBed.inject(Title).getTitle()).toBe('Die Augen im All · Beyond Earth');
    expect(el().querySelector('app-eyes-start')).not.toBeNull();
    const h1 = el().querySelector('h1');
    expect(h1?.textContent?.trim()).toBe('Die Augen im All');
    expect(document.activeElement).toBe(h1);
    const back = el().querySelector('a[aria-label="Zurück zum Himmel"]');
    expect(back?.getAttribute('href')).toBe('/');
  });

  it('has a way back to the sky and a main heading on every part', async () => {
    for (const path of ['/module/augen-im-all/1', '/module/augen-im-all/11', '/module/augen-im-all/8/vergleich']) {
      await open(path);
      expect(el().querySelector('a[aria-label="Zurück zum Himmel"]'), path).not.toBeNull();
      expect(el().querySelector('h1')?.textContent?.trim(), path).toBe('Die Augen im All');
    }
  });

  it('focuses the main heading when entering by a link to a picture', async () => {
    await open('/module/augen-im-all/17');
    expect(document.activeElement).toBe(el().querySelector('h1'));
    expect(el().querySelector('app-eyes-gallery h2')?.textContent?.trim()).toBe('Stephans Quintett');
  });

  it('moves focus to the picture name when entering the gallery from the start', async () => {
    await open('/module/augen-im-all');
    await open('/module/augen-im-all/1');
    expect(document.activeElement).toBe(el().querySelector('app-eyes-gallery h2'));
    expect(document.activeElement?.textContent?.trim()).toBe('Jupiter');
  });

  it('moves focus to the main heading when going back from picture 1 to the start', async () => {
    await open('/module/augen-im-all/1');
    await open('/module/augen-im-all');
    expect(document.activeElement).toBe(el().querySelector('app-eyes-start h1'));
  });

  it('moves focus to the slider in a comparison and back to its link when it closes', async () => {
    await open('/module/augen-im-all/9');
    await open('/module/augen-im-all/9/vergleich');
    expect(document.activeElement).toBe(el().querySelector('input[type="range"]'));
    await open('/module/augen-im-all/9');
    expect(document.activeElement?.textContent?.trim()).toBe('Mit Hubble vergleichen');
  });

  it('always starts with the start, also after the gallery', async () => {
    await open('/module/augen-im-all/4');
    await open('/');
    await open('/module/augen-im-all');
    expect(el().querySelector('app-eyes-start')).not.toBeNull();
  });

  it('marks the module explored from picture 3 on, also from a link', async () => {
    for (const path of ['/module/augen-im-all', '/module/augen-im-all/1', '/module/augen-im-all/2']) {
      await open(path);
    }
    expect(explored()).toBe(false);
    await open('/module/augen-im-all/3');
    expect(explored()).toBe(true);
  });

  it('marks it explored for a direct link to picture 10', async () => {
    await open('/module/augen-im-all/10');
    expect(explored()).toBe(true);
  });

  it('replaces an unknown address, also an old one with a telescope, with the start', async () => {
    for (const path of ['/module/augen-im-all/21', '/module/augen-im-all/hubble/5']) {
      await open(path);
      expect(url(), path).toBe('/module/augen-im-all');
      expect(el().querySelector('app-eyes-start'), path).not.toBeNull();
    }
  });

  it('speaks English', async () => {
    TestBed.inject(Language).set('en');
    await open('/module/augen-im-all');
    expect(el().querySelector('h1')?.textContent?.trim()).toBe('Eyes in space');
    expect(TestBed.inject(Title).getTitle()).toBe('Eyes in space · Beyond Earth');
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(EyesInSpacePage);
  });
});
