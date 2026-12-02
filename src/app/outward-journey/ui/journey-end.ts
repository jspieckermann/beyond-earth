import { Component, computed, inject, output } from '@angular/core';
import { Language, localized } from '../../core/language';
import { JOURNEY_TEXT } from '../i18n';
import { ZoomState } from '../engine/zoom-state';
import { JourneyUi } from '../journey-ui';

/** Back at the Earth after the universe: three ways on. */
@Component({
  selector: 'app-journey-end',
  template: `
    @if (shown()) {
      <nav [attr.aria-label]="t().end.label">
        <button type="button" class="primary" (click)="zoom.restart()">{{ t().end.again }}</button>
        <button type="button" (click)="jump.emit()">{{ t().end.jump }}</button>
        <button type="button" (click)="share()">{{ t().end.share }}</button>
      </nav>
    }
  `,
  styles: `
    :host { position: absolute; left: 22px; right: 160px; top: 116px; display: block; pointer-events: none; }
    :host-context([data-layout='desktop']), :host-context([data-layout='tablet']) { left: 56px; right: auto; top: 140px; }
    nav { display: flex; flex-wrap: wrap; gap: 8px; pointer-events: auto; animation: appear 0.8s ease 1s both; }
    button { min-height: 44px; padding: 0 16px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--color-ink) 30%, transparent); background: color-mix(in srgb, var(--color-night-950) 50%, transparent); color: var(--color-ink); font: 500 14px var(--font-sans); cursor: pointer; }
    button.primary { border-color: color-mix(in srgb, var(--color-starlight) 70%, transparent); color: var(--color-starlight); }
    @keyframes appear { from { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { nav { animation: none; } }
  `,
})
export class JourneyEnd {
  protected readonly zoom = inject(ZoomState);
  private readonly ui = inject(JourneyUi);
  private readonly lang = inject(Language).current;
  protected readonly t = localized(JOURNEY_TEXT);

  readonly jump = output<void>();

  protected readonly shown = computed(() => this.zoom.home() && this.zoom.restingStage() === 0);

  protected share(): void {
    this.ui.share.set({ kinds: ['kronkorken', 'muenze'] });
  }
}
