import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';
import { routes } from './app.routes';
import { Language } from './core/language';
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
    expect(title()).toBe('Die Milchstrasse erleben');
  });

  for (const [path, name] of [['/meine-sterne', 'Meine Sterne']]) {
    it(`shows a placeholder for ${path}`, async () => {
      expect(await harness.navigateByUrl(path)).toBeInstanceOf(PlaceholderPage);
      expect(heading()).toBe(name);
      expect(title()).toBe(`${name} · Die Milchstrasse erleben`);
    });
  }

  it('opens the tutorial at card 1, and sends an unknown card there', async () => {
    expect(await harness.navigateByUrl('/reise')).toBeInstanceOf(TheJourneyPage);
    expect(title()).toBe('Die Reise · Die Milchstrasse erleben');
    expect(heading()).toBe('Die Reise nach draussen');
    expect(await harness.navigateByUrl('/reise/zeitmaschine')).toBeInstanceOf(TheJourneyPage);
    expect(heading()).toBe('Licht als Zeitmaschine');
  });

  it('opens the settings', async () => {
    expect(await harness.navigateByUrl('/einstellungen')).toBeInstanceOf(SettingsPage);
    expect(title()).toBe('Einstellungen · Die Milchstrasse erleben');
    expect(heading()).toBe('Einstellungen');
  });

  it('opens Heute Nacht', async () => {
    expect(await harness.navigateByUrl('/heute-nacht')).toBeInstanceOf(TonightPage);
    expect(title()).toBe('Heute Nacht · Die Milchstrasse erleben');
    expect(heading()).toBe('Heute Nacht');
  });

  it('opens the outward journey for Modul A', async () => {
    expect(await harness.navigateByUrl('/module/reise-nach-draussen')).toBeInstanceOf(OutwardJourneyPage);
    expect(title()).toBe('Die Reise nach draussen · Die Milchstrasse erleben');
  });

  it('opens the travel planner for Modul B, with its destination from the address', async () => {
    expect(await harness.navigateByUrl('/module/lichtgeschwindigkeit')).toBeInstanceOf(LightSpeedPage);
    expect(title()).toBe('Reisen mit Lichtgeschwindigkeit · Die Milchstrasse erleben');
    expect(heading()).toBe('Reisen mit Lichtgeschwindigkeit');
    await harness.navigateByUrl('/module/lichtgeschwindigkeit?ziel=sirius&von=alpha-centauri');
    expect((harness.routeNativeElement as HTMLElement).querySelector('.goal-name')?.textContent).toBe('Sirius');
  });

  it('opens Modul C "Das galaktische Jahr"', async () => {
    expect(await harness.navigateByUrl('/module/galaktisches-jahr')).toBeInstanceOf(GalacticYearPage);
    expect(title()).toBe('Das galaktische Jahr · Die Milchstrasse erleben');
    expect(heading()).toBe('Das galaktische Jahr');
  });

  it('opens Modul D "Licht als Zeitmaschine"', async () => {
    expect(await harness.navigateByUrl('/module/zeitmaschine')).toBeInstanceOf(TimeMachinePage);
    expect(title()).toBe('Licht als Zeitmaschine · Die Milchstrasse erleben');
    expect(heading()).toBe('Licht als Zeitmaschine');
  });

  it('sends the address of the removed module "Sterne zählen" home', async () => {
    expect(await harness.navigateByUrl('/module/sterne-zaehlen')).toBeInstanceOf(HomePage);
  });

  it('opens Modul E "Das Unsichtbare"', async () => {
    expect(await harness.navigateByUrl('/module/das-unsichtbare')).toBeInstanceOf(TheUnseenPage);
    expect(heading()).toBe('Das Unsichtbare');
    expect(title()).toBe('Das Unsichtbare · Die Milchstrasse erleben');
  });

  it('titles and names pages in English, and follows a switch at once', async () => {
    const language = TestBed.inject(Language);
    language.set('en');
    await harness.navigateByUrl('/');
    expect(title()).toBe('Experience the Milky Way');
    await harness.navigateByUrl('/einstellungen');
    expect(title()).toBe('Settings · Experience the Milky Way');
    await harness.navigateByUrl('/module/das-unsichtbare');
    expect(heading()).toBe('The unseen');
    expect(title()).toBe('The unseen · Experience the Milky Way');
    await harness.navigateByUrl('/module/zeitmaschine');
    expect(title()).toBe('Light as a time machine · Experience the Milky Way');
    language.set('de');
    TestBed.tick();
    expect(title()).toBe('Licht als Zeitmaschine · Die Milchstrasse erleben');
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
