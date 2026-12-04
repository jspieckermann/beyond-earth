import { EnvironmentProviders, Provider } from '@angular/core';
import { provideRouter } from '@angular/router';
import { CLOCK } from '../core/clock';
import { MATCH_MEDIA } from '../core/layout-mode';
import { FRAME_SCHEDULER, FrameScheduler, REDUCED_MOTION_QUERY } from './engine/zoom-state';

/** Frames driven by Vitest's fake timers (or real timers, at ~60 fps). */
export const fakeFrames: FrameScheduler = {
  request: (cb) => setTimeout(() => cb(Date.now()), 16) as unknown as number,
  cancel: (h) => clearTimeout(h),
  now: () => Date.now(),
};

/** A layout that a test can switch, as when a window is resized across the tablet breakpoint. */
export class TestLayout {
  private readonly listeners = new Set<() => void>();

  constructor(private current: 'phone' | 'desktop' = 'phone') {}

  get layout(): 'phone' | 'desktop' {
    return this.current;
  }

  set(layout: 'phone' | 'desktop'): void {
    this.current = layout;
    this.listeners.forEach((listener) => listener());
  }

  listen(listener: () => void): void {
    this.listeners.add(listener);
  }
}

export interface JourneyTestOptions {
  readonly reducedMotion?: boolean;
  readonly layout?: 'phone' | 'desktop' | TestLayout;
  readonly now?: Date;
}

/** Providers that make the journey deterministic in unit tests. */
export function journeyTestProviders(options: JourneyTestOptions = {}): (Provider | EnvironmentProviders)[] {
  const now = options.now ?? new Date(Date.UTC(2026, 10, 20, 12));
  const layout = () => (options.layout instanceof TestLayout ? options.layout.layout : options.layout);
  return [
    provideRouter([]),
    { provide: CLOCK, useValue: () => now },
    { provide: FRAME_SCHEDULER, useValue: fakeFrames },
    {
      provide: MATCH_MEDIA,
      useValue: (query: string) => ({
        get matches() {
          return query === REDUCED_MOTION_QUERY ? !!options.reducedMotion : layout() === 'desktop' && query.includes('1100');
        },
        addEventListener: (_type: string, listener: () => void) => {
          if (options.layout instanceof TestLayout && query !== REDUCED_MOTION_QUERY) {
            options.layout.listen(listener);
          }
        },
        removeEventListener: () => undefined,
      }),
    },
  ];
}
