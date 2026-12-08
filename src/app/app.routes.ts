import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, ResolveFn, Router, Routes, UrlMatchResult, UrlSegment } from '@angular/router';
import { COMMON, CommonTexts } from './core/i18n';
import { PageName } from './core/page-title';
import { findModuleBySlug, moduleTitle } from './home/data/modules';

/** The name of a page from the shared texts. */
const common = (key: keyof CommonTexts['pages']): PageName => (lang) => COMMON[lang].pages[key];

const loadPlaceholder = () => import('./placeholder/placeholder-page').then((m) => m.PlaceholderPage);

const moduleFor = (route: ActivatedRouteSnapshot) => findModuleBySlug(route.paramMap.get('slug'));

/** Unknown module slugs lead back to the sky. */
export const knownModule: CanActivateFn = (route) => (moduleFor(route) ? true : inject(Router).createUrlTree(['/']));

/** The page name of a module that has no page of its own yet. */
export const modulePageName: ResolveFn<PageName> = (route) => {
  const module = moduleFor(route);
  return module ? moduleTitle(module.id) : () => '';
};

/**
 * Matches `/reise` and `/reise/<card>` with one route, so that the tutorial's page stays while its cards change. The card
 * part is bound to the page's `card` input; unknown cards are sent to `/reise` there.
 */
export function journeyMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  if (segments[0]?.path !== 'reise' || segments.length > 2) {
    return null;
  }
  return { consumed: segments, posParams: segments[1] ? { card: segments[1] } : {} };
}

/**
 * Matches `/module/augen-im-all` and its parts `/<n>` and `/<n>/vergleich` with one route, so that Modul F's page stays
 * while its pictures change. The parts are bound to the page's inputs; the page sends parts it does not know to the start.
 */
export function eyesMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  if (segments[0]?.path !== 'module' || segments[1]?.path !== 'augen-im-all' || segments.length > 4) {
    return null;
  }
  const [n, compare] = segments.slice(2);
  const posParams: Record<string, UrlSegment> = {};
  if (n) posParams['n'] = n;
  if (compare) posParams['compare'] = compare;
  return { consumed: segments, posParams };
}

function placeholderRoute(path: string, pageName: PageName) {
  return { path, data: { pageName }, loadComponent: loadPlaceholder };
}

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./home/home-page').then((m) => m.HomePage) },
  {
    path: 'module/reise-nach-draussen',
    data: { pageName: moduleTitle('A') },
    loadComponent: () => import('./outward-journey/outward-journey-page').then((m) => m.OutwardJourneyPage),
  },
  {
    path: 'module/lichtgeschwindigkeit',
    data: { pageName: moduleTitle('B') },
    loadComponent: () => import('./light-speed-journey/light-speed-page').then((m) => m.LightSpeedPage),
  },
  {
    path: 'module/galaktisches-jahr',
    data: { pageName: moduleTitle('C') },
    loadComponent: () => import('./galactic-year/galactic-year-page').then((m) => m.GalacticYearPage),
  },
  {
    path: 'module/zeitmaschine',
    data: { pageName: moduleTitle('D') },
    loadComponent: () => import('./time-machine/time-machine-page').then((m) => m.TimeMachinePage),
  },
  {
    path: 'module/das-unsichtbare',
    data: { pageName: moduleTitle('E') },
    loadComponent: () => import('./the-unseen/the-unseen-page').then((m) => m.TheUnseenPage),
  },
  {
    matcher: eyesMatcher,
    data: { pageName: moduleTitle('F') },
    loadComponent: () => import('./eyes-in-space/eyes-in-space-page').then((m) => m.EyesInSpacePage),
  },
  {
    path: 'module/:slug',
    canActivate: [knownModule],
    resolve: { pageName: modulePageName },
    loadComponent: loadPlaceholder,
  },
  {
    matcher: journeyMatcher,
    data: { pageName: common('journey') },
    loadComponent: () => import('./the-journey/the-journey-page').then((m) => m.TheJourneyPage),
  },
  {
    path: 'heute-nacht',
    data: { pageName: common('tonight') },
    loadComponent: () => import('./tonight/tonight-page').then((m) => m.TonightPage),
  },
  placeholderRoute('meine-sterne', common('myStars')),
  {
    path: 'einstellungen',
    data: { pageName: common('settings') },
    loadComponent: () => import('./settings/settings-page').then((m) => m.SettingsPage),
  },
  { path: '**', redirectTo: '' },
];
