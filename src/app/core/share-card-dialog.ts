import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { formatAge, planetAge } from '../outward-journey/engine/age';
import { PlanetId, findPlanet } from '../outward-journey/data/planets';
import { BirthYear } from './birth-year';
import { CLOCK } from './clock';
import { APP_NAME, COMMON } from './i18n';
import { Language, localized } from './language';
import {
  BirthStarCard,
  CardKind,
  CardPicture,
  JourneyCard,
  ShareCard,
  ShareResult,
  TelescopePictureCard,
  birthStarFileName,
  cardFileName,
  cardText,
  defaultFileName,
} from './share-card';
import { SHARE_TEXT } from './share-i18n';

/** Preview of a picture card with "Teilen" (share sheet) or "Herunterladen". */
@Component({
  selector: 'app-share-card-dialog',
  template: `
    <dialog #dialog aria-labelledby="share-title" (cancel)="close()">
      <div class="head">
        <h2 id="share-title">{{ t().dialog.title }}</h2>
        <button type="button" class="icon" [attr.aria-label]="common().close" (click)="close()">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      @if (kinds().length > 1) {
        <div class="kinds" role="group" [attr.aria-label]="t().dialog.choose">
          @for (k of kinds(); track k) {
            <button type="button" [attr.aria-pressed]="kind() === k" (click)="kind.set(k)">{{ label(k) }}</button>
          }
        </div>
      }
      <div class="preview">
        @if (previewUrl(); as url) {
          <img [src]="url" [alt]="alt()" width="270" height="338" />
        } @else {
          <p class="card-text">{{ text() }}</p>
        }
      </div>
      <p class="note">{{ t().dialog.note }}</p>
      <div class="actions">
        @if (canShare) {
          <button type="button" class="primary" [disabled]="!blob()" (click)="share()">{{ t().dialog.share }}</button>
        }
        <button type="button" [class.primary]="!canShare" [disabled]="!blob()" (click)="download()">{{ t().dialog.download }}</button>
      </div>
      <p class="status" aria-live="polite">{{ status() }}</p>
    </dialog>
  `,
  styleUrl: './share-card-dialog.css',
})
export class ShareCardDialog {
  private readonly cards = inject(ShareCard);
  private readonly birthYear = inject(BirthYear);
  private readonly clock = inject(CLOCK);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly kinds = input.required<readonly CardKind[]>();
  readonly planet = input<PlanetId | null>(null);
  /** The journey of the travel card. */
  readonly journey = input<JourneyCard | null>(null);
  /** The birth star of the birth-star card. */
  readonly birthStar = input<BirthStarCard | null>(null);
  /** The name and sentence of the telescope picture card (Modul F). */
  readonly telescopePicture = input<TelescopePictureCard | null>(null);
  /** A picture above the sentence (travel card: the destination). */
  readonly picture = input<CardPicture | null>(null);
  readonly closed = output<void>();

  private readonly lang = inject(Language).current;
  protected readonly t = localized(SHARE_TEXT);
  protected readonly common = localized(COMMON);
  protected readonly canShare = this.cards.canShareFiles();
  protected readonly kind = signal<CardKind>('kronkorken');
  protected readonly blob = signal<Blob | null>(null);
  protected readonly previewUrl = signal<string | null>(null);
  protected readonly status = signal('');

  protected readonly text = computed(() => {
    const kind = this.kind();
    if (kind === 'reise') {
      return cardText('reise', { journey: this.journey() ?? undefined }, this.lang());
    }
    if (kind === 'geburtsstern') {
      return cardText('geburtsstern', { birthStar: this.birthStar() ?? undefined }, this.lang());
    }
    if (kind === 'teleskopbild') {
      return cardText('teleskopbild', { telescopePicture: this.telescopePicture() ?? undefined }, this.lang());
    }
    if (kind !== 'alter') {
      return cardText(kind, {}, this.lang());
    }
    const lang = this.lang();
    const planet = findPlanet(this.planet() ?? 'mars', lang);
    const year = this.birthYear.year();
    const age = year === null ? '' : formatAge(planetAge(year, planet.period, this.clock()), lang);
    return cardText('alter', { planetDative: planet.dative, age }, lang);
  });

  protected readonly alt = computed(() => {
    const picture = this.picture();
    const d = this.t().dialog;
    const head = picture ? d.altWith(picture.name) : d.alt;
    return `${head}${this.text().replaceAll('\n', ' ').replace(/ +/g, ' ')} ${APP_NAME[this.lang()]}.`;
  });

  /**
   * The travel card is named after its destination ("proxima-centauri.png"), the birth-star card after its star
   * ("geburtsstern-arktur.png"), the telescope picture card after its picture ("saeulen-der-schoepfung.png"), the others
   * "milchstrasse.png".
   */
  protected readonly fileName = computed(() => {
    const journey = this.journey();
    const kind = this.kind();
    if (kind === 'reise' && journey) {
      return cardFileName(journey.destination, this.lang());
    }
    const birthStar = this.birthStar();
    if (kind === 'geburtsstern' && birthStar) {
      return birthStarFileName(birthStar.name, this.lang());
    }
    const telescopePicture = this.telescopePicture();
    if (kind === 'teleskopbild' && telescopePicture) {
      return cardFileName(telescopePicture.name, this.lang());
    }
    return defaultFileName(this.lang());
  });

  private readonly opener = (globalThis.document?.activeElement as HTMLElement | null) ?? null;

  constructor() {
    effect(() => this.kind.set(this.kinds()[0]));
    effect((onCleanup) => {
      const text = this.text();
      const picture = this.picture();
      let cancelled = false;
      void this.cards.render(text, picture, this.lang()).then((blob) => {
        if (cancelled) {
          return;
        }
        this.blob.set(blob);
        this.previewUrl.set(blob && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(blob) : null);
      });
      onCleanup(() => {
        cancelled = true;
        this.revoke();
      });
    });
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.revoke();
      this.opener?.focus?.();
    });
  }

  protected label(kind: CardKind): string {
    return this.t().kinds[kind];
  }

  protected async share(): Promise<void> {
    const blob = this.blob();
    if (blob) {
      this.report(await this.cards.share(blob, this.text(), this.fileName()));
    }
  }

  protected download(): void {
    const blob = this.blob();
    if (blob) {
      this.report(this.cards.download(blob, this.fileName()));
    }
  }

  close(): void {
    this.dialog().nativeElement.close?.();
    this.closed.emit();
  }

  private report(result: ShareResult): void {
    const d = this.t().dialog;
    const messages: Record<ShareResult, string> = { shared: d.shared, cancelled: '', downloaded: d.downloaded, failed: d.failed };
    this.status.set(messages[result]);
  }

  private revoke(): void {
    const url = this.previewUrl();
    if (url && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(url);
    }
  }
}
