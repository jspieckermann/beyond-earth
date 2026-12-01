import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, input, output, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BirthYear } from '../core/birth-year';
import { CLOCK } from '../core/clock';
import { ExplorationProgress } from '../core/exploration-progress';
import { FactSheet } from '../core/fact-sheet';
import { Haptics } from '../core/haptics';
import { LayoutMode } from '../core/layout-mode';
import { BirthStarCard, CardPicture } from '../core/share-card';
import { ShareCardDialog } from '../core/share-card-dialog';
import { EXAMPLE_STAR_ID } from './data/birth-stars';
import { COMMON } from '../core/i18n';
import { Lang, Language, localized } from '../core/language';
import { MODULE_TEXT } from '../home/data/modules';
import { MAIN_JOURNEY_STATIONS, Station, stations as stationsIn } from './data/stations';
import { figureDrawing, figureSvg } from './engine/figure-drawing';
import { ladderRows } from './engine/ladder';
import { ageIn, birthStarFor, cardSentence } from './engine/light';
import { TIME_MACHINE_TEXT } from './i18n';
import { BirthStarPart } from './ui/birth-star';
import { LightLadder } from './ui/light-ladder';

export type TimeMachineVariant = 'freies-erkunden' | 'hauptreise';

/** Width of the constellation picture on the card, in pixels. */
const CARD_FIGURE_WIDTH = 960;

/** The constellation of the birth star as an image for the card, drawn from an inline SVG (no network). */
async function figurePicture(figure: Parameters<typeof figureDrawing>[0], starId: string, name: string, lang: Lang): Promise<CardPicture | null> {
  if (typeof Image === 'undefined') {
    return null;
  }
  try {
    const svg = figureSvg(figureDrawing(figure, starId), CARD_FIGURE_WIDTH);
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await img.decode();
    return { image: img, width: img.naturalWidth, height: img.naturalHeight, round: false, name, credit: TIME_MACHINE_TEXT[lang].card.credit };
  } catch {
    return null;
  }
}

/**
 * Modul D "Licht als Zeitmaschine" on one page: why every look at the sky is a look into the past, the user's birth
 * star, and the light ladder from the Moon to the oldest light. Stands on its own: no links to other modules.
 * Embeddable like Modul A–C: the module page uses the free-exploration variant; the guided journey can embed
 * `hauptreise` and listen to `completed`.
 */
@Component({
  selector: 'app-time-machine',
  imports: [RouterLink, BirthStarPart, LightLadder, FactSheet, ShareCardDialog],
  host: { '[attr.data-layout]': 'layout()' },
  templateUrl: './time-machine.html',
  styleUrl: './time-machine.css',
})
export class TimeMachine {
  readonly variant = input<TimeMachineVariant>('freies-erkunden');
  /** Main-journey variant: "Weiter" at the end of the page. */
  readonly completed = output<void>();

  private readonly birthYear = inject(BirthYear);
  private readonly clock = inject(CLOCK);
  private readonly haptics = inject(Haptics);
  private readonly progress = inject(ExplorationProgress);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly layout = inject(LayoutMode).layout;
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly birthPart = viewChild.required<ElementRef<HTMLElement>>('birthPart');

  private readonly lang = inject(Language).current;
  protected readonly t = localized(TIME_MACHINE_TEXT);
  protected readonly common = localized(COMMON);
  protected readonly title = computed(() => MODULE_TEXT[this.lang()].D.title);
  protected readonly explore = computed(() => this.variant() === 'freies-erkunden');
  private readonly year = computed(() => this.clock().getFullYear());

  /** The birth star for the stored birth year, or null. */
  private readonly birth = computed(() => {
    const birthYear = this.birthYear.year();
    return birthYear === null ? null : { birthYear, age: ageIn(this.year(), birthYear), ...birthStarFor(this.year(), birthYear, this.lang()) };
  });

  /** The stations of the ladder: all of them, or in the main journey the Sun, the birth star (or Arktur), the centre and Andromeda. */
  private readonly stations = computed<readonly Station[]>(() => {
    const all = stationsIn(this.lang());
    if (this.explore()) {
      return all;
    }
    const birth = this.birth();
    const isStation = (id: string) => all.some((s) => s.id === id);
    const middle = birth ? (isStation(birth.star.id) ? [birth.star.id] : []) : [EXAMPLE_STAR_ID];
    const ids = new Set<string>([MAIN_JOURNEY_STATIONS[0], ...middle, ...MAIN_JOURNEY_STATIONS.slice(1)]);
    return all.filter((s) => ids.has(s.id));
  });

  protected readonly rows = computed(() => {
    const birth = this.birth();
    const explore = this.explore();
    return ladderRows(this.stations(), {
      year: this.year(),
      birth: birth ? { star: birth.star, birthYear: birth.birthYear, age: birth.age } : null,
      units: explore,
      lifeLine: explore,
      reversals: explore,
      lang: this.lang(),
    });
  });

  /** The one fact sheet of the module, opened below "Bild teilen". */
  protected readonly factsOpen = signal(false);

  protected readonly shareOpen = signal(false);
  protected readonly sharePicture = signal<CardPicture | null>(null);
  protected readonly card = computed<BirthStarCard | null>(() => {
    const birth = this.birth();
    return birth ? { name: birth.star.name, sentence: cardSentence(birth, this.lang()) } : null;
  });

  private lifePulsed = false;

  constructor() {
    afterNextRender(() => {
      this.heading().nativeElement.focus();
      this.trackBirthHeight();
    });
    // Showing a birth star marks the module explored, also for a year stored earlier.
    effect(() => {
      if (this.birth()) {
        untracked(() => this.progress.markExplored('D'));
      }
    });
  }

  /** A birth star appeared after the user entered a year: one pulse. */
  protected found(): void {
    this.haptics.pulse();
  }

  /** The life line passed the middle of the screen: one pulse per visit. */
  protected lifeLinePassed(): void {
    if (!this.lifePulsed) {
      this.lifePulsed = true;
      this.haptics.pulse();
    }
  }

  protected andromedaSeen(): void {
    this.progress.markExplored('D');
  }

  /** "Bild teilen": draws the constellation first, so the preview shows the finished card at once. */
  protected async openShare(): Promise<void> {
    const birth = this.birth();
    if (!birth) {
      return;
    }
    const lang = this.lang();
    this.sharePicture.set(await figurePicture(birth.star.figure, birth.star.id, TIME_MACHINE_TEXT[lang].card.picture(birth.star.name, birth.star.constellation), lang));
    this.shareOpen.set(true);
  }

  protected closeFacts(): void {
    this.factsOpen.set(false);
    this.host.nativeElement.querySelector<HTMLElement>('.facts-opener')?.focus();
  }

  /**
   * Wide screens: the sticky birth-star column may be taller than the window. Its height goes into
   * `--birth-height`, so the CSS can let it scroll to its end first and only then hold it in view.
   */
  private trackBirthHeight(): void {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const part = this.birthPart().nativeElement;
    const observer = new ResizeObserver(() => part.style.setProperty('--birth-height', `${part.offsetHeight}px`));
    observer.observe(part);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  protected finish(): void {
    this.completed.emit();
  }
}
