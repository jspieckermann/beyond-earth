import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withPreloading } from '@angular/router';
import { SwRegistrationOptions, provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { IdlePreloading } from './core/idle-preloading';
import { provideLocalizedTitles } from './core/page-title';

/**
 * The service worker runs in production builds only, so the development server shows every change at once. It
 * registers once the app is stable (at the latest after 30 s), so it never competes with the first page. A new version
 * is used from the next start: the app never asks for or forces a reload.
 */
export function serviceWorkerOptions(devMode = isDevMode()): SwRegistrationOptions {
  return { enabled: !devMode, registrationStrategy: 'registerWhenStable:30000' };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      withPreloading(IdlePreloading),
    ),
    provideLocalizedTitles(),
    provideServiceWorker('ngsw-worker.js', serviceWorkerOptions()),
  ],
};
