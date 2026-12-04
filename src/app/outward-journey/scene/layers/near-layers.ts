import { Component, computed, inject } from '@angular/core';
import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { BELT_RADIUS, ORBIT_RADII, Planet, SUN_OFFSET, planets } from '../../data/planets';
import { JourneyUi } from '../../journey-ui';
import { SceneGeometry } from '../scene-geometry';
import { EarthGlobe } from './earth-globe';
import { BodyGlobe, SunDirection, sunFrom } from './body-globe';

/** Stage 1: the whole Earth with its day and night sides as they are right now. */
@Component({
  selector: 'app-earth-layer',
  imports: [EarthGlobe],
  template: `<app-earth-globe class="globe" [radius]="160" [spin]="true" />`,
  styles: `.globe { position: absolute; left: -160px; top: -160px; }`,
})
export class EarthLayer {}

/** Earth radius in the Earth–Moon layer; everything there is drawn at true ratio. */
export const EARTH_R = 3.2;
/** One base unit in km at this layer (Earth diameter 12,742 km). */
const KM_PER_UNIT = 12_742 / (2 * EARTH_R);
const MOON_DISTANCE = 384_400 / KM_PER_UNIT;
const MOON_ANGLE = -143;
/** The seven other planets, Mercury to Neptune without the Earth, in km. */
const GAP_PLANETS = [
  { name: 'Merkur', d: 4_879, c: '#b7aea4' },
  { name: 'Venus', d: 12_104, c: '#e9cf96' },
  { name: 'Mars', d: 6_779, c: '#d06a3a' },
  { name: 'Jupiter', d: 139_820, c: '#d8b48a' },
  { name: 'Saturn', d: 116_460, c: '#e6d29e' },
  { name: 'Uranus', d: 50_724, c: '#9fd6dd' },
  { name: 'Neptun', d: 49_244, c: '#5f86e0' },
];

/**
 * Radius the Earth is drawn with here, so it shows as a sphere: larger than to scale ("gut zwölfmal",
 * 12.5 ×). The Moon keeps the true ratio to it (1.737 km : 6.371 km). For "Planeten in die Lücke" both shrink
 * to their true size.
 */
export const EARTH_VIEW_R = 40;
export const MOON_VIEW_R = (EARTH_VIEW_R * 1_737.4) / 6_371;
/** Scale that brings both spheres back to their true size. */
export const TRUE_SIZE = EARTH_R / EARTH_VIEW_R;
/** Side of the Moon's selectable area: a comfortable target, and never smaller than the sphere with a margin. */
export const MOON_HIT = Math.max(28, Math.ceil(MOON_VIEW_R * 2 + 4));
/** Where the Moon's name starts, from the left edge of its selectable area: just beyond the sphere. */
export const MOON_LABEL_LEFT = MOON_HIT / 2 + MOON_VIEW_R + 4;
const MOON_POS = {
  x: Math.cos((MOON_ANGLE * Math.PI) / 180) * MOON_DISTANCE,
  y: Math.sin((MOON_ANGLE * Math.PI) / 180) * MOON_DISTANCE,
};

/**
 * Stage 2: Earth and Moon as spheres at their true distance; the spheres are drawn larger than to scale,
 * until the planets glide into the gap. In free exploration, Earth and Moon can be selected.
 */
@Component({
  selector: 'app-earth-moon-layer',
  imports: [EarthGlobe, BodyGlobe],
  template: `
    <div class="orbit" aria-hidden="true" [style.width.px]="moonDistance * 2" [style.height.px]="moonDistance * 2"
      [style.left.px]="-moonDistance" [style.top.px]="-moonDistance"></div>
    <div class="axis" aria-hidden="true" [style.transform]="'rotate(' + angle + 'deg)'">
      @for (p of gap; track p.name) {
        <span class="gap-planet" [class.in]="ui.planetsInGap()"
          [style.width.px]="p.size" [style.height.px]="p.size" [style.left.px]="p.left" [style.top.px]="-p.size / 2"
          [style.background]="p.c" [style.transition-delay.ms]="ui.planetsInGap() ? $index * 350 : 0"></span>
      }
    </div>
    <!-- The names belong to the buttons, so they can be clicked too. -->
    <button type="button" class="hit earth-hit" [attr.aria-label]="ui.text().earth.view" (click)="ui.planet.set('erde')"
      [style.width.px]="earthR * 2" [style.height.px]="earthR * 2" [style.left.px]="-earthR" [style.top.px]="-earthR">
      <app-earth-globe class="sphere" [class.true-size]="ui.planetsInGap()" [radius]="earthR" />
      <span class="lbl earth-lbl" aria-hidden="true" [class.near]="ui.planetsInGap()">{{ ui.text().earth.name }}</span>
    </button>
    <button type="button" class="hit moon-hit" [attr.aria-label]="ui.text().scene.view(ui.bodyName('mond'))" (click)="ui.planet.set('mond')"
      [style.width.px]="moonHit" [style.height.px]="moonHit" [style.left.px]="moon.x - moonHit / 2" [style.top.px]="moon.y - moonHit / 2">
      <app-body-globe class="sphere" [class.true-size]="ui.planetsInGap()" texture="mond" [radius]="moonR" [loadFrom]="moonLoadFrom" />
      <span class="lbl moon-lbl" aria-hidden="true" [style.left.px]="moonLabelLeft">{{ ui.bodyName('mond') }}</span>
    </button>
  `,
  styles: `
    :host, .axis { position: absolute; left: 0; top: 0; }
    .orbit { position: absolute; border-radius: 50%; border: 1px dashed rgb(236 232 221 / 0.2); }
    .hit { position: absolute; padding: 0; border: 0; border-radius: 50%; background: transparent; display: grid; place-items: center; cursor: pointer; font-family: inherit; }
    .hit:focus-visible { outline: 2px solid #f3d9a4; outline-offset: 2px; }
    .sphere { transition: transform 0.6s ease; }
    .sphere.alone { position: absolute; }
    .sphere.true-size { transform: scale(${TRUE_SIZE}); }
    .gap-planet { position: absolute; border-radius: 50%; opacity: 0; transform: translateY(40px); transition: opacity 0.6s ease, transform 0.6s ease; }
    .gap-planet.in { opacity: 1; transform: none; }
    .lbl { position: absolute; font-size: 11px; color: #c3c6d6; white-space: nowrap; opacity: var(--lo, 1); transition: transform 0.6s ease; }
    /* The Earth's name sits centred below the sphere, clear of the scale bar of phones; with the planets in the gap it moves up to the shrunken sphere. */
    .earth-lbl { left: 50%; top: 100%; transform: translateX(-50%); }
    .earth-lbl.near { transform: translate(-50%, ${-(EARTH_VIEW_R - EARTH_R)}px); }
    /* Inside the buttons: padded, so the name itself is a comfortable target. */
    .hit .lbl { padding: 4px 2px; cursor: pointer; }
    .moon-lbl { top: -8px; }
    @media (prefers-reduced-motion: reduce) { .gap-planet { transition: opacity 0.2s; transform: none; } .sphere, .lbl { transition: none; } }
  `,
})
export class EarthMoonLayer {
  protected readonly ui = inject(JourneyUi);
  protected readonly earthR = EARTH_VIEW_R;
  protected readonly moonR = MOON_VIEW_R;
  protected readonly moonHit = MOON_HIT;
  protected readonly moonLabelLeft = MOON_LABEL_LEFT;
  /** The Moon's texture loads once the view starts to leave the Earth. */
  protected readonly moonLoadFrom = 0.2;
  protected readonly moon = MOON_POS;
  protected readonly moonDistance = MOON_DISTANCE;
  protected readonly angle = MOON_ANGLE;
  /** Planets lined up side by side from the Earth's edge towards the Moon. */
  protected readonly gap = GAP_PLANETS.reduce<{ name: string; c: string; size: number; left: number }[]>((acc, p) => {
    const size = p.d / KM_PER_UNIT;
    const prev = acc.at(-1);
    const left = prev ? prev.left + prev.size : EARTH_R;
    return [...acc, { name: p.name, c: p.c, size, left }];
  }, []);
  /** Gap between the surfaces of Earth and Moon, in base units. */
  static readonly gapLength = MOON_DISTANCE - EARTH_R - 1737 / KM_PER_UNIT;
}

/** Where a planet is drawn in the solar system layer and where its name goes, relative to its selectable area. */
export interface PlanetLayout {
  /** Drawn diameter of the sphere. */
  readonly size: number;
  /** Side of the square selectable area, centred on the planet. */
  readonly hit: number;
  /** Half the drawn width, with Saturn's rings; the name starts beyond it. */
  readonly halfWidth: number;
  readonly labelBelow: boolean;
  /** Top left corner of the name, from the top left corner of the selectable area. */
  readonly labelLeft: number;
  readonly labelTop: number;
}

interface PlanetView extends Planet, PlanetLayout {
  readonly selectable: boolean;
  /** Where the Sun stands as seen from the planet, for its lit side. */
  readonly sunSide: SunDirection;
}

/** The planets are drawn this many times their size in the data (the picture's original proportions). */
export const PLANET_SCALE = 2;
/** Width of Saturn's rings in planet diameters. */
export const SATURN_RINGS = 2.3;
/** Radius the Sun is drawn with: one and a half times the earlier 9, so it stays clear of Mercury. */
export const SUN_R = 13.5;
/** Side of the Sun's selectable area: a comfortable target, and never smaller than the sphere with a margin. */
export const SUN_HIT = Math.max(24, 2 * SUN_R + 4);
/** Smallest side of a selectable area. */
const MIN_HIT = 28;

/** Layout of a planet: sphere twice its size in the data, selectable area and name derived from it. */
export function planetLayout(planet: Pick<Planet, 'id' | 'orbit'>): PlanetLayout {
  const size = planet.orbit.size * PLANET_SCALE;
  const hit = Math.max(MIN_HIT, size + 4);
  const halfWidth = planet.id === 'saturn' ? (size * SATURN_RINGS) / 2 : size / 2;
  // Beside these two, the name would run under the scale bar or the distance readout of phones.
  const labelBelow = planet.id === 'jupiter' || planet.id === 'neptun';
  return {
    size,
    hit,
    halfWidth,
    labelBelow,
    labelLeft: labelBelow ? hit / 2 : hit / 2 + halfWidth + 3,
    // Beside the planet the name keeps its height relative to the planet's centre.
    labelTop: labelBelow ? hit / 2 + size / 2 : hit / 2 - 16,
  };
}

/** Voyager 1 just outside Neptune's orbit, in base units from the Earth. */
export const VOYAGER_POSITION = { x: -21, y: -267 } as const;
/** Side of the picture of Voyager 1: twice the earlier 18. */
export const VOYAGER_SIZE = 36;
/** Side of Voyager's selectable area. */
export const VOYAGER_HIT = Math.max(MIN_HIT, VOYAGER_SIZE + 4);
/** Top of Voyager's name, from the top edge of its selectable area: centred below the picture, clear of the scale bar. */
export const VOYAGER_LABEL_TOP = VOYAGER_HIT / 2 + VOYAGER_SIZE / 2;
/**
 * Highest screen position (px) of the centre of the earlier, 18 units large picture of Voyager 1 at rest: below the
 * header, so it can always be selected. The larger picture keeps the earlier top edge.
 */
export const VOYAGER_SAFE_TOP = 84;
const VOYAGER_EARLIER_SIZE = 18;

/** Voyager's vertical position in base units: above Neptune's orbit, but its picture never under the header. */
export function voyagerY(focusY: number, unit: number): number {
  const highest = VOYAGER_SAFE_TOP + ((VOYAGER_SIZE - VOYAGER_EARLIER_SIZE) / 2) * unit;
  return Math.max(VOYAGER_POSITION.y, (highest - focusY) / unit);
}

/** Stage 3: the Sun and the orbits of all eight planets; the Sun, the planets and Voyager 1 can be selected. */
@Component({
  selector: 'app-solar-system-layer',
  imports: [NgOptimizedImage, NgTemplateOutlet, BodyGlobe],
  template: `
    @for (r of orbits; track r) {
      <div class="orbit-ring" [class.home]="r === earthOrbit" aria-hidden="true"
        [style.left.px]="sun.x - r" [style.top.px]="sun.y - r" [style.width.px]="r * 2" [style.height.px]="r * 2"></div>
    }
    <div class="orbit-ring belt" aria-hidden="true" [style.left.px]="sun.x - belt" [style.top.px]="sun.y - belt"
      [style.width.px]="belt * 2" [style.height.px]="belt * 2"></div>
    <!-- The Sun as a glowing sphere with its real surface, like the planets around it. -->
    <app-body-globe class="sun" aria-hidden="true" texture="sonne" [radius]="sunR" color="#ffb347" [emissive]="true" [loadFrom]="loadFrom"
      [style.left.px]="sun.x - sunR" [style.top.px]="sun.y - sunR" />
    <button type="button" class="planet" [attr.aria-label]="ui.text().scene.view(ui.bodyName('sonne'))" (click)="ui.planet.set('sonne')"
      [style.left.px]="sun.x - sunHit / 2" [style.top.px]="sun.y - sunHit / 2" [style.width.px]="sunHit" [style.height.px]="sunHit"></button>
    @for (p of planets(); track p.id) {
      @if (p.selectable) {
        <button type="button" class="planet" [attr.aria-label]="ui.text().scene.view(p.name)" (click)="select(p)"
          [style.left.px]="p.orbit.x - p.hit / 2" [style.top.px]="p.orbit.y - p.hit / 2" [style.width.px]="p.hit" [style.height.px]="p.hit">
          <ng-container *ngTemplateOutlet="sphere; context: { $implicit: p }" />
          <!-- Beside the planet (and its rings); Jupiter's and Neptune's below it, clear of the scale bar and readout of phones. -->
          <span class="lbl" [class.below]="p.labelBelow" aria-hidden="true" [style.left.px]="p.labelLeft" [style.top.px]="p.labelTop">{{ p.name }}</span>
        </button>
      } @else {
        <span class="placed" aria-hidden="true" [style.left.px]="p.orbit.x" [style.top.px]="p.orbit.y">
          <ng-container *ngTemplateOutlet="sphere; context: { $implicit: p }" />
        </span>
        <span class="lbl" [class.below]="p.labelBelow" aria-hidden="true"
          [style.left.px]="p.orbit.x - p.hit / 2 + p.labelLeft" [style.top.px]="p.orbit.y - p.hit / 2 + p.labelTop">{{ p.name }}</span>
      }
    }
    <!-- A planet as a sphere with its real surface, lit from the Sun; Saturn with its rings. -->
    <ng-template #sphere let-p>
      <app-body-globe class="body" [texture]="p.id" [radius]="p.size / 2" [color]="p.orbit.color" [sun]="p.sunSide" [loadFrom]="loadFrom" />
      @if (p.id === 'saturn') {
        <span class="rings" [style.width.px]="p.size * rings" [style.height.px]="p.size * 0.62"></span>
      }
    </ng-template>
    <div class="voyager" aria-hidden="true" [style.left.px]="voyager().x - voyagerSize / 2" [style.top.px]="voyager().y - voyagerSize / 2"
      [style.width.px]="voyagerSize" [style.height.px]="voyagerSize">
      <img ngSrc="journey/img/voyager-120.webp" width="120" height="99" alt="" />
    </div>
    <button type="button" class="planet" [attr.aria-label]="ui.text().scene.view('Voyager 1')" (click)="ui.planet.set('voyager')"
      [style.left.px]="voyager().x - voyagerHit / 2" [style.top.px]="voyager().y - voyagerHit / 2" [style.width.px]="voyagerHit" [style.height.px]="voyagerHit">
      <span class="lbl below" aria-hidden="true" [style.left.px]="voyagerHit / 2" [style.top.px]="voyagerLabelTop">Voyager 1</span>
    </button>
  `,
  styles: `
    :host { position: absolute; left: 0; top: 0; }
    .orbit-ring { position: absolute; box-sizing: border-box; border-radius: 50%; border: 1px solid rgb(236 232 221 / 0.2); }
    .orbit-ring.home { border-color: rgb(143 194 255 / 0.5); }
    .orbit-ring.belt { border: 5px dotted rgb(200 190 170 / 0.16); }
    .voyager { position: absolute; border-radius: 50%; overflow: hidden; }
    .voyager img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .sun { position: absolute; border-radius: 50%; box-shadow: 0 0 33px 12px rgb(255 180 80 / 0.45); }
    .planet { position: absolute; padding: 0; border: 0; border-radius: 50%; background: transparent; display: grid; place-items: center; cursor: pointer; }
    /* One cell as large as the selectable area: Saturn's wider rings overflow it on both sides instead of pushing the planet off centre. */
    .planet { font-family: inherit; grid-template: 100% / 100%; }
    .placed { position: absolute; width: 0; height: 0; display: grid; place-items: center; }
    .body { grid-area: 1 / 1; }
    .rings { grid-area: 1 / 1; box-sizing: border-box; border-radius: 50%; border: 1.5px solid rgb(230 214 170 / 0.7); transform: rotate(-18deg); pointer-events: none; }
    /* Inside a button the name is part of the hit area. */
    .planet .lbl { pointer-events: auto; cursor: pointer; padding: 4px 6px 4px 0; margin: -4px 0 0; }
    .lbl.below { transform: translateX(-50%); }
    .planet .lbl.below { padding: 4px 6px; margin: 0; }
    .planet:focus-visible { outline: 2px solid #f3d9a4; outline-offset: 1px; }
    .voyager { mix-blend-mode: screen; }
    .lbl { position: absolute; font-size: 10px; color: #c3c6d6; white-space: nowrap; pointer-events: none; opacity: var(--lo, 1); }
  `,
})
export class SolarSystemLayer {
  protected readonly ui = inject(JourneyUi);
  private readonly geometry = inject(SceneGeometry);
  protected readonly voyager = computed(() => ({
    x: VOYAGER_POSITION.x,
    y: voyagerY(this.geometry.focus().y, this.geometry.unit()),
  }));
  protected readonly sun = SUN_OFFSET;
  protected readonly orbits = ORBIT_RADII;
  protected readonly earthOrbit = ORBIT_RADII[2];
  protected readonly belt = BELT_RADIUS;
  /** The planet textures load once the view leaves Erde und Mond towards the solar system. */
  protected readonly loadFrom = 1.3;
  protected readonly rings = SATURN_RINGS;
  protected readonly sunR = SUN_R;
  protected readonly sunHit = SUN_HIT;
  protected readonly voyagerSize = VOYAGER_SIZE;
  protected readonly voyagerHit = VOYAGER_HIT;
  protected readonly voyagerLabelTop = VOYAGER_LABEL_TOP;
  protected readonly planets = computed<PlanetView[]>(() =>
    planets(this.ui.lang()).map((p) => ({
      ...p,
      ...planetLayout(p),
      selectable: true,
      sunSide: sunFrom(SUN_OFFSET.x - p.orbit.x, SUN_OFFSET.y - p.orbit.y),
    })),
  );

  protected select(planet: Planet): void {
    this.ui.planet.set(planet.id);
    if (planet.id === 'erde') {
      this.ui.earthFlash.update((n) => n + 1);
    }
  }
}
