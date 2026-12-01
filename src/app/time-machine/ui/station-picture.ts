import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Lang } from '../../core/language';
import { credits } from '../../outward-journey/data/credits';
import { TIME_MACHINE_TEXT } from '../i18n';
import { findBody } from '../../outward-journey/data/planets';
import { StationPicture as Picture } from '../data/stations';

/** The small picture of a station: a calm glow drawn on the device, or Modul A's photo with its credit. */
@Component({
  selector: 'app-station-picture',
  imports: [NgOptimizedImage],
  template: `
    <div class="frame" role="img" [attr.aria-label]="alt()">
      @if (photo(); as p) {
        <img [ngSrc]="p.src" fill alt="" />
      } @else {
        <span [class]="'glow ' + glowShape()" [style.--c]="glowColor()" [style.--s]="glowSize() + 'px'"></span>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .frame {
      position: relative; width: 72px; height: 72px; border-radius: 10px; overflow: hidden;
      display: grid; place-items: center; background: var(--color-night-800);
    }
    img { object-fit: cover; }
    .glow { display: block; width: var(--s); height: var(--s); border-radius: 50%; }
    .point, .disc { background: var(--c); box-shadow: 0 0 calc(var(--s) * 0.8) calc(var(--s) * 0.3) color-mix(in srgb, var(--c) 35%, transparent); }
    .disc { box-shadow: 0 0 calc(var(--s) * 0.4) 2px color-mix(in srgb, var(--c) 30%, transparent); }
    .pair { background: var(--c); box-shadow: calc(var(--s) * 1.1) 2px 0 -1px var(--c), 0 0 10px 3px color-mix(in srgb, var(--c) 35%, transparent); transform: translateX(-4px); }
    .cloud { width: calc(var(--s) * 2); height: var(--s); border-radius: 0; background:
      radial-gradient(circle at 28% 50%, var(--c) 0, transparent 36%), radial-gradient(circle at 72% 50%, var(--c) 0, transparent 36%); opacity: 0.85; }
    .band { width: calc(var(--s) * 2); height: var(--s); background: radial-gradient(ellipse, var(--c) 0, transparent 70%); }
  `,
})
export class StationPicture {
  readonly picture = input.required<Picture>();
  readonly alt = input.required<string>();

  protected readonly photo = computed(() => {
    const p = this.picture();
    return p.kind === 'photo' ? findBody(p.body).picture ?? null : null;
  });
  protected readonly glowShape = computed(() => {
    const p = this.picture();
    return p.kind === 'glow' ? p.shape : '';
  });
  protected readonly glowColor = computed(() => {
    const p = this.picture();
    return p.kind === 'glow' ? p.color : '';
  });
  protected readonly glowSize = computed(() => {
    const p = this.picture();
    return p.kind === 'glow' ? p.size : 0;
  });
}

/** The credit line of a station's photo ("Bild: ESO · CC BY 4.0"), or null for a drawn picture. */
export function pictureCredit(picture: Picture, lang: Lang = 'de'): string | null {
  if (picture.kind !== 'photo') {
    return null;
  }
  const credit = credits(lang)[findBody(picture.body).credit];
  return `${TIME_MACHINE_TEXT[lang].pictureCredit}: ${credit.source} · ${credit.licence}`;
}
