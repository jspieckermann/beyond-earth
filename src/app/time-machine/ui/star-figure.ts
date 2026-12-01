import { Component, computed, inject, input } from '@angular/core';
import { Language } from '../../core/language';
import { FigureId, figureName } from '../data/figures';
import { TIME_MACHINE_TEXT } from '../i18n';
import { FIGURE_WIDTH, figureDrawing } from '../engine/figure-drawing';

/** The constellation of the birth star as a line figure, the star itself glowing warmly. */
@Component({
  selector: 'app-star-figure',
  template: `
    <svg [attr.viewBox]="viewBox" role="img" [attr.aria-label]="label()" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="star-glow">
          <stop offset="0" stop-color="var(--color-starlight)" stop-opacity="0.55" />
          <stop offset="1" stop-color="var(--color-starlight)" stop-opacity="0" />
        </radialGradient>
      </defs>
      <g class="lines">
        @for (l of drawing().lines; track $index) {
          <line [attr.x1]="l.x1" [attr.y1]="l.y1" [attr.x2]="l.x2" [attr.y2]="l.y2" />
        }
      </g>
      @for (s of drawing().stars; track s.id) {
        @if (!s.highlight) {
          <circle class="star" [attr.cx]="s.x" [attr.cy]="s.y" [attr.r]="s.r" />
        }
      }
      @if (drawing().glow; as g) {
        <circle class="glow" [attr.cx]="g.x" [attr.cy]="g.y" r="0.12" fill="url(#star-glow)" />
        <circle class="birth" [attr.cx]="g.x" [attr.cy]="g.y" r="0.028" />
      }
    </svg>
  `,
  styles: `
    :host { display: block; }
    svg { display: block; width: 100%; height: 100%; }
    .lines line { stroke: var(--color-ink-soft); stroke-opacity: 0.45; stroke-width: 0.006; }
    .star { fill: var(--color-ink-soft); }
    /* The glow stays still: nothing on the page moves by itself. */
    .birth { fill: var(--color-star-explored); }
  `,
})
export class StarFigure {
  readonly figure = input.required<FigureId>();
  /** The star to highlight, by id. */
  readonly star = input.required<string>();
  readonly starName = input.required<string>();

  protected readonly viewBox = `0 0 ${FIGURE_WIDTH} 1`;
  protected readonly drawing = computed(() => figureDrawing(this.figure(), this.star()));
  private readonly lang = inject(Language).current;
  protected readonly label = computed(() => {
    const lang = this.lang();
    return TIME_MACHINE_TEXT[lang].figure(figureName(this.figure(), this.drawing().name, lang), this.starName());
  });
}
