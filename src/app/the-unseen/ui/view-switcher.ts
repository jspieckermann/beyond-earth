import { NgOptimizedImage } from '@angular/common';
import { Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { Language, localized } from '../../core/language';
import { unseenCredits } from '../data/credits';
import { View, ViewId } from '../data/views';
import { UNSEEN_TEXT } from '../i18n';
import { WIDTH_LOADER } from './width-loader';

/** How much larger an incoming picture starts before it settles (1.04 = 4 %). */
const ZOOM = 0.04;

/**
 * How visible the picture of view `index` is at slider position `pos` (0 = first view, may lie between views).
 * The pictures lie on top of each other in view order: every view up to the position is fully opaque (and covered
 * by the later ones), the next one fades in over it. This makes a clean cross-fade in both directions.
 */
export function layerOpacity(index: number, pos: number): number {
  return index <= pos ? 1 : Math.max(0, 1 - (index - pos));
}

/** The views whose pictures are needed around a slider position: the two it lies between and their neighbours. */
export function viewsAround(pos: number, count: number): number[] {
  const from = Math.max(0, Math.floor(pos) - 1);
  const to = Math.min(count - 1, Math.ceil(pos) + 1);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

/**
 * "Ein Band, viele Lichter": the picture of the band in the chosen kind of light and a slider through the views,
 * from the visible light to gamma rays. Dragging blends the pictures of the two neighbouring views into each other;
 * letting go settles on the nearest view with a soft cross-fade, and the arrow keys move one whole view. Below it
 * the view's sentence (announced once when the view changes) and "Bild teilen". In free exploration the sentence is
 * followed by what the view shows compared with the eye and what only this light reveals (not announced, read on
 * demand); in the main journey by the short explanation. Only the pictures around the slider are requested.
 */
@Component({
  selector: 'app-view-switcher',
  imports: [NgOptimizedImage],
  providers: [WIDTH_LOADER],
  host: { '[class.dragging]': 'dragging()' },
  template: `
    <figure class="frame">
      <div class="picture">
        @for (view of views(); track view.id; let i = $index) {
          @if (requested().has(i)) {
            <img
              [ngSrc]="'unseen/img/' + view.id"
              ngSrcset="480w, 960w, 1920w"
              sizes="(min-width: 1100px) 960px, 100vw"
              fill
              loading="eager"
              [style.opacity]="loaded().has(view.id) ? opacity(i) : 0"
              [style.transform]="'scale(' + (1 + zoom * (1 - opacity(i))) + ')'"
              [alt]="view.id === chosen() ? current().alt : ''"
              [attr.aria-hidden]="view.id === chosen() ? null : 'true'"
              (load)="markLoaded(view.id)"
            />
          }
        }
      </div>
      <figcaption class="credit">{{ credit() }}</figcaption>
    </figure>

    <div class="choice" [style.--count]="views().length">
      <label class="sr-only" for="unseen-view">{{ t().views.choose }}</label>
      <input
        id="unseen-view"
        type="range"
        min="0"
        [max]="views().length - 1"
        step="any"
        [value]="position()"
        [attr.aria-valuetext]="current().name"
        (pointerdown)="dragging.set(true)"
        (input)="slide($event)"
        (change)="settle()"
        (pointerup)="settle()"
        (pointercancel)="settle()"
        (keydown)="step($event)"
      />
      <div class="ticks" aria-hidden="true">
        @for (view of views(); track view.id; let i = $index) {
          <span class="tick" [class.on]="view.id === chosen()" (click)="moveTo(i)">{{ view.name }}</span>
        }
      </div>
    </div>

    <div class="words" aria-live="polite">
      <p class="line">{{ current().line }}</p>
      @if (!detailed()) {
        <p class="explanation">{{ current().explanation }}</p>
      }
    </div>

    @if (detailed()) {
      <dl class="detail">
        <div>
          <dt>{{ t().views.seen }}</dt>
          <dd>{{ current().seen }}</dd>
        </div>
        <div>
          <dt>{{ current().id === 'sichtbar' ? t().views.limit : t().views.learned }}</dt>
          <dd>{{ current().learned }}</dd>
        </div>
      </dl>
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 14px; }
    .frame { margin: 0; display: flex; flex-direction: column; gap: 6px; }
    .picture {
      position: relative; width: 100%; aspect-ratio: 3 / 2; overflow: hidden;
      border-radius: var(--radius-box); border: 1px solid var(--color-line); background: var(--color-night-950);
    }
    .picture img { object-fit: cover; transform-origin: 50% 50%; }
    @media (prefers-reduced-motion: no-preference) {
      .picture img { transition: opacity 0.7s ease, transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1); }
      :host(.dragging) .picture img { transition: none; }
    }
    @media (prefers-reduced-motion: reduce) { .picture img { transform: none !important; } }
    .credit { font-size: 13px; color: var(--color-ink-muted); }
    .choice { display: flex; flex-direction: column; gap: 2px; }
    /* The names share the width in equal columns; the slider runs from the middle of the first column to the middle of
       the last, so that each stop lies under its name (8px: half the thumb, by which the stops sit inside the track). */
    .choice input {
      display: block; width: calc(100% - 100% / var(--count) + 16px); min-height: 44px; margin: 0 auto;
      accent-color: var(--color-starlight); cursor: pointer;
    }
    .choice input:focus-visible { outline: 2px solid var(--color-starlight); outline-offset: 3px; border-radius: 4px; }
    .ticks { display: flex; }
    .tick {
      flex: 1 1 0; min-width: 0; padding: 0 2px; text-align: center; overflow-wrap: anywhere;
      font: 500 13px/1.25 var(--font-sans); color: var(--color-ink-muted); cursor: pointer;
    }
    .tick.on { color: var(--color-star-explored); font-weight: 600; }
    .words { display: flex; flex-direction: column; gap: 6px; }
    .line { margin: 0; font-family: var(--font-serif); font-size: 21px; font-style: italic; font-weight: 500; line-height: 1.3; color: var(--color-ink-bright); }
    .explanation { margin: 0; font-size: 15px; line-height: 1.55; color: var(--color-ink-soft); }
    .detail { margin: 0; display: grid; gap: 12px; }
    @media (min-width: 720px) { .detail { grid-template-columns: 1fr 1fr; gap: 24px; } }
    .detail dt { margin: 0 0 4px; font: 600 13px var(--font-sans); letter-spacing: 0.06em; text-transform: uppercase; color: var(--color-ink-muted); }
    .detail dd { margin: 0; font-size: 15px; line-height: 1.55; color: var(--color-ink-soft); }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  `,
})
export class ViewSwitcher {
  readonly views = input.required<readonly View[]>();
  readonly chosen = model.required<ViewId>();
  /** Free exploration: "what you see" and "what only this light reveals" instead of the short explanation. */
  readonly detailed = input(true);

  private readonly lang = inject(Language).current;
  protected readonly t = localized(UNSEEN_TEXT);
  protected readonly zoom = ZOOM;
  protected readonly current = computed(() => this.views().find((v) => v.id === this.chosen()) ?? this.views()[0]);
  protected readonly credit = computed(() => {
    const c = unseenCredits(this.lang())[this.current().id];
    return `${this.t().views.credit}: ${c.source} · ${c.licence}`;
  });

  /** The slider position: the index of a view, or a value between two views while dragging. */
  protected readonly position = signal(0);
  protected readonly dragging = signal(false);
  /** Indices of the pictures requested so far; once requested, a picture stays (and stays cached). */
  protected readonly requested = signal<ReadonlySet<number>>(new Set());
  protected readonly loaded = signal<ReadonlySet<ViewId>>(new Set());

  constructor() {
    // The slider follows a view chosen from outside (and the first one).
    effect(() => {
      const index = this.indexOf(this.chosen());
      untracked(() => {
        if (Math.round(this.position()) !== index) {
          this.position.set(index);
        }
      });
    });
    // Request the pictures around the slider before they are needed.
    effect(() => {
      const around = viewsAround(this.position(), this.views().length);
      untracked(() => {
        const requested = this.requested();
        if (around.some((i) => !requested.has(i))) {
          this.requested.set(new Set([...requested, ...around]));
        }
      });
    });
  }

  protected opacity(index: number): number {
    return layerOpacity(index, this.position());
  }

  protected slide(event: Event): void {
    this.position.set(Number((event.target as HTMLInputElement).value));
    this.chooseNearest();
  }

  /** Letting go: settle on the nearest view, with the cross-fade. */
  protected settle(): void {
    this.dragging.set(false);
    this.moveTo(Math.round(this.position()));
  }

  protected step(event: KeyboardEvent): void {
    const last = this.views().length - 1;
    const here = Math.round(this.position());
    const target: Record<string, number> = {
      ArrowRight: here + 1,
      ArrowUp: here + 1,
      PageUp: here + 1,
      ArrowLeft: here - 1,
      ArrowDown: here - 1,
      PageDown: here - 1,
      Home: 0,
      End: last,
    };
    if (event.key in target) {
      event.preventDefault();
      this.dragging.set(false);
      this.moveTo(Math.min(last, Math.max(0, target[event.key])));
    }
  }

  protected moveTo(index: number): void {
    this.position.set(index);
    this.chooseNearest();
  }

  protected markLoaded(id: ViewId): void {
    this.loaded.update((ids) => new Set([...ids, id]));
  }

  private chooseNearest(): void {
    const view = this.views()[Math.round(this.position())];
    if (view && view.id !== this.chosen()) {
      this.chosen.set(view.id);
    }
  }

  private indexOf(id: ViewId): number {
    return Math.max(0, this.views().findIndex((v) => v.id === id));
  }
}
