import { Component, inject } from '@angular/core';
import { BodyId, findBody } from '../../data/planets';
import { JourneyUi } from '../../journey-ui';
import { BodyGlobe } from './body-globe';

const LABEL = 'position: absolute; font-size: 10px; color: #c3c6d6; white-space: nowrap; pointer-events: none; opacity: var(--lo, 1);';

/**
 * Sun position in the star-system layer (base units, relative to the Earth). Far enough left of the Earth that the
 * Sun's sphere stays clear of the Earth marker, which stands at the Earth's place; every star is placed relative to it.
 */
export const STAR_SUN = { x: -23.5, y: -0.5 } as const;
/** Base units per light year: the distances from the Sun are to scale, the directions are simplified. */
export const UNITS_PER_LIGHT_YEAR = 22;
/** Smallest side of a selectable area. */
const MIN_HIT = 24;

/** A star drawn as a glowing sphere: where it is relative to the Sun, how large, and whose surface it shows. */
export interface StarSphere {
  /** The body whose texture, tint and colour the sphere uses (its close-up). */
  readonly body: BodyId;
  /** Position relative to the Sun, base units. */
  readonly dx: number;
  readonly dy: number;
  /** Drawn diameter, base units: graded by size, much larger than to scale. */
  readonly d: number;
  /** Colour of the soft glow around the sphere. */
  readonly glow: string;
  /** A tint of its own, where the sphere has no close-up of its own (Sirius B). */
  readonly tint?: string;
}

/**
 * The Sun and its neighbours. Companions that would overlap their main star (Alpha Centauri B, Luhman 16's second
 * brown dwarf, Sirius B) stand at their main star's distance from the Sun, turned around it until the spheres are 2 units
 * apart (Alpha Centauri B until it lies wholly right of A, so their selectable areas can split the space between them).
 */
export const STAR_SPHERES: readonly StarSphere[] = [
  { body: 'sonne', dx: 0, dy: 0, d: 16, glow: 'rgb(255 200 120 / 0.55)' },
  { body: 'alpha-centauri-a', dx: -55, dy: -78.5, d: 18, glow: 'rgb(255 236 190 / 0.55)' },
  { body: 'alpha-centauri-b', dx: -38, dy: -88, d: 14, glow: 'rgb(255 190 120 / 0.5)' },
  { body: 'proxima', dx: -71.2, dy: -59.8, d: 10, glow: 'rgb(255 100 70 / 0.5)' },
  { body: 'barnard', dx: -129, dy: 22.5, d: 10, glow: 'rgb(255 100 70 / 0.45)' },
  { body: 'luhman-16', dx: -26, dy: -140.5, d: 9, glow: 'rgb(200 90 50 / 0.4)' },
  { body: 'luhman-16', dx: -15.1, dy: -142.1, d: 9, glow: 'rgb(200 90 50 / 0.4)' },
  { body: 'wise-0855', dx: -131.5, dy: 92.5, d: 9, glow: 'rgb(150 70 50 / 0.35)' },
  { body: 'wolf-359', dx: 0, dy: -174, d: 10, glow: 'rgb(255 90 60 / 0.45)' },
  { body: 'lalande-21185', dx: -140.5, dy: -117.5, d: 13, glow: 'rgb(255 120 80 / 0.45)' },
  { body: 'sirius', dx: -79.5, dy: -171.5, d: 23, glow: 'rgb(190 210 255 / 0.6)' },
  { body: 'sirius', dx: -64, dy: -177.9, d: 6.5, glow: 'rgb(220 230 255 / 0.55)', tint: '#ffffff' },
];

/** A selectable body: its hit box (base units) and where its name sits relative to that box. */
export interface Target {
  readonly id: BodyId;
  readonly name: string;
  readonly label: string;
  readonly box: { readonly left: number; readonly top: number; readonly width: number; readonly height: number };
  readonly labelStyle: string;
  readonly big?: boolean;
}

type Box = Target['box'];
/** Where a sphere of the star field stands, relative to the Earth. */
const at = (s: StarSphere) => ({ x: STAR_SUN.x + s.dx, y: STAR_SUN.y + s.dy });
const spheresOf = (id: BodyId) => STAR_SPHERES.filter((s) => s.body === id);
const hitOf = (s: StarSphere) => Math.max(MIN_HIT, s.d + 4);

/** The selectable area of a star: a square around its sphere, or around both spheres of a pair (Luhman 16, Sirius). */
function boxOf(id: BodyId): Box {
  const boxes = spheresOf(id).map((s) => {
    const { x, y } = at(s);
    const hit = hitOf(s);
    return { left: x - hit / 2, top: y - hit / 2, right: x + hit / 2, bottom: y + hit / 2 };
  });
  const left = Math.min(...boxes.map((b) => b.left));
  const top = Math.min(...boxes.map((b) => b.top));
  return { left, top, width: Math.max(...boxes.map((b) => b.right)) - left, height: Math.max(...boxes.map((b) => b.bottom)) - top };
}

/** Name beside the selectable area, right of it, at about the height of the star's centre. */
const right = (box: Box) => `left: 100%; top: ${box.height / 2 - 8}px`;
/** Name centred below the selectable area. */
const below = 'left: 50%; top: 100%; transform: translateX(-50%); margin-top: -2px';

/** Alpha Centauri A and B sit close together: their selectable areas split the space between them. */
function alphaCentauri(): { a: Box; b: Box } {
  const a = boxOf('alpha-centauri-a');
  const b = boxOf('alpha-centauri-b');
  const [sa] = spheresOf('alpha-centauri-a');
  const [sb] = spheresOf('alpha-centauri-b');
  const middle = (at(sa).x + sa.d / 2 + at(sb).x - sb.d / 2) / 2;
  return {
    a: { ...a, width: middle - a.left },
    b: { ...b, left: middle, width: b.left + b.width - middle },
  };
}

function target(id: BodyId, name: string, label: string, box: Box, labelStyle: string, big = false): Target {
  return big ? { id, name, label, box, labelStyle, big } : { id, name, label, box, labelStyle };
}

const AC = alphaCentauri();

export const STAR_TARGETS: readonly Target[] = [
  target('sonne', 'Sonne', 'Sonne', boxOf('sonne'), below),
  target('alpha-centauri-a', 'Alpha Centauri A', 'Alpha Centauri A', AC.a, `right: 100%; top: ${AC.a.height / 2 - 8}px; padding-right: 2px`, true),
  target('alpha-centauri-b', 'Alpha Centauri B', 'B', AC.b, `left: 100%; top: ${AC.b.height / 2 - 12}px`, true),
  target('proxima', 'Proxima Centauri', 'Proxima', boxOf('proxima'), below),
  target('barnard', 'Barnards Pfeilstern', 'Barnards Pfeilstern', boxOf('barnard'), right(boxOf('barnard'))),
  // Below the pair: to the right, the name would run under the scale bar's stage name on narrow phones.
  target('luhman-16', 'Luhman 16', 'Luhman 16', boxOf('luhman-16'), below),
  target('wise-0855', 'WISE 0855-0714', 'WISE 0855-0714', boxOf('wise-0855'), right(boxOf('wise-0855'))),
  target('wolf-359', 'Wolf 359', 'Wolf 359', boxOf('wolf-359'), right(boxOf('wolf-359'))),
  target('lalande-21185', 'Lalande 21185', 'Lalande 21185', boxOf('lalande-21185'), right(boxOf('lalande-21185'))),
  target('sirius', 'Sirius', 'Sirius', boxOf('sirius'), right(boxOf('sirius')), true),
];

/** A sphere ready to draw: its place relative to the Earth and its body's surface. */
interface SphereView {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly texture: string;
  readonly tint: string | null;
  readonly color: string;
  readonly glow: string;
}

const SPHERES: readonly SphereView[] = STAR_SPHERES.map((s) => {
  const body = findBody(s.body);
  const { x, y } = at(s);
  return { x, y, r: s.d / 2, texture: body.texture, tint: s.tint ?? body.tint ?? null, color: body.color, glow: `0 0 ${s.d * 1.4}px ${s.d * 0.35}px ${s.glow}` };
});

/**
 * Stage 4: the Sun and its neighbours up to Sirius, from Alpha Centauri to the faint brown dwarfs, as glowing spheres with
 * their surfaces, much larger than to scale. Distances from the Sun are to scale (a ring marks 5 light years), directions
 * are simplified. In free exploration the Sun and every star system can be selected, like the planets.
 */
@Component({
  selector: 'app-star-system-layer',
  imports: [BodyGlobe],
  template: `
    <svg class="distance-ring" aria-hidden="true" [style.left.px]="sun.x - ring - 1" [style.top.px]="sun.y - ring - 1"
      [attr.width]="ring * 2 + 2" [attr.height]="ring * 2 + 2">
      <circle [attr.cx]="ring + 1" [attr.cy]="ring + 1" [attr.r]="ring" />
    </svg>
    <span class="lbl ring-lbl" aria-hidden="true" [style.left.px]="sun.x - 30" [style.top.px]="sun.y + ring - ringLabelLift">{{ ui.text().scene.ring }}</span>
    @for (s of spheres; track $index) {
      <app-body-globe class="star" aria-hidden="true" [texture]="s.texture" [tint]="s.tint" [color]="s.color" [emissive]="true"
        [radius]="s.r" [loadFrom]="loadFrom" [style.left.px]="s.x - s.r" [style.top.px]="s.y - s.r" [style.box-shadow]="s.glow" />
    }
    @for (t of targets; track t.id) {
      <button type="button" class="hit" [attr.aria-label]="ui.text().scene.view(ui.bodyName(t.id))" (click)="select(t.id)"
        [style.left.px]="t.box.left" [style.top.px]="t.box.top" [style.width.px]="t.box.width" [style.height.px]="t.box.height">
        <span class="lbl" [class.big]="t.big" aria-hidden="true" [style]="t.labelStyle">{{ label(t) }}</span>
      </button>
    }
  `,
  styles: `
    :host { position: absolute; left: 0; top: 0; }
    /* Not ".ring": that is a Tailwind utility. */
    .distance-ring { position: absolute; overflow: visible; }
    .distance-ring circle { fill: none; stroke: rgb(236 232 221 / 0.22); stroke-width: 1; stroke-dasharray: 3 4; }
    .ring-lbl { width: 60px; text-align: center; font-size: 9px; color: #9a9db0; }
    .star { position: absolute; border-radius: 50%; }
    .hit { position: absolute; padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: pointer; font-family: inherit; }
    .hit.static { cursor: inherit; pointer-events: none; }
    .hit:focus-visible { outline: 2px solid #f3d9a4; outline-offset: 1px; }
    .lbl { ${LABEL} }
    .lbl.big { font-size: 11px; }
    /* Inside a button the name is part of the hit area. */
    button.hit .lbl { pointer-events: auto; cursor: pointer; padding-block: 4px; margin-top: -4px; }
  `,
})
export class StarSystemLayer {
  /** The label next to a star: its name in the current language, or a short label that stays the same. */
  protected label(target: Target): string {
    return target.label === target.name ? this.ui.bodyName(target.id) : target.label;
  }

  protected readonly ui = inject(JourneyUi);
  protected readonly sun = STAR_SUN;
  protected readonly ring = 5 * UNITS_PER_LIGHT_YEAR;
  /** The ring's name sits just inside its lowest point, clear of the stage texts on short phones. */
  protected readonly ringLabelLift = 15;
  protected readonly spheres = SPHERES;
  protected readonly targets = STAR_TARGETS;
  /** The star textures load while the view crosses the emptiness towards this stage. */
  protected readonly loadFrom = 2.3;

  protected select(id: BodyId): void {
    this.ui.planet.set(id);
  }
}
