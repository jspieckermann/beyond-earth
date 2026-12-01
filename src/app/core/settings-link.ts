import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMMON } from './i18n';
import { localized } from './language';
import { LayoutMode } from './layout-mode';
import { SlidersIcon } from './settings-chrome';

/**
 * The sliders icon that leads to „Einstellungen“ (night mode, vibration). The app shell shows it on every page except the
 * home screen (which has its own, see `home-page.css`) and the settings themselves, at exactly the home screen's
 * position for the current layout, so it never moves between screens.
 */
@Component({
  selector: 'app-settings-link',
  imports: [RouterLink, SlidersIcon],
  host: { '[attr.data-layout]': 'layout.layout()' },
  template: `
    <a routerLink="/einstellungen" [attr.aria-label]="t().settings" class="settings">
      <app-sliders-icon />
    </a>
  `,
  styles: `
    /* Same place as the home screen's gear (home-page.css): phone 14px / 30 of 390 units, tablet 30/30, desktop 40/36. */
    :host { position: absolute; z-index: 6; right: 14px; top: calc(100vw * 30 / 390); }
    :host([data-layout='tablet']) { right: 30px; top: 30px; }
    :host([data-layout='desktop']) { right: 40px; top: 36px; }
    .settings {
      width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center;
      color: var(--color-ink-muted); background: color-mix(in srgb, var(--color-night-950) 35%, transparent);
    }
    .settings:hover { color: var(--color-ink); }
  `,
})
export class SettingsLink {
  protected readonly layout = inject(LayoutMode);
  protected readonly t = localized(COMMON);
}
