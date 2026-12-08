import { Component, ElementRef, Injector, afterNextRender, computed, effect, inject, input, untracked, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ExplorationProgress } from '../core/exploration-progress';
import { EYES_BASE, View, parseView } from './data/view';
import { EyesComparison } from './ui/comparison';
import { EyesGallery } from './ui/gallery';
import { EYES_LOADER } from './ui/picture-loader';
import { EyesStart } from './ui/start';

/** From picture 3 of the gallery on, the module counts as explored. */
export const EXPLORED_FROM = 3;

/**
 * The module page of Modul F: "Die Augen im All". The parts of the address after `/module/augen-im-all` arrive as inputs
 * (see `eyesMatcher`) and become the view; an address the module does not know leads to the start.
 */
@Component({
  selector: 'app-eyes-in-space-page',
  imports: [EyesStart, EyesGallery, EyesComparison],
  providers: [EYES_LOADER],
  template: `
    <main>
      @if (view(); as v) {
        @switch (v.kind) {
          @case ('start') {
            <app-eyes-start />
          }
          @case ('picture') {
            <app-eyes-gallery [n]="v.n" />
          }
          @case ('compare') {
            <app-eyes-comparison [n]="v.n" />
          }
        }
      }
    </main>
  `,
  styles: `:host, main { display: block; }`,
})
export class EyesInSpacePage {
  readonly n = input<string>();
  readonly compare = input<string>();

  private readonly router = inject(Router);
  private readonly progress = inject(ExplorationProgress);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly gallery = viewChild(EyesGallery);

  protected readonly view = computed(() => parseView(this.n(), this.compare()));
  /** The view shown before the current one; undefined before the first. */
  private previous: View | null | undefined;

  constructor() {
    effect(() => {
      if (this.view() === null) {
        void untracked(() => this.router.navigateByUrl(EYES_BASE, { replaceUrl: true }));
      }
    });
    effect(() => {
      const view = this.view();
      if (view?.kind === 'picture' && view.n >= EXPLORED_FROM && !untracked(() => this.progress.isExplored('F'))) {
        untracked(() => this.progress.markExplored('F'));
      }
    });
    effect(() => {
      const view = this.view();
      untracked(() => {
        const previous = this.previous;
        this.previous = view;
        if (view) {
          afterNextRender(() => this.focusFor(previous, view), { injector: this.injector });
        }
      });
    });
  }

  /**
   * On entry and on the start focus goes to the main heading; from the start into the gallery to the picture's name; back
   * from a comparison to the link that opened it; into a comparison to its line. Paging within the gallery leaves focus
   * where it is.
   */
  private focusFor(previous: View | null | undefined, view: View): void {
    if (view.kind === 'picture' && previous?.kind === 'start') {
      this.gallery()?.focusName();
    } else if (view.kind === 'picture' && previous?.kind === 'compare') {
      this.gallery()?.focusCompare();
    } else if (view.kind === 'compare') {
      this.host.querySelector<HTMLElement>('input[type="range"]')?.focus();
    } else if (view.kind === 'start' || !previous) {
      this.host.querySelector<HTMLElement>('h1')?.focus();
    }
  }
}
