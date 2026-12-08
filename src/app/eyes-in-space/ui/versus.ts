import { Component, computed } from '@angular/core';
import { localized } from '../../core/language';
import { TELESCOPES, Telescope } from '../data/pictures';
import { EYES_TEXT } from '../i18n';

/** What each row of the comparison draws, in the order of the rows. */
export const VERSUS_ROWS = ['since', 'mirror', 'light', 'place', 'operators'] as const;
export type VersusRow = (typeof VERSUS_ROWS)[number];

/** Mirror geometry in metres, drawn to one scale for both. */
export const MIRROR = {
  /** Hubble: one round mirror, 2.4 m, with the hole for the light in the middle. */
  hubble: { diameter: 2.4, hole: 0.6 },
  /** Webb: 18 hexagons of 1.32 m across the flats, in two rings around a gap. */
  webb: { segmentFlat: 1.32 },
  person: 1.8,
};

/** Wavelengths in micrometres, on a logarithmic axis from far ultraviolet to mid infrared. */
export const SPECTRUM = { from: 0.1, to: 30, visible: [0.38, 0.75] as const };
export const LIGHT: Record<Telescope, readonly [number, number]> = { hubble: [0.115, 2.5], webb: [0.6, 28.5] };

/** Distances from the Earth in km, on a linear axis that ends at Webb. */
export const PLACE: Record<Telescope, number> = { hubble: 540, webb: 1_500_000 };
export const MOON_KM = 384_400;

/** Where a wavelength sits on the spectrum bar, 0 … 1. */
export function spectrumAt(micrometres: number): number {
  return Math.log10(micrometres / SPECTRUM.from) / Math.log10(SPECTRUM.to / SPECTRUM.from);
}

/** The 18 segments of Webb: hexagons with a point on top, on a hex grid, the centre left free. */
export function webbSegments(): { x: number; y: number }[] {
  const r = MIRROR.webb.segmentFlat / Math.sqrt(3);
  const cells: { x: number; y: number }[] = [];
  for (let q = -2; q <= 2; q++) {
    for (let s = -2; s <= 2; s++) {
      const ring = Math.max(Math.abs(q), Math.abs(s), Math.abs(q + s));
      if (ring === 0 || ring > 2) continue;
      cells.push({ x: r * Math.sqrt(3) * (q + s / 2), y: r * 1.5 * s });
    }
  }
  return cells;
}

/** The corners of a hexagon with a point on top, as an SVG `points` list. */
function hexPoints(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(3)},${(cy + r * Math.sin(a)).toFixed(3)}`;
  }).join(' ');
}

const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
/** A place on the distance line, whose Earth sits 5 px in: 0 is the Earth's centre, 1 the end of the line. */
const onTrack = (v: number) => `calc(5px + (100% - 5px) * ${v.toFixed(5)})`;

/**
 * Hubble and Webb side by side, row by row: a real table for screen readers, with a small drawing to scale above each
 * value (the year, both mirrors with a person, the light on one spectrum, the place on one line from the Earth past the
 * Moon, the agencies). The drawings are hidden from screen readers; the values say the same in words.
 */
@Component({
  selector: 'app-eyes-versus',
  template: `
    <div class="versus">
      <table>
        <caption class="sr-only">{{ t().start.table }}</caption>
        <thead>
          <tr>
            <td></td>
            @for (id of telescopes; track id) {
              <th scope="col" [class]="id">
                <span class="dot" aria-hidden="true"></span>{{ t().telescopes[id].short }}
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.kind) {
            <tr [class]="row.kind">
              <th scope="row">{{ row.label }}</th>
              @for (cell of row.cells; track cell.id) {
                <td [class]="cell.id">
                  @switch (row.kind) {
                    @case ('since') {
                      <span class="date"><span class="day">{{ cell.day }}</span><span class="year">{{ cell.year }}</span></span>
                    }
                    @case ('mirror') {
                      <svg class="draw picture" [attr.viewBox]="mirrorBox" aria-hidden="true" focusable="false">
                        @if (cell.id === 'hubble') {
                          <circle class="glass" cx="0" cy="0" [attr.r]="mirror.hubble.diameter / 2" />
                          <circle class="hole" cx="0" cy="0" [attr.r]="mirror.hubble.hole / 2" />
                        } @else {
                          @for (h of hexes; track $index) {
                            <polygon class="glass" [attr.points]="h" />
                          }
                        }
                        <g class="person" [attr.transform]="personAt[cell.id]">
                          <circle cx="0" cy="0.13" r="0.13" />
                          <path d="M0 0.3V1.05M0 1.05L-0.17 1.8M0 1.05L0.17 1.8M-0.25 0.45L0 0.35L0.25 0.45" />
                        </g>
                      </svg>
                      {{ cell.text }}
                    }
                    @case ('light') {
                      <span class="spectrum picture" aria-hidden="true">
                        <span class="band dim"></span>
                        <span class="band" [style.clip-path]="cell.clip"></span>
                        <span class="bracket" [style.left]="cell.from" [style.width]="cell.width"></span>
                        <span class="eye" [style.left]="eyeAt">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></svg>
                        </span>
                      </span>
                      {{ cell.text }}
                    }
                    @case ('place') {
                      <span class="track" aria-hidden="true">
                        <span class="line"></span>
                        <span class="earth" [attr.data-label]="t().start.earth"></span>
                        <span class="moon" [style.left]="moonAt" [attr.data-label]="t().start.moon"></span>
                        <span class="here" [style.left]="cell.at"></span>
                      </span>
                      {{ cell.text }}
                    }
                    @case ('operators') {
                      <span class="agencies">
                        @for (part of cell.parts; track $index) {
                          <span [class]="part.agency ? 'chip' : 'and'">{{ part.text }}</span>
                        }
                      </span>
                    }
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
      <p class="note">{{ t().start.scaleNote }}</p>
    </div>
  `,
  styleUrl: './versus.css',
})
export class EyesVersus {
  protected readonly t = localized(EYES_TEXT);
  protected readonly telescopes = TELESCOPES;
  protected readonly mirror = MIRROR;

  /** One box for both mirrors, so that they share a scale: Webb's width, and room for the person beside it. */
  protected readonly mirrorBox = '-3.45 -3.15 8.1 6.3';
  /** The person stands just right of each mirror, feet on the bottom of the box. */
  protected readonly personAt: Record<Telescope, string> = { hubble: 'translate(1.75 1.35)', webb: 'translate(4.2 1.35)' };
  protected readonly hexes = webbSegments().map((c) => hexPoints(c.x, c.y, (MIRROR.webb.segmentFlat / Math.sqrt(3)) * 0.95));
  protected readonly eyeAt = pct((spectrumAt(SPECTRUM.visible[0]) + spectrumAt(SPECTRUM.visible[1])) / 2);
  protected readonly moonAt = onTrack(MOON_KM / PLACE.webb);

  protected readonly rows = computed(() => {
    const t = this.t();
    return t.start.rows.map(([label, ...values], i) => {
      const kind: VersusRow = VERSUS_ROWS[i];
      return {
        kind,
        label,
        cells: TELESCOPES.map((id, j) => {
          const text = values[j];
          const split = text.lastIndexOf(' ');
          const [from, to] = LIGHT[id];
          return {
            id,
            text,
            day: text.slice(0, split + 1),
            year: text.slice(split + 1),
            from: pct(spectrumAt(from)),
            width: pct(spectrumAt(to) - spectrumAt(from)),
            clip: `inset(0 ${pct(1 - spectrumAt(to))} 0 ${pct(spectrumAt(from))} round 5px)`,
            at: onTrack(PLACE[id] / PLACE.webb),
            parts: text.split(/(,\s*|\s+und\s+|\s+and\s+)/).map((p, k) => ({ text: p, agency: k % 2 === 0 })),
          };
        }),
      };
    });
  });
}
