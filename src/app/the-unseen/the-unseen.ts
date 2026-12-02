import { Component, ElementRef, afterNextRender, computed, effect, inject, input, output, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ExplorationProgress } from '../core/exploration-progress';
import { FactSheet } from '../core/fact-sheet';
import { COMMON } from '../core/i18n';
import { Language, localized } from '../core/language';
import { LayoutMode, MATCH_MEDIA } from '../core/layout-mode';
import { MODULE_TEXT } from '../home/data/modules';
import { REDUCED_MOTION_QUERY } from '../outward-journey/engine/zoom-state';
import { MAIN_JOURNEY_VIEWS, VIEWS, ViewId } from './data/views';
import { UNSEEN_TEXT } from './i18n';
import { ViewSwitcher } from './ui/view-switcher';
import { WIDTH_LOADER } from './ui/width-loader';

export type UnseenVariant = 'freies-erkunden' | 'hauptreise';
/** Where an entry from another module lands: Modul A's branch at the views. */
export type UnseenPart = 'lichter';

export const isUnseenPart = (value: unknown): value is UnseenPart => value === 'lichter';

/**
 * Modul E "Das Unsichtbare" on one page: the entry and the band in five kinds of light. Reached from the home screen
 * and from the branch of Modul A; links
 * to no other module. Embeddable like Modul C and D: the module page uses `freies-erkunden`; the guided journey
 * can embed `hauptreise` and listen to `completed`.
 */
@Component({
  selector: 'app-the-unseen',
  imports: [RouterLink, ViewSwitcher, FactSheet],
  providers: [WIDTH_LOADER],
  host: { '[attr.data-layout]': 'layout()' },
  templateUrl: './the-unseen.html',
  styleUrl: './the-unseen.css',
})
export class TheUnseen {
  readonly variant = input<UnseenVariant>('freies-erkunden');
  /** The part to land on when coming from another module. */
  readonly startPart = input<UnseenPart | null>(null);
  /** Main-journey variant: "Weiter" at the end of the page. */
  readonly completed = output<void>();

  private readonly progress = inject(ExplorationProgress);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly matchMedia = inject(MATCH_MEDIA);
  protected readonly layout = inject(LayoutMode).layout;
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');

  private readonly lang = inject(Language).current;
  protected readonly t = localized(UNSEEN_TEXT);
  protected readonly common = localized(COMMON);
  protected readonly title = computed(() => MODULE_TEXT[this.lang()].E.title);
  protected readonly explore = computed(() => this.variant() === 'freies-erkunden');

  protected readonly views = computed(() => {
    const all = VIEWS[this.lang()];
    return this.explore() ? all : all.filter((v) => MAIN_JOURNEY_VIEWS.includes(v.id));
  });
  protected readonly chosen = signal<ViewId>('sichtbar');

  protected readonly factsOpen = signal(false);

  constructor() {
    afterNextRender(() => this.arrive());
    // Choosing a kind of light other than the visible one marks the module explored.
    effect(() => {
      if (this.chosen() !== 'sichtbar') {
        untracked(() => this.progress.markExplored('E'));
      }
    });
  }

  /** Focus on the main heading, or, when coming from another module, on the part it leads to. */
  private arrive(): void {
    const part = this.startPart();
    const target = part ? this.host.nativeElement.querySelector<HTMLElement>(`[data-part="${part}"] h2`) : null;
    if (!target) {
      this.heading().nativeElement.focus();
      return;
    }
    const reduce = this.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;
    target.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
  }

  protected closeFacts(): void {
    this.factsOpen.set(false);
    this.host.nativeElement.querySelector<HTMLElement>('.facts-opener')?.focus();
  }

  protected finish(): void {
    this.completed.emit();
  }
}
