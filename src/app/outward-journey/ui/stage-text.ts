import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, viewChild } from '@angular/core';
import { Language, localized } from '../../core/language';
import { stages } from '../data/stages';
import { JOURNEY_TEXT } from '../i18n';
import { MAX_Z } from '../engine/zoom-math';
import { ZoomState } from '../engine/zoom-state';
import { JourneyUi } from '../journey-ui';
import { SceneGeometry } from '../scene/scene-geometry';

const MOON_STAGE = 1;

/**
 * Title, poetic line and Aha of the stage the view rests at, shown directly in the picture.
 * Hidden while the view moves. Announces each stage once to assistive technology.
 */
@Component({
  selector: 'app-stage-text',
  template: `
    <p class="sr-only" aria-live="polite">{{ announcement() }}</p>
    @if (visible(); as v) {
      <section class="text" [attr.aria-labelledby]="'stage-title'">
        <h2 id="stage-title" class="title">{{ v.title }}</h2>
        <p class="line">{{ v.line }}</p>
        @if (ahaShown() && v.aha) {
          <p class="aha">{{ v.aha }}</p>
          @if (v.extra) {
            <p class="extra">{{ v.extra }}</p>
          }
        }
        <div class="actions">
          <button #factsButton type="button" class="link" (click)="openFacts()" [attr.aria-expanded]="ui.factsOpen()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></svg>
            {{ t().factsQuestion }}
          </button>
          @if (v.stage === moonStage) {
            <button type="button" class="link" (click)="togglePlanetsInGap()" [attr.aria-pressed]="ui.planetsInGap()">
              {{ ui.planetsInGap() ? t().planetsBack : t().planetsIn }}
            </button>
          }
          @if (v.stage === lastStage && zoom.homeVisible()) {
            <button type="button" class="link home" (click)="goHome()">{{ t().goHome }}</button>
          }
        </div>
      </section>
    }
    @if (hint()) {
      <p class="hint"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 10l6-6M15 4h5v5M10 14l-6 6M4 15v5h5" /></svg>{{ t().zoomHint }}</p>
    }
    <!-- Every stage's text at once, invisible and on top of each other: its height is the tallest text's. -->
    <div #measure class="measure" aria-hidden="true" inert>
      @for (m of measured(); track $index) {
        <div class="block">
          <p class="title">{{ m.title }}</p>
          <p class="line">{{ m.line }}</p>
          @if (m.aha) {
            <p class="aha">{{ m.aha }}</p>
          }
          @if (m.extra) {
            <p class="extra">{{ m.extra }}</p>
          }
          @if (m.links.length) {
            <div class="actions">
              @for (link of m.links; track $index) {
                <span class="link"><span class="icon"></span>{{ link }}</span>
              }
            </div>
          }
          @if (m.hint) {
            <p class="hint"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 10l6-6M15 4h5v5M10 14l-6 6M4 15v5h5" /></svg>{{ t().zoomHint }}</p>
          }
        </div>
      }
    </div>
  `,
  styleUrl: './stage-text.css',
})
export class StageText {
  protected readonly zoom = inject(ZoomState);
  protected readonly ui = inject(JourneyUi);
  protected readonly moonStage = MOON_STAGE;
  protected readonly lastStage = MAX_Z;
  protected readonly ahaShown = this.zoom.ahaVisible;
  private readonly lang = inject(Language).current;
  protected readonly t = localized(JOURNEY_TEXT);

  private readonly factsButton = viewChild<ElementRef<HTMLButtonElement>>('factsButton');

  /** The stage texts while resting. */
  protected readonly visible = computed(() => {
    const stage = this.zoom.restingStage();
    if (stage === null || this.zoom.phase() !== 'atStage') {
      return null;
    }
    const data = stages(this.lang())[stage];
    return { stage, title: data.title, line: data.line, aha: data.aha, extra: data.extra };
  });

  protected readonly hint = computed(() => !this.zoom.moved() && this.zoom.restingStage() === 0);

  /** All texts the journey can show, each as long as it gets (with its Aha and its links). */
  protected readonly measured = computed(() => {
    const lang = this.lang();
    const t = JOURNEY_TEXT[lang];
    return stages(lang).map((data, stage) => ({
      title: data.title,
      line: data.line,
      aha: data.aha,
      extra: data.extra,
      links: [
        t.factsQuestion,
        ...(stage === MOON_STAGE ? [t.planetsIn.length > t.planetsBack.length ? t.planetsIn : t.planetsBack] : []),
        ...(stage === MAX_Z ? [t.goHome] : []),
      ],
      hint: stage === 0,
    }));
  });

  private readonly measureBox = viewChild.required<ElementRef<HTMLElement>>('measure');

  /** What assistive technology hears on arrival: title, line and Aha. */
  protected readonly announcement = signal('');

  constructor() {
    effect(() => {
      const v = this.visible();
      if (!v) {
        return;
      }
      this.announcement.set(this.ahaShown() && v.aha ? `${v.title}. ${v.line} ${v.aha}` : `${v.title}. ${v.line}`);
    });

    // Report the height of the tallest text, so the scale bar can end above every one of them on short phones.
    const geometry = inject(SceneGeometry);
    const measure = () => {
      const box = this.measureBox().nativeElement;
      const height = box.offsetHeight;
      if (height > 0) {
        geometry.reportTextHeight(height, box.getBoundingClientRect().width);
      }
    };
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    afterNextRender(() => {
      measure();
      observer?.observe(this.measureBox().nativeElement);
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }

  protected openFacts(): void {
    this.ui.factsOpen.set(true);
  }

  /** Focus target when the fact sheet closes. */
  focusFactsButton(): void {
    this.factsButton()?.nativeElement.focus();
  }

  protected togglePlanetsInGap(): void {
    this.ui.planetsInGap.update((v) => !v);
  }

  protected goHome(): void {
    this.ui.closeOverlays();
    this.zoom.goHome();
  }
}
