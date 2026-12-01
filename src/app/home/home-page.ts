import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CLOCK } from '../core/clock';
import { dateFormat } from '../core/format';
import { COMMON } from '../core/i18n';
import { Language, localized } from '../core/language';
import { LayoutMode } from '../core/layout-mode';
import { ModuleId } from '../core/models';
import { SavedMoments } from '../core/saved-moments';
import { SlidersIcon } from '../core/settings-chrome';
import { TonightService } from '../core/tonight';
import { HomeActions } from './home-actions';
import { HOME_TEXT } from './i18n';
import { ModuleConstellation } from './module-constellation';
import { SkyBackdrop } from './sky-backdrop';
import { TonightCard } from './tonight-card';

const DATE_OPTIONS: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };

/**
 * The night-sky start page for returning users.
 * One template for all layouts (same reading and Tab order); CSS arranges it per layout:
 * phone (one column), tablet (sky across the full width, card and actions side by side)
 * and desktop (quiet left column, sky filling the rest).
 */
@Component({
  selector: 'app-home-page',
  imports: [RouterLink, SkyBackdrop, ModuleConstellation, TonightCard, HomeActions, SlidersIcon],
  host: {
    '[attr.data-layout]': 'layout()',
    '(click)': 'clearOnEmptySky($event)',
  },
  template: `
    <app-sky-backdrop [band]="layout() === 'phone'" />
    <main class="home">
      <div class="veil" aria-hidden="true"></div>
      <div class="intro">
        <h1 class="brand">{{ common().appName }}</h1>
        <p class="date">{{ today() }}</p>
        <p class="greeting">{{ t().greeting }}</p>
        <p class="hint">{{ t().hint }}</p>
      </div>
      <a routerLink="/einstellungen" [attr.aria-label]="common().settings" class="settings">
        <app-sliders-icon />
      </a>
      <div class="sky-region">
        <app-module-constellation [layout]="layout()" [(selected)]="selected" />
      </div>
      <app-tonight-card class="card" [info]="tonight.info()" />
      <app-home-actions class="actions" [stacked]="layout() === 'tablet'" [momentsCount]="moments.count()" />
    </main>
  `,
  styleUrl: './home-page.css',
})
export class HomePage {
  private readonly clock = inject(CLOCK);
  protected readonly layout = inject(LayoutMode).layout;
  protected readonly tonight = inject(TonightService);
  protected readonly moments = inject(SavedMoments);

  protected readonly selected = signal<ModuleId | null>(null);
  private readonly lang = inject(Language).current;
  protected readonly t = localized(HOME_TEXT);
  protected readonly common = localized(COMMON);
  protected readonly today = computed(() => dateFormat(this.lang(), DATE_OPTIONS).format(this.clock()));

  constructor() {
    // Tonight's calculation loads only after the home screen is on screen.
    afterNextRender(() => void this.tonight.refresh());
  }

  /** A click on the sky (anything that is not a control or the preview) closes the preview. */
  protected clearOnEmptySky(event: MouseEvent): void {
    const target = event.target;
    if (target instanceof Element && target.closest('a, button, app-module-preview')) {
      return;
    }
    this.selected.set(null);
  }
}
