import { Component, Service, signal } from '@angular/core';

/** The settings icon: three sliders with their knobs, drawn in the current text colour. */
@Component({
  selector: 'app-sliders-icon',
  host: { style: 'display: contents' },
  template: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
      <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
      <circle cx="15" cy="6" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="17" cy="18" r="2" />
    </svg>
  `,
})
export class SlidersIcon {}

/**
 * Whether the app-wide settings control is shown. A full-screen view that puts its own controls in the settings'
 * corner (the close-up of Modul A) hides it while it is open.
 */
@Service()
export class SettingsChrome {
  private readonly hiders = signal(0);

  readonly hidden = () => this.hiders() > 0;

  hide(): () => void {
    this.hiders.update((n) => n + 1);
    let done = false;
    return () => {
      if (!done) {
        done = true;
        this.hiders.update((n) => n - 1);
      }
    };
  }
}
