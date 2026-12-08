import { NgOptimizedImage } from '@angular/common';
import { Component, DOCUMENT, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { localized } from '../../core/language';
import { LayoutMode } from '../../core/layout-mode';
import { creditLine } from '../data/credits';
import { PairId, Telescope, comparisonStems, creditOf, filesOf, pairPicture, pictureAt } from '../data/pictures';
import { picturePath } from '../data/view';
import { EYES_TEXT } from '../i18n';
import { fitPicture } from '../layout/fit';
import { EyesBackLink } from './back-link';
import { BASE_SRCSET, containedSizes } from './picture-loader';

/** Where the line starts, and how far one arrow key moves it, in percent of the picture's width. */
export const LINE_START = 50;
export const LINE_STEP = 5;

/**
 * „Zwei Augen, ein Ort“: Hubble's and Webb's picture of the same place laid exactly on top of each other, Hubble left and
 * Webb right of a line. The line is a native range input, so it can be dragged and moved with the arrow keys.
 */
@Component({
  selector: 'app-eyes-comparison',
  imports: [NgOptimizedImage, EyesBackLink],
  host: {
    '(document:keydown.escape)': 'close()',
    '(window:resize)': 'measureViewport()',
    '[attr.data-layout]': 'layout.layout()',
  },
  template: `
    <div class="stage">
      <div
        class="frame"
        [style.left.px]="fit().box.x"
        [style.top.px]="fit().box.y"
        [style.width.px]="fit().box.width"
        [style.height.px]="fit().box.height"
        [style.--line]="line() + '%'"
      >
        <img class="hubble" [ngSrc]="stems().hubble" [ngSrcset]="srcset" [sizes]="sizes()" fill priority [alt]="alt().hubble" />
        <img class="webb" [ngSrc]="stems().webb" [ngSrcset]="srcset" [sizes]="sizes()" fill priority [alt]="alt().webb" />
        <div class="line" aria-hidden="true"><span class="handle"></span></div>
        <input
          type="range"
          min="0"
          max="100"
          [step]="step"
          [value]="line()"
          [attr.aria-label]="t().compare.slider"
          [attr.aria-valuetext]="line() + ' %'"
          (input)="moveLine($event)"
        />
      </div>
    </div>

    <h1 class="sr-only" tabindex="-1">{{ t().title }}</h1>

    <div class="top">
      <app-eyes-back class="back" />
      <button type="button" class="close" (click)="close()">{{ t().compare.close }}</button>
    </div>
    <p class="labels">
      <span>{{ t().compare.hubbleLabel }}</span>
      <span>{{ t().compare.webbLabel }}</span>
    </p>
    <div class="bottom">
      <p class="sentence">{{ t().compare.sentences[pair()] }}</p>
      <p class="credits">
        <span>{{ t().telescopes.hubble.short }}: {{ credits().hubble }}</span>
        <span>{{ t().telescopes.webb.short }}: {{ credits().webb }}</span>
      </p>
    </div>
  `,
  styleUrl: './comparison.css',
})
export class EyesComparison {
  /** The picture the comparison was opened from, which „Schliessen“ returns to. */
  readonly n = input.required<number>();

  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  protected readonly layout = inject(LayoutMode);
  protected readonly t = localized(EYES_TEXT);
  protected readonly srcset = BASE_SRCSET;
  protected readonly step = LINE_STEP;

  protected readonly pair = computed<PairId>(() => pictureAt(this.n())?.pair ?? 'saeulen-der-schoepfung');
  protected readonly stems = computed(() => comparisonStems(this.pair()));
  private readonly files = computed(() => filesOf(this.stems().hubble));
  protected readonly sizes = computed(() => containedSizes(this.files()));
  protected readonly viewport = signal({ width: 0, height: 0 });
  protected readonly fit = computed(() => fitPicture(this.viewport(), this.files()));
  protected readonly line = signal(LINE_START);

  /** The text alternatives of the two gallery pictures of the place. */
  protected readonly alt = computed(() => {
    const t = this.t();
    const at = (telescope: Telescope) => t.pictures[pairPicture(this.pair(), telescope).stem].alt;
    return { hubble: at('hubble'), webb: at('webb') };
  });

  protected readonly credits = computed(() => ({
    hubble: creditLine(creditOf(this.stems().hubble)),
    webb: creditLine(creditOf(this.stems().webb)),
  }));

  constructor() {
    this.measureViewport();
  }

  measureViewport(): void {
    const view = this.doc.defaultView;
    this.viewport.set({ width: view?.innerWidth ?? 0, height: view?.innerHeight ?? 0 });
  }

  protected moveLine(event: Event): void {
    this.line.set(Number((event.target as HTMLInputElement).value));
  }

  close(): void {
    void this.router.navigateByUrl(picturePath(this.n()));
  }
}
