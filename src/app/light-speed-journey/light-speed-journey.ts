import { Component, ElementRef, afterNextRender, computed, effect, inject, input, linkedSignal, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BirthYear } from '../core/birth-year';
import { CLOCK } from '../core/clock';
import { ExplorationProgress } from '../core/exploration-progress';
import { FactSheet } from '../core/fact-sheet';
import { Haptics } from '../core/haptics';
import { LayoutMode } from '../core/layout-mode';
import { CardPicture, JourneyCard } from '../core/share-card';
import { ShareCardDialog } from '../core/share-card-dialog';
import { COMMON } from '../core/i18n';
import { Lang, Language, localized } from '../core/language';
import { MODULE_TEXT } from '../home/data/modules';
import { BodyId } from '../outward-journey/data/planets';
import { STAGES } from '../outward-journey/data/stages';
import { DEFAULT_DESTINATION_ID, Destination, findDestination } from './data/destinations';
import { loadDestinationPicture } from './data/destination-picture';
import { formatDuration, formatPercent } from './engine/format';
import { TravelResult, travel } from './engine/travel';
import { LIGHT_SPEED_TEXT } from './i18n';
import { Arrival } from './ui/arrival';
import { DestinationPicker } from './ui/destination-picker';
import { SpeedControl } from './ui/speed-control';

/** The speed the planner starts with. */
export const START_BETA = 0.1;

/** One sentence for assistive technology: destination, speed, both durations and the outcome. */
export function announce(destination: string, beta: number, r: TravelResult, lang: Lang = 'de'): string {
  const t = LIGHT_SPEED_TEXT[lang];
  const head = t.announce.head(destination, formatPercent(beta, lang));
  if (r.kind !== 'journey') {
    return `${head} ${r.outcome}`;
  }
  const min = r.lowerBound ? t.atLeast : '';
  return `${head} ${t.announce.journey(min, formatDuration(r.earthYears, lang), formatDuration(r.boardYears, lang))} ${r.outcome}`;
}

/**
 * Modul B "Reisen mit Lichtgeschwindigkeit": a travel planner from a place of Modul A and a speed to the
 * duration on Earth and on board and the generations it takes.
 */
@Component({
  selector: 'app-light-speed-journey',
  imports: [RouterLink, SpeedControl, Arrival, DestinationPicker, FactSheet, ShareCardDialog],
  host: { '[attr.data-layout]': 'layout()' },
  templateUrl: './light-speed-journey.html',
  styleUrl: './light-speed-journey.css',
})
export class LightSpeedJourney {
  /** Destination to start with (a Modul A body id), e.g. from Modul A's close-up. */
  readonly destinationId = input<string | null>(null);
  /** Modul A stage the user came from, for "Zurück zu …". */
  readonly from = input<string | null>(null);

  private readonly clock = inject(CLOCK);
  private readonly birthYear = inject(BirthYear);
  private readonly haptics = inject(Haptics);
  private readonly progress = inject(ExplorationProgress);
  protected readonly layout = inject(LayoutMode).layout;
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly factsButton = viewChild<ElementRef<HTMLElement>>('factsButton');

  private readonly lang = inject(Language).current;
  protected readonly t = localized(LIGHT_SPEED_TEXT);
  protected readonly common = localized(COMMON);
  protected readonly title = computed(() => MODULE_TEXT[this.lang()].B.title);

  /** The chosen destination by id, so that it stays when the language changes. */
  private readonly chosenId = linkedSignal<BodyId>(() => {
    return findDestination(this.destinationId())?.id ?? DEFAULT_DESTINATION_ID;
  });
  protected readonly destination = computed<Destination>(
    () => findDestination(this.chosenId(), this.lang()) ?? (findDestination(DEFAULT_DESTINATION_ID, this.lang()) as Destination),
  );

  protected readonly beta = signal(START_BETA);

  protected readonly result = computed(() =>
    travel(this.destination().reach, this.beta(), this.clock(), this.birthYear.year(), this.lang()),
  );

  /** The live-region text: set only when a result settles, never while the slider moves. */
  protected readonly announcement = signal('');
  protected readonly pickerOpen = signal(false);
  protected readonly factsOpen = signal(false);
  protected readonly shareOpen = signal(false);
  /** The destination's picture on the travel card, loaded when the card is opened. */
  protected readonly sharePicture = signal<CardPicture | null>(null);

  /** "Zurück zu …" when the planner was opened from a close-up in Modul A. */
  protected readonly back = computed(() => {
    const stage = STAGES.find((s) => s.id === this.from());
    const target = findDestination(this.destinationId(), this.lang());
    if (!stage || !target) {
      return null;
    }
    return { name: target.name, queryParams: { stufe: stage.id, nah: target.id } };
  });

  protected readonly card = computed<JourneyCard | null>(() => {
    const r = this.result();
    if (r.kind !== 'journey') {
      return null;
    }
    return {
      destination: this.destination().name,
      percent: formatPercent(this.beta(), this.lang()),
      duration: formatDuration(r.earthYears, this.lang()),
      generations: r.generationsBoard,
      lowerBound: r.lowerBound,
    };
  });

  protected readonly percent = computed(() => formatPercent(this.beta(), this.lang()));

  constructor() {
    // Seeing a travel result marks the module explored.
    effect(() => {
      if (this.result().kind === 'journey' && !untracked(() => this.progress.isExplored('B'))) {
        untracked(() => this.progress.markExplored('B'));
      }
    });
    afterNextRender(() => this.heading().nativeElement.focus());
  }

  /** A result has settled: announce it once and give one short pulse. */
  protected settle(): void {
    this.announcement.set(announce(this.destination().name, this.beta(), this.result(), this.lang()));
    this.haptics.pulse();
  }

  protected choose(id: BodyId): void {
    this.pickerOpen.set(false);
    this.chosenId.set(id);
    this.settle();
  }


  /** "Bild teilen": loads the destination's picture first, so the preview shows the finished card at once. */
  protected async openShare(): Promise<void> {
    this.sharePicture.set(await loadDestinationPicture(this.destination().id, this.lang()));
    this.shareOpen.set(true);
  }

  protected closeFacts(): void {
    this.factsOpen.set(false);
    this.factsButton()?.nativeElement.focus();
  }
}
