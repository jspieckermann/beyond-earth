import { IMAGE_LOADER, ImageLoaderConfig, NgOptimizedImage } from '@angular/common';
import { Component, ElementRef, Injector, afterNextRender, computed, effect, inject, input, linkedSignal, signal, untracked, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ExplorationProgress } from '../core/exploration-progress';
import { COMMON } from '../core/i18n';
import { Language, localized } from '../core/language';
import { LayoutMode } from '../core/layout-mode';
import { MODULE_TEXT } from '../home/data/modules';
import { CARDS, JourneyCard, PictureId, cardIndex, cardLink } from './data/cards';
import shots from './data/shots.json';
import { JOURNEY_TEXT } from './i18n';

const SIZES = shots as Readonly<Record<string, { width: number; height: number }>>;

/** Pictures are written once per language and device; the loader only adds folder and extension. */
const pictureLoader = (config: ImageLoaderConfig): string => `the-journey/img/${config.src}.webp`;

/** A horizontal move of at least this many pixels, more sideways than up or down, turns the card. */
const SWIPE_PX = 60;

interface Picture {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

/**
 * "Die Reise": a short tutorial through the modules. Six cards, each at its own address under `/reise`, starting with
 * Modul A: one card per module with a description, screenshots in the current language and „Eintauchen“, and a last card that
 * points to "Heute Nacht". Buttons, dots, swiping and the arrow keys turn the cards; nothing moves on by itself and
 * nothing is stored.
 */
@Component({
  selector: 'app-the-journey-page',
  imports: [RouterLink, NgOptimizedImage],
  providers: [{ provide: IMAGE_LOADER, useValue: pictureLoader }],
  host: { '[attr.data-layout]': 'layout()', '(keydown)': 'onKey($event)' },
  templateUrl: './the-journey-page.html',
  styleUrl: './the-journey-page.css',
})
export class TheJourneyPage {
  /** The address part after `/reise` (bound by the router). */
  readonly card = input<string>();

  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly lang = inject(Language).current;
  private readonly explored = inject(ExplorationProgress).exploredIds;
  protected readonly layout = inject(LayoutMode).layout;
  protected readonly t = localized(JOURNEY_TEXT);
  protected readonly common = localized(COMMON);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  protected readonly index = computed(() => Math.max(cardIndex(this.card()), 0));
  protected readonly current = computed<JourneyCard>(() => CARDS[this.index()]);
  protected readonly number = computed(() => this.index() + 1);
  protected readonly total = CARDS.length;
  protected readonly previous = computed(() => (this.index() > 0 ? cardLink(CARDS[this.index() - 1]) : null));
  protected readonly next = computed(() => (this.index() < CARDS.length - 1 ? cardLink(CARDS[this.index() + 1]) : null));

  /** The title of each card, for the dots and the announcement. */
  protected readonly titles = computed(() => CARDS.map((c) => this.titleOf(c)));
  protected readonly dots = computed(() =>
    CARDS.map((c, i) => ({ link: cardLink(c), label: this.t().card(i + 1, CARDS.length, this.titles()[i]), current: i === this.index() })),
  );

  /** The module of a module card, with its title, line and whether it counts as explored. */
  protected readonly module = computed(() => {
    const id = this.current().module;
    if (!id) {
      return null;
    }
    const text = MODULE_TEXT[this.lang()][id];
    return { id, title: text.title, line: this.t().quote(text.line), description: this.t().descriptions[id], explored: this.explored().has(id) };
  });

  private readonly device = computed(() => (this.layout() === 'phone' ? 'phone' : 'desktop'));
  protected readonly pictures = computed<readonly Picture[]>(() => this.picturesOf(this.current()));
  /**
   * Which of the card's pictures is shown: the first whenever the card changes. Only the card is its source, so a change
   * of language or device keeps the shown picture.
   */
  protected readonly shown = linkedSignal({ source: this.index, computation: () => 0 });
  protected readonly picture = computed(() => this.pictures()[Math.min(this.shown(), this.pictures().length - 1)]);
  protected readonly hasPrevious = computed(() => this.shown() > 0);
  protected readonly hasNext = computed(() => this.shown() < this.pictures().length - 1);
  /** Which way the new picture slides in. */
  protected readonly pictureDirection = signal<'forward' | 'back'>('forward');
  /** The card's other pictures and those of the neighbouring cards, fetched ahead so that they show at once. */
  protected readonly prefetch = computed(() =>
    [
      ...this.pictures().filter((p) => p !== this.picture()),
      ...[this.index() - 1, this.index() + 1].filter((i) => i >= 0 && i < CARDS.length).flatMap((i) => this.picturesOf(CARDS[i])),
    ].map((p) => pictureLoader({ src: p.src } as ImageLoaderConfig)),
  );

  /** Which way the new card slides in. */
  protected readonly direction = signal<'forward' | 'back'>('forward');
  /** „Karte 3 von 7: …“, written once per card change (not on the first load). */
  protected readonly announcement = signal('');

  private lastIndex = -1;
  private readonly fetched = new Set<string>();
  /** Where a touch swipe started, and whether on the picture. */
  private swipeStart: { x: number; y: number; onPicture: boolean } | null = null;

  constructor() {
    effect(() => {
      if (cardIndex(this.card()) < 0) {
        untracked(() => void this.router.navigateByUrl('/reise', { replaceUrl: true }));
      }
    });
    effect(() => {
      const index = this.index();
      untracked(() => this.arrived(index));
    });
    // Fetch the neighbours' pictures ahead, so that turning a card shows them at once.
    effect(() => {
      for (const href of this.prefetch()) {
        if (typeof Image !== 'undefined' && !this.fetched.has(href)) {
          this.fetched.add(href);
          new Image().src = href;
        }
      }
    });
  }

  private arrived(index: number): void {
    const first = this.lastIndex < 0;
    this.direction.set(index < this.lastIndex ? 'back' : 'forward');
    this.lastIndex = index;
    if (first) {
      return;
    }
    this.announcement.set(this.t().card(index + 1, CARDS.length, this.titles()[index]));
    afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector });
  }

  private titleOf(card: JourneyCard): string {
    if (card.kind === 'closing') {
      return this.t().closing.title;
    }
    return MODULE_TEXT[this.lang()][card.module!].title;
  }

  private picturesOf(card: JourneyCard): Picture[] {
    return card.pictures.map((id: PictureId) => {
      const src = `${this.lang()}/${id}-${this.device()}`;
      const size = SIZES[`${src}.webp`] ?? { width: 480, height: 1039 };
      return { src, alt: this.t().alt[id], width: size.width, height: size.height };
    });
  }

  /** Shows the previous (-1) or next (+1) picture of the card; returns false when there is none in that direction. */
  protected step(by: -1 | 1): boolean {
    const target = this.shown() + by;
    if (target < 0 || target >= this.pictures().length) {
      return false;
    }
    this.pictureDirection.set(by < 0 ? 'back' : 'forward');
    this.shown.set(target);
    return true;
  }

  private go(link: string | null): void {
    if (link) {
      void this.router.navigateByUrl(link);
    }
  }

  /** Left and right arrow keys turn the cards, except while typing in a field. */
  protected onKey(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable="true"]') || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.go(this.next());
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.go(this.previous());
    }
  }

  protected swipeFrom(event: PointerEvent): void {
    const onPicture = (event.target as Element | null)?.closest?.('.frame') != null;
    this.swipeStart = event.pointerType === 'mouse' ? null : { x: event.clientX, y: event.clientY, onPicture };
  }

  protected swipeTo(event: PointerEvent): void {
    const start = this.swipeStart;
    this.swipeStart = null;
    if (!start) {
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      // On the picture a swipe steps through the card's pictures first; beyond the last (or first) it turns the card.
      if (start.onPicture && this.step(dx < 0 ? 1 : -1)) {
        return;
      }
      this.go(dx < 0 ? this.next() : this.previous());
    }
  }
}
