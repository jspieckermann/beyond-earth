import { Language, localized } from '../../core/language';
import { LIGHT_SPEED_TEXT } from '../i18n';
import { Component, computed, input, output, inject } from '@angular/core';
import { formatCount, formatDuration } from '../engine/format';
import { TravelResult } from '../engine/travel';

/**
 * Step "Ankunft": durations on board and on Earth (board first, like the generations below), generations, arrival year, a row of figures,
 * the history anchor and the closing sentence; "here" and "never" show only their sentence.
 */
@Component({
  selector: 'app-arrival',
  template: `
    @let r = result();
    @if (r.kind === 'journey') {
      <dl class="numbers">
        <div>
          <dt>{{ t().arrival.board }}</dt>
          <dd>{{ prefix() }}{{ duration(r.boardYears) }}</dd>
        </div>
        <div>
          <dt>{{ t().arrival.earth }}</dt>
          <dd>{{ prefix() }}{{ duration(r.earthYears) }}</dd>
        </div>
        <div>
          <dt>{{ t().arrival.generationsBoard }}</dt>
          <dd>{{ prefix() }}{{ count(r.generationsBoard) }}</dd>
        </div>
        <div>
          <dt>{{ t().arrival.generationsEarth }}</dt>
          <dd>{{ prefix() }}{{ count(r.generationsEarth) }}</dd>
        </div>
      </dl>
      @if (r.arrivalYear !== null) {
        <p class="year">{{ t().arrival.year(r.arrivalYear) }}</p>
      }
      <div class="figures" role="img" [attr.aria-label]="figuresLabel()">
        @for (f of figureSlots(); track $index) {
          <svg width="14" height="26" viewBox="0 0 14 26" aria-hidden="true"><circle cx="7" cy="5" r="4" /><path d="M2 25V15a5 5 0 0 1 10 0v10z" /></svg>
        }
      </div>
      @if (r.figures.unit > 1) {
        <p class="legend">{{ t().arrival.legend(count(r.figures.unit)) }}</p>
      }
      @if (r.anchor) {
        <p class="anchor">{{ r.anchor }}</p>
      }
      @if (r.lowerBound) {
        <p class="note">{{ t().arrival.lowerBound }}</p>
      }
    } @else if (r.kind === 'never') {
      <p class="never">{{ t().arrival.never }}</p>
    }
    <p class="outcome">{{ t().arrival.quote(r.outcome) }}</p>
    @if (r.kind === 'journey' && r.birthLine) {
      <p class="birth">{{ r.birthLine }}</p>
    }
    @if (shareable() && r.kind === 'journey') {
      <button type="button" class="share" (click)="share.emit()">{{ t().arrival.share }}</button>
    }
  `,
  styleUrl: './arrival.css',
})
export class Arrival {
  readonly result = input.required<TravelResult>();
  /** Offer "Bild teilen" (free exploration). */
  readonly shareable = input(false);
  readonly share = output<void>();
  private readonly lang = inject(Language).current;
  protected readonly t = localized(LIGHT_SPEED_TEXT);

  protected readonly prefix = computed(() => {
    const r = this.result();
    return r.kind === 'journey' && r.lowerBound ? this.t().atLeast : '';
  });

  protected readonly figureSlots = computed(() => {
    const r = this.result();
    return r.kind === 'journey' ? Array.from({ length: r.figures.count }) : [];
  });

  protected readonly figuresLabel = computed(() => {
    const r = this.result();
    if (r.kind !== 'journey') {
      return '';
    }
    const n = r.generationsBoard;
    return this.t().arrival.figures(n, formatCount(n, this.lang()));
  });

  protected duration(years: number): string {
    return formatDuration(years, this.lang());
  }

  protected count(n: number): string {
    return formatCount(n, this.lang());
  }
}
