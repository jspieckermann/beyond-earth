import { TestBed } from '@angular/core/testing';
import { PreloadingStrategy } from '@angular/router';
import { SwRegistrationOptions } from '@angular/service-worker';
import { appConfig, serviceWorkerOptions } from './app.config';
import { IdlePreloading } from './core/idle-preloading';

describe('appConfig', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: appConfig.providers }));

  it('preloads the module routes once the browser is idle', () => {
    expect(TestBed.inject(PreloadingStrategy)).toBeInstanceOf(IdlePreloading);
  });

  it('registers the service worker when the app is stable, in production builds only', () => {
    expect(serviceWorkerOptions(false)).toEqual({ enabled: true, registrationStrategy: 'registerWhenStable:30000' });
    expect(serviceWorkerOptions(true).enabled).toBe(false);
    // Tests run in development mode: no service worker there.
    expect(TestBed.inject(SwRegistrationOptions)).toEqual(serviceWorkerOptions(true));
  });
});
