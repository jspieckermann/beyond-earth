import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMMON } from '../../core/i18n';
import { localized } from '../../core/language';

/** „Zurück zum Himmel“ at the top left of every part of Modul F; on phones only its arrow shows. */
@Component({
  selector: 'app-eyes-back',
  imports: [RouterLink],
  template: `
    <a routerLink="/" class="back" [attr.aria-label]="common().backToSky">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      <span class="label" aria-hidden="true">{{ common().backToSky }}</span>
    </a>
  `,
  styles: `
    :host { display: block; }
    .back {
      display: inline-flex; align-items: center; gap: 6px; min-width: 44px; min-height: 44px; padding: 0 12px 0 10px;
      border-radius: 22px; color: var(--color-ink); text-decoration: none; font-size: 0.875rem;
      background: rgb(0 0 0 / 0.45);
    }
    .back:hover { background: rgb(0 0 0 / 0.7); }
    @media (max-width: 599px) {
      .back { padding: 0; justify-content: center; }
      .label { display: none; }
    }
  `,
})
export class EyesBackLink {
  protected readonly common = localized(COMMON);
}
