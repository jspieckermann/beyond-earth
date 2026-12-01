import { Component, ElementRef, afterRenderEffect, inject, input, output, signal } from '@angular/core';
import { Language, localized } from '../../core/language';
import { StationPicture as Picture, UnitGroup, unitLabel } from '../data/stations';
import { LadderRow } from '../engine/ladder';
import { TIME_MACHINE_TEXT } from '../i18n';
import { StationPicture, pictureCredit } from './station-picture';

/** Calls `seen` once when the element meets the observer's root area; does nothing where the API is missing. */
function watch(el: Element | null, options: IntersectionObserverInit, seen: () => void): (() => void) | null {
  const Observer = globalThis.IntersectionObserver;
  if (!el || typeof Observer !== 'function') {
    return null;
  }
  const observer = new Observer((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      observer.disconnect();
      seen();
    }
  }, options);
  observer.observe(el);
  return () => observer.disconnect();
}

/**
 * "Die Lichtleiste": an ordered list of the stations by how long their light was under way, with quiet unit labels,
 * the birth star highlighted, the life line and the collapsible reversals. Reports when the life line passes the
 * middle of the screen and when the Andromeda galaxy comes into view.
 */
@Component({
  selector: 'app-light-ladder',
  imports: [StationPicture],
  template: `
    <div class="rail" aria-hidden="true"></div>
    <ol>
      @for (row of rows(); track $index) {
        @switch (row.kind) {
          @case ('unit') {
            <li class="unit" aria-hidden="true">{{ unit(row.label) }}</li>
          }
          @case ('life') {
            <li class="life">
              <span class="ring" aria-hidden="true"></span>
              <span class="life-text">{{ t().ladder.life(row.year) }}</span>
              <span class="rule" aria-hidden="true"></span>
            </li>
          }
          @case ('entry') {
            <li class="entry" [class.birth]="row.birth" [attr.data-id]="row.id">
              <span class="pip" aria-hidden="true"></span>
              <div class="texts">
                <p class="time">{{ row.time }}</p>
                <h3>{{ row.name }}</h3>
                @if (row.birth) {
                  <p class="tag">{{ t().ladder.tag }}</p>
                }
                <p class="sentence">{{ row.sentence }}</p>
                <p class="then"><span>{{ t().ladder.then }}</span> {{ row.then }}</p>
                @if (credit(row.picture); as c) {
                  <p class="credit">{{ c }}</p>
                }
                @if (row.reversal) {
                  <button type="button" class="reverse" [attr.aria-expanded]="open().has(row.id)" [attr.aria-controls]="'reversal-' + row.id" (click)="toggle(row.id)">
                    {{ t().ladder.reverse }}
                  </button>
                  <p class="reversal" [id]="'reversal-' + row.id" [hidden]="!open().has(row.id)">{{ row.reversal }}</p>
                }
              </div>
              <app-station-picture [picture]="row.picture" [alt]="row.alt" />
            </li>
          }
        }
      }
    </ol>
  `,
  styleUrl: './light-ladder.css',
})
export class LightLadder {
  readonly rows = input.required<readonly LadderRow[]>();
  /** The life line has passed the middle of the screen. */
  readonly lifeLinePassed = output<void>();
  /** The Andromeda galaxy came into view. */
  readonly andromedaSeen = output<void>();

  protected readonly open = signal<ReadonlySet<string>>(new Set());
  private readonly lang = inject(Language).current;
  protected readonly t = localized(TIME_MACHINE_TEXT);
  protected credit(picture: Picture): string | null {
    return pictureCredit(picture, this.lang());
  }
  protected unit(label: UnitGroup): string {
    return unitLabel(label, this.lang());
  }
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterRenderEffect((onCleanup) => {
      this.rows();
      const el = this.host.nativeElement;
      const stops = [
        watch(el.querySelector('li.life'), { rootMargin: '-50% 0px -50% 0px' }, () => this.lifeLinePassed.emit()),
        watch(el.querySelector('li[data-id="andromeda"]'), {}, () => this.andromedaSeen.emit()),
      ];
      onCleanup(() => stops.forEach((stop) => stop?.()));
    });
  }

  protected toggle(id: string): void {
    this.open.update((current) => {
      const next = new Set(current);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  }
}
