import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, ResolveFn, Router, Routes } from '@angular/router';
import { findModuleBySlug } from './home/data/modules';

export const APP_TITLE = 'Die Milchstrasse erleben';

const pageTitle = (name: string) => `${name} · ${APP_TITLE}`;

const loadPlaceholder = () => import('./placeholder/placeholder-page').then((m) => m.PlaceholderPage);

const moduleFor = (route: ActivatedRouteSnapshot) => findModuleBySlug(route.paramMap.get('slug'));

/** Unknown module slugs lead back to the sky. */
export const knownModule: CanActivateFn = (route) => (moduleFor(route) ? true : inject(Router).createUrlTree(['/']));

export const moduleHeading: ResolveFn<string> = (route) => moduleFor(route)?.title ?? '';

export const moduleTitle: ResolveFn<string> = (route) => pageTitle(moduleFor(route)?.title ?? '');

function placeholderRoute(path: string, heading: string) {
  return { path, title: pageTitle(heading), data: { heading }, loadComponent: loadPlaceholder };
}

export const routes: Routes = [
  { path: '', pathMatch: 'full', title: APP_TITLE, loadComponent: () => import('./home/home-page').then((m) => m.HomePage) },
  {
    path: 'module/reise-nach-draussen',
    title: pageTitle('Die Reise nach draussen'),
    loadComponent: () => import('./outward-journey/outward-journey-page').then((m) => m.OutwardJourneyPage),
  },
  {
    path: 'module/lichtgeschwindigkeit',
    title: pageTitle('Reisen mit Lichtgeschwindigkeit'),
    loadComponent: () => import('./light-speed-journey/light-speed-page').then((m) => m.LightSpeedPage),
  },
  {
    path: 'module/galaktisches-jahr',
    title: pageTitle('Das galaktische Jahr'),
    loadComponent: () => import('./galactic-year/galactic-year-page').then((m) => m.GalacticYearPage),
  },
  {
    path: 'module/zeitmaschine',
    title: pageTitle('Licht als Zeitmaschine'),
    loadComponent: () => import('./time-machine/time-machine-page').then((m) => m.TimeMachinePage),
  },
  {
    path: 'module/:slug',
    canActivate: [knownModule],
    resolve: { heading: moduleHeading },
    title: moduleTitle,
    loadComponent: loadPlaceholder,
  },
  placeholderRoute('reise', 'Die Reise'),
  {
    path: 'heute-nacht',
    title: pageTitle('Heute Nacht'),
    loadComponent: () => import('./tonight/tonight-page').then((m) => m.TonightPage),
  },
  placeholderRoute('meine-sterne', 'Meine Sterne'),
  {
    path: 'einstellungen',
    title: pageTitle('Einstellungen'),
    loadComponent: () => import('./settings/settings-page').then((m) => m.SettingsPage),
  },
  { path: '**', redirectTo: '' },
];
