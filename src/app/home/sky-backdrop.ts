import { Component, input } from '@angular/core';
import { createStarField } from './data/star-field';

/**
 * The decorative night sky: a tiled field of faint stars across the whole viewport,
 * plus the Milky Way band (glow, core, dust lane and its denser star cloud) aligned
 * with the centered sky stage that holds the module stars.
 */
@Component({
  selector: 'app-sky-backdrop',
  host: { 'aria-hidden': 'true', class: 'picture' },
  template: `
    <svg class="field" width="100%" height="100%">
      <defs>
        <pattern id="be-sky-field" width="390" height="600" patternUnits="userSpaceOnUse">
          @for (s of fieldStars; track $index) {
            <circle [attr.cx]="s.x" [attr.cy]="s.y" [attr.r]="s.r" [attr.opacity]="s.opacity" />
          }
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#be-sky-field)" />
    </svg>
    @if (band()) {
    <div class="frame">
      <div class="drift">
        <div class="band glow"></div>
        <div class="band mid"></div>
        <div class="band core"></div>
        <div class="band dust"></div>
        <svg class="cloud" viewBox="0 0 390 600" overflow="visible">
          @for (s of bandStars; track $index) {
            <circle [attr.cx]="s.x" [attr.cy]="s.y" [attr.r]="s.r" [attr.opacity]="s.opacity" />
          }
        </svg>
      </div>
    </div>
    }
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      background: linear-gradient(180deg, #03050c 0%, #060a18 50%, #0b1124 100%);
    }
    circle { fill: #f4f1ff; }
    .field { position: absolute; inset: 0; }
    /* Same box as the sky stage in HomePage: 1 sky unit = --u. */
    .frame {
      position: relative;
      width: 100%;
      max-width: 420px;
      margin-inline: auto;
      aspect-ratio: 390 / 600;
      container-type: inline-size;
    }
    .drift { position: absolute; inset: 0; --u: calc(100cqw / 390); }
    .cloud { position: absolute; inset: 0; width: 100%; height: 100%; }
    /*
     * Soft edges come from the gradients alone, never from filter: blur(). Phone browsers drop blurred
     * layers this large (the glow is thousands of device pixels wide), and the band then vanishes.
     * Each band is as high as its blur used to spread it, and fades out over more stops instead.
     */
    .band { position: absolute; border-radius: 50%; }
    .glow {
      left: calc(var(--u) * -995); top: calc(var(--u) * 244);
      width: calc(var(--u) * 2400); height: calc(var(--u) * 276);
      transform: rotate(-47.7deg);
      background: radial-gradient(ellipse at center, rgb(120 140 210 / 0.18) 0%, rgb(100 118 192 / 0.12) 25%, rgb(80 95 170 / 0.065) 45%, rgb(80 95 170 / 0.025) 58%, transparent 70%);
    }
    .mid {
      left: calc(var(--u) * -695); top: calc(var(--u) * 308);
      width: calc(var(--u) * 1800); height: calc(var(--u) * 148);
      transform: rotate(-47.7deg);
      background: radial-gradient(ellipse at 52% 50%, rgb(215 214 235 / 0.25) 0%, rgb(185 190 228 / 0.17) 25%, rgb(160 170 220 / 0.09) 45%, rgb(160 170 220 / 0.035) 58%, transparent 70%);
    }
    .core {
      left: calc(var(--u) * -95); top: calc(var(--u) * 351);
      width: calc(var(--u) * 600); height: calc(var(--u) * 64);
      transform: rotate(-47.7deg);
      background: radial-gradient(ellipse at 48% 50%, rgb(255 236 205 / 0.27) 0%, rgb(240 225 202 / 0.17) 25%, rgb(230 215 200 / 0.08) 45%, rgb(230 215 200 / 0.03) 58%, transparent 70%);
    }
    .dust {
      left: calc(var(--u) * -60); top: calc(var(--u) * 373);
      width: calc(var(--u) * 540); height: calc(var(--u) * 24);
      transform: rotate(-46deg);
      background: radial-gradient(ellipse at 45% 50%, rgb(3 5 12 / 0.6) 0%, rgb(3 5 12 / 0.4) 25%, rgb(3 5 12 / 0.18) 45%, rgb(3 5 12 / 0.06) 58%, transparent 70%);
    }
    @media (prefers-reduced-motion: no-preference) {
      .drift { animation: drift 120s ease-in-out infinite alternate; }
    }
    @keyframes drift {
      from { transform: translate(0, 0); }
      to { transform: translate(calc(var(--u) * -6), calc(var(--u) * 4)); }
    }
  `,
})
export class SkyBackdrop {
  /** Draw the band here (phone). On tablet and desktop the constellation draws it in its own region. */
  readonly band = input(true);

  protected readonly fieldStars = createStarField(7, 150, 0);
  protected readonly bandStars = createStarField(11, 0, 170);
}
