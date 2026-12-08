import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';
import { eyesMatcher, routes } from './app.routes';
import { Language } from './core/language';
import { EyesInSpacePage } from './eyes-in-space/eyes-in-space-page';
import { provideLocalizedTitles } from './core/page-title';
import { GalacticYearPage } from './galactic-year/galactic-year-page';
import { HomePage } from './home/home-page';
import { LightSpeedPage } from './light-speed-journey/light-speed-page';
import { OutwardJourneyPage } from './outward-journey/outward-journey-page';
import { TheJourneyPage } from './the-journey/the-journey-page';
import { TheUnseenPage } from './the-unseen/the-unseen-page';
import { PlaceholderPage } from './placeholder/placeholder-page';
import { SettingsPage } from './settings/settings-page';
import { TimeMachinePage } from './time-machine/time-machine-page';
import { TonightPage } from './tonight/tonight-page';

describe('routes', { timeout: 30_000 }, () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding()), provideLocalizedTitles()] });
    harness = await RouterTestingHarness.create();
  });

  const heading = () => (harness.routeNativeElement as HTMLElement).querySelector('h1')?.textContent?.trim();
  const title = () => TestBed.inject(Title).getTitle();

  it('shows the home screen at the root', async () => {
    expect(await harness.navigateByUrl('/')).toBeInstanceOf(HomePage);
    expect(title()).toBe('Beyond Earth');
  });

  for (const [path, name] of [['/meine-sterne', 'Meine Sterne']]) {
    it(`shows a placeholder for ${path}`, async () => {
      expect(await harness.navigateByUrl(path)).toBeInstanceOf(PlaceholderPage);
      expect(heading()).toBe(name);
      expect(title()).toBe(`${name} · Beyond Earth`);
    });
  }

  it('opens the tutorial at card 1, and sends an unknown card there', async () => {
    expect(await harness.navigateByUrl('/reise')).toBeInstanceOf(TheJourneyPage);
    expect(title()).toBe('Die Reise · Beyond Earth');
    expect(heading()).toBe('Die Reise nach draussen');
    expect(await harness.navigateByUrl('/reise/zeitmaschine')).toBeInstanceOf(TheJourneyPage);
    expect(heading()).toBe('Licht als Zeitmaschine');
  });

  it('opens the settings', async () => {
    expect(await harness.navigateByUrl('/einstellungen')).toBeInstanceOf(SettingsPage);
    expect(title()).toBe('Einstellungen · Beyond Earth');
    expect(heading()).toBe('Einstellungen');
  });

  it('opens Heute Nacht', async () => {
    expect(await harness.navigateByUrl('/heute-nacht')).toBeInstanceOf(TonightPage);
    expect(title()).toBe('Heute Nacht · Beyond Earth');
    expect(heading()).toBe('Heute Nacht');
  });

  it('opens the outward journey for Modul A', async () => {
    expect(await harness.navigateByUrl('/module/reise-nach-draussen')).toBeInstanceOf(OutwardJourneyPage);
    expect(title()).toBe('Die Reise nach draussen · Beyond Earth');
  });

  it('opens the travel planner for Modul B, with its destination from the address', async () => {
    expect(await harness.navigateByUrl('/module/lichtgeschwindigkeit')).toBeInstanceOf(LightSpeedPage);
    expect(title()).toBe('Reisen mit Lichtgeschwindigkeit · Beyond Earth');
    expect(heading()).toBe('Reisen mit Lichtgeschwindigkeit');
    await harness.navigateByUrl('/module/lichtgeschwindigkeit?ziel=sirius&von=alpha-centauri');
    expect((harness.routeNativeElement as HTMLElement).querySelector('.goal-name')?.textContent).toBe('Sirius');
  });

  it('opens Modul C "Das galaktische Jahr"', async () => {
    expect(await harness.navigateByUrl('/module/galaktisches-jahr')).toBeInstanceOf(GalacticYearPage);
    expect(title()).toBe('Das galaktische Jahr · Beyond Earth');
    expect(heading()).toBe('Das galaktische Jahr');
  });

  it('opens Modul D "Licht als Zeitmaschine"', async () => {
    expect(await harness.navigateByUrl('/module/zeitmaschine')).toBeInstanceOf(TimeMachinePage);
    expect(title()).toBe('Licht als Zeitmaschine · Beyond Earth');
    expect(heading()).toBe('Licht als Zeitmaschine');
  });

  it('sends the address of the removed module "Sterne zählen" home', async () => {
    expect(await harness.navigateByUrl('/module/sterne-zaehlen')).toBeInstanceOf(HomePage);
  });

  it('opens Modul E "Das Unsichtbare"', async () => {
    expect(await harness.navigateByUrl('/module/das-unsichtbare')).toBeInstanceOf(TheUnseenPage);
    expect(heading()).toBe('Das Unsichtbare');
    expect(title()).toBe('Das Unsichtbare · Beyond Earth');
  });

  it('opens Modul F "Die Augen im All" with the start', async () => {
    expect(await harness.navigateByUrl('/module/augen-im-all')).toBeInstanceOf(EyesInSpacePage);
    expect(title()).toBe('Die Augen im All · Beyond Earth');
    expect(heading()).toBe('Die Augen im All');
    expect((harness.routeNativeElement as HTMLElement).querySelector('app-eyes-start')).not.toBeNull();
  });

  for (const [url, n, compare] of [
    ['/module/augen-im-all/1', '1', undefined],
    ['/module/augen-im-all/20', '20', undefined],
    ['/module/augen-im-all/9/vergleich', '9', 'vergleich'],
  ] as const) {
    it(`binds the parts of ${url} to the page of Modul F`, async () => {
      const page = await harness.navigateByUrl(url, EyesInSpacePage);
      expect([page.n(), page.compare()]).toEqual([n, compare]);
      expect(TestBed.inject(Router).url).toBe(url);
      expect(title()).toBe('Die Augen im All · Beyond Earth');
    });
  }

  for (const url of ['/module/augen-im-all/21', '/module/augen-im-all/mars', '/module/augen-im-all/3/vergleich', '/module/augen-im-all/0', '/module/augen-im-all/hubble/5']) {
    it(`shows the start for the unknown address ${url}`, async () => {
      await harness.navigateByUrl(url);
      await harness.fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/module/augen-im-all');
      expect((harness.routeNativeElement as HTMLElement).querySelector('app-eyes-start')).not.toBeNull();
    });
  }

  it('leaves addresses outside Modul F to other routes', () => {
    const segments = (path: string) => path.split('/').map((p) => ({ path: p, parameters: {}, parameterMap: null }) as never);
    expect(eyesMatcher(segments('module/das-unsichtbare'))).toBeNull();
    expect(eyesMatcher(segments('module/augen-im-all/a/b/c'))).toBeNull();
    expect(eyesMatcher(segments('module/augen-im-all'))?.posParams).toEqual({});
  });

  it('titles and names pages in English, and follows a switch at once', async () => {
    const language = TestBed.inject(Language);
    language.set('en');
    await harness.navigateByUrl('/');
    expect(title()).toBe('Beyond Earth');
    await harness.navigateByUrl('/einstellungen');
    expect(title()).toBe('Settings · Beyond Earth');
    await harness.navigateByUrl('/module/das-unsichtbare');
    expect(heading()).toBe('The unseen');
    expect(title()).toBe('The unseen · Beyond Earth');
    await harness.navigateByUrl('/module/zeitmaschine');
    expect(title()).toBe('Light as a time machine · Beyond Earth');
    language.set('de');
    TestBed.tick();
    expect(title()).toBe('Licht als Zeitmaschine · Beyond Earth');
    localStorage.clear();
  });

  it('sends unknown modules and unknown paths back home', async () => {
    await harness.navigateByUrl('/module/gibt-es-nicht');
    expect(TestBed.inject(Router).url).toBe('/');
    await harness.navigateByUrl('/irgendwo');
    expect(TestBed.inject(Router).url).toBe('/');
  });
});

describe('appConfig', () => {
  it('provides the router', () => {
    expect(appConfig.providers.length).toBeGreaterThan(0);
  });
});
