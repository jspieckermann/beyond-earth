import { Component, ElementRef, afterNextRender, computed, inject, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { JourneySettings } from '../core/journey-settings';
import { LANGUAGES, Language, localized } from '../core/language';
import { ReturnUrl } from '../core/return-url';
import { NightMode } from '../core/night-mode';
import { LANGUAGE_NAMES, SETTINGS_TEXT } from './i18n';

/** „Einstellungen“: the only place where night mode, the vibration and the language are switched. */
@Component({
  selector: 'app-settings-page',
  imports: [RouterLink],
  template: `
    <main class="page">
      <header class="top">
        <a [routerLink]="backTo()" class="icon" [attr.aria-label]="t().back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
            <path d="M6 6l12 12" />
            <path d="M18 6L6 18" />
          </svg>
        </a>
        <h1 #heading tabindex="-1">{{ t().heading }}</h1>
      </header>

      <section class="setting" aria-labelledby="night-label">
        <div class="text">
          <span id="night-label" class="name">{{ t().night.name }}</span>
          <span id="night-description" class="description">{{ t().night.description }}</span>
        </div>
        <button type="button" role="switch" class="switch" aria-labelledby="night-label" aria-describedby="night-description" [attr.aria-checked]="night.on()" (click)="night.toggle()">
          <span class="knob" aria-hidden="true"></span>
        </button>
      </section>
      @if (night.on()) {
        <p class="hint" role="status">{{ t().night.hint }}</p>
      }

      <section class="setting" aria-labelledby="vibration-label">
        <div class="text">
          <span id="vibration-label" class="name">{{ t().vibration.name }}</span>
          <span id="vibration-description" class="description">{{ t().vibration.description }}</span>
        </div>
        <button type="button" role="switch" class="switch" aria-labelledby="vibration-label" aria-describedby="vibration-description" [attr.aria-checked]="journey.vibration()" (click)="journey.toggle('vibration')">
          <span class="knob" aria-hidden="true"></span>
        </button>
      </section>

      <section class="setting language" aria-labelledby="language-label">
        <div class="text">
          <span id="language-label" class="name">{{ t().language.name }}</span>
          <span id="language-description" class="description">{{ t().language.description }}</span>
        </div>
        <div class="choices" role="radiogroup" aria-labelledby="language-label" aria-describedby="language-description">
          @for (option of languages; track option) {
            <label class="choice" [attr.lang]="option">
              <input type="radio" name="language" [value]="option" [checked]="language.current() === option" (change)="language.set(option)" />
              <span>{{ names[option] }}</span>
            </label>
          }
        </div>
      </section>
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; background: var(--color-night-900); color: var(--color-ink); font-size: 15px; line-height: 1.5; }
    .page { max-width: 34rem; margin: 0 auto; padding: 8px 20px 48px; box-sizing: border-box; }
    .top { display: flex; align-items: center; gap: 8px; min-height: 60px; border-bottom: 1px solid var(--color-line); }
    .icon { flex: none; width: 44px; height: 44px; border-radius: 999px; display: grid; place-items: center; color: var(--color-ink-soft); }
    h1 { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--color-starlight); }
    h1:focus { outline: none; }
    .setting {
      margin-top: 16px; display: grid; grid-template-columns: 1fr auto; gap: 16px; align-items: center;
      padding: 14px 16px; border-radius: var(--radius-box); border: 1px solid var(--color-box-line); background: var(--color-surface);
    }
    .top + .setting { margin-top: 28px; }
    .text { display: flex; flex-direction: column; gap: 4px; }
    .name { font-size: 16px; font-weight: 600; color: var(--color-ink-bright); }
    .description { font-size: 13px; color: var(--color-ink-muted); }
    .switch {
      position: relative; width: 52px; height: 32px; padding: 0; border-radius: 16px; cursor: pointer;
      border: 1px solid var(--color-line-strong); background: var(--color-night-800);
    }
    .switch::before { content: ''; position: absolute; inset: -6px -2px; }
    .switch:focus-visible { outline: 2px solid var(--color-starlight); outline-offset: 2px; }
    .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: var(--color-ink-soft); }
    .switch[aria-checked='true'] { background: var(--color-accent-wash); border-color: var(--color-starlight); }
    .switch[aria-checked='true'] .knob { left: 23px; background: var(--color-starlight); }
    .hint { margin: 12px 0 0; padding: 10px 14px; border-radius: var(--radius-box); border: 1px solid var(--color-line); background: var(--color-surface); font-size: 14px; color: var(--color-ink-soft); }
    .language { grid-template-columns: 1fr; }
    .choices { display: flex; gap: 8px; }
    .choice {
      position: relative; flex: 1; min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px;
      padding: 0 14px; border-radius: 22px; cursor: pointer; font-size: 15px; font-weight: 600;
      border: 1px solid var(--color-line-strong); background: var(--color-night-800); color: var(--color-ink-soft);
    }
    .choice input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
    .choice:has(input:checked) { background: var(--color-accent-wash); border-color: var(--color-starlight); color: var(--color-ink-bright); }
    .choice:has(input:focus-visible) { outline: 2px solid var(--color-starlight); outline-offset: 2px; }
    @media (prefers-reduced-motion: no-preference) { .knob { transition: left 0.15s; } }
  `,
})
export class SettingsPage {
  protected readonly night = inject(NightMode);
  protected readonly journey = inject(JourneySettings);
  protected readonly language = inject(Language);
  protected readonly languages = LANGUAGES;
  protected readonly names = LANGUAGE_NAMES;
  protected readonly t = localized(SETTINGS_TEXT);
  private readonly router = inject(Router);
  private readonly returnUrl = inject(ReturnUrl);
  /** The page the settings were opened from; the home screen when they were opened directly. */
  protected readonly backTo = computed(() => this.router.parseUrl(this.returnUrl.url()));
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');

  constructor() {
    afterNextRender(() => this.heading().nativeElement.focus());
  }
}
