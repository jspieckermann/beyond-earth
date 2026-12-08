import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FactSheet, FactSheetContent } from '../../core/fact-sheet';
import { localized } from '../../core/language';
import { creditLine } from '../data/credits';
import { TELESCOPES, TELESCOPE_STEMS, Telescope, creditOf } from '../data/pictures';
import { picturePath } from '../data/view';
import { EYES_TEXT } from '../i18n';
import { EyesBackLink } from './back-link';
import { BASE_SRCSET } from './picture-loader';
import { EyesTelescopeFacts } from './telescope-facts';
import { EyesVersus } from './versus';

/**
 * The start of Modul F: Hubble and Webb on one page. A short text about both, their photos side by side, a drawn table
 * that sets them against each other (EyesVersus), and the way on to the gallery, which stays at the bottom of the screen. Their stories and
 * full fact tables lie in a sheet.
 */
@Component({
  selector: 'app-eyes-start',
  imports: [NgOptimizedImage, RouterLink, EyesBackLink, EyesTelescopeFacts, EyesVersus, FactSheet],
  host: { '(document:keydown)': 'key($event)' },
  template: `
    <div class="start">
      <div class="top">
        <app-eyes-back />
      </div>
      <div class="content">
        <h1 tabindex="-1">{{ t().title }}</h1>
        <p class="lead">{{ t().start.lead }}</p>

        <div class="photos">
          @for (p of photos(); track p.id) {
            <figure>
              <div class="photo">
                <img [ngSrc]="p.stem" [ngSrcset]="srcset" sizes="(min-width: 992px) 470px, 50vw" fill priority [alt]="p.alt" />
              </div>
              <figcaption>
                <span class="name">{{ p.name }}</span>
                <span class="since">{{ p.since }}</span>
                <span class="credit">{{ p.credit }}</span>
              </figcaption>
            </figure>
          }
        </div>

        <app-eyes-versus />
        <p class="more-line">
          <button type="button" class="more" (click)="openFacts($event.currentTarget)">{{ t().start.more }}</button>
        </p>

        <div class="actions">
          <a class="begin" [routerLink]="first">
            {{ t().start.begin }}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </a>
        </div>
      </div>
    </div>

    @if (factsOpen()) {
      <div class="facts-layer">
        <app-fact-sheet [content]="factsContent()" (closed)="closeFacts()">
          @for (id of telescopes; track id) {
            @let tel = t().telescopes[id];
            <section class="story">
              <h4>{{ tel.name }}</h4>
              <p>{{ tel.story }}</p>
              <app-eyes-telescope-facts [rows]="tel.facts" />
            </section>
          }
        </app-fact-sheet>
      </div>
    }
  `,
  styleUrl: './start.css',
})
export class EyesStart {
  private readonly router = inject(Router);
  protected readonly t = localized(EYES_TEXT);
  protected readonly telescopes = TELESCOPES;
  protected readonly srcset = BASE_SRCSET;
  protected readonly first = picturePath(1);
  protected readonly factsOpen = signal(false);
  private factsOpener: HTMLElement | null = null;

  protected readonly photos = computed(() => {
    const t = this.t();
    return TELESCOPES.map((id: Telescope) => {
      const stem = TELESCOPE_STEMS[id];
      const credit = creditOf(stem);
      return {
        id,
        stem,
        name: t.telescopes[id].name,
        since: t.telescopes[id].since,
        alt: t.telescopes[id].alt,
        credit: `${t.gallery.credit}: ${creditLine(credit)}`,
      };
    });
  });

  protected readonly factsContent = computed<FactSheetContent>(() => ({ kicker: this.t().start.both, facts: [], sources: [] }));

  /** The right arrow key leads on to picture 1, as it pages through the gallery. */
  protected key(event: KeyboardEvent): void {
    if (this.factsOpen() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.key !== 'ArrowRight') {
      return;
    }
    event.preventDefault();
    void this.router.navigateByUrl(this.first);
  }

  protected openFacts(opener: EventTarget | null): void {
    this.factsOpener = opener instanceof HTMLElement ? opener : null;
    this.factsOpen.set(true);
  }

  protected closeFacts(): void {
    this.factsOpen.set(false);
    const opener = this.factsOpener;
    queueMicrotask(() => opener?.focus());
  }
}
