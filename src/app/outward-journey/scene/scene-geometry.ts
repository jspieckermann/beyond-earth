import { Injectable, computed, inject, signal } from '@angular/core';
import { LayoutMode } from '../../core/layout-mode';
import { STAGE_OFFSETS } from '../data/stages';
import { Point, Rect, STAGE_COUNT, earthOffsetAt, placeMarker } from '../engine/zoom-math';
import { ZoomState } from '../engine/zoom-state';

/** Width of the phone design the layers are drawn for, in base units. */
export const BASE_WIDTH = 390;
/** Top of the scale bar on phones, and its full height (the stage buttons plus spacing). */
export const SCALE_BAR_TOP = 72;
export const SCALE_BAR_FULL = STAGE_COUNT * 44 + 24;
/** Gap between the stage texts and the bottom edge on phones (stage-text.css). */
export const STAGE_TEXT_BOTTOM = 26;

/**
 * Screen geometry of one journey: viewport size, the base unit layers are drawn in,
 * the focus point and where the Earth is right now. Provided per journey component.
 */
@Injectable()
export class SceneGeometry {
  private readonly zoom = inject(ZoomState);
  private readonly layout = inject(LayoutMode).layout;
  private readonly size = signal({ width: BASE_WIDTH, height: 844 });

  readonly viewport = this.size.asReadonly();
  readonly wide = computed(() => this.layout() !== 'phone');

  /** Pixels per base unit: the phone design scaled to the viewport. */
  readonly unit = computed(() => {
    const { width, height } = this.size();
    return Math.max(0.8, Math.min(2, Math.min(width / BASE_WIDTH, height / 760)));
  });

  /** The point the view zooms around (the Earth at the first stages). */
  readonly focus = computed<Point>(() => {
    const { width, height } = this.size();
    return this.wide() ? { x: width * 0.58, y: height * 0.45 } : { x: width * 0.5, y: height * 0.39 };
  });

  /** The Earth's position on screen at the current zoom. */
  readonly earth = computed<Point>(() => {
    const offset = earthOffsetAt(this.zoom.z(), STAGE_OFFSETS);
    const u = this.unit();
    const f = this.focus();
    return { x: f.x + offset.x * u, y: f.y + offset.y * u };
  });

  /** Area the Earth marker may use: away from the edges, the stage texts and the scale bar. */
  readonly markerArea = computed<Rect>(() => {
    const { width, height } = this.size();
    if (this.wide()) {
      return { left: width * 0.42, top: 110, right: width - 190, bottom: height - 120 };
    }
    const textTop = this.textTop() ?? height - 300;
    return { left: 22, top: 120, right: width - 150, bottom: Math.max(140, Math.min(textTop - 28, 520)) };
  });

  readonly marker = computed(() => placeMarker(this.earth(), this.size(), this.markerArea()));

  /**
   * Height of the tallest stage text at this width, whichever stage is showing. The scale bar ends
   * above it, so it keeps its height through the whole journey instead of changing with the length of
   * each stage's text.
   */
  private readonly textHeight = signal<number | null>(null);

  /** Top edge of the tallest stage text, in pixels from the top of the journey. */
  readonly textTop = computed(() => {
    const height = this.textHeight();
    return height === null ? null : this.size().height - STAGE_TEXT_BOTTOM - height;
  });

  /** Height of the scale bar: on phones it ends above the stage texts. */
  readonly scaleBarHeight = computed(() => {
    if (this.wide()) {
      return null;
    }
    const top = this.textTop() ?? this.size().height - 300;
    return Math.max(160, Math.min(SCALE_BAR_FULL, top - SCALE_BAR_TOP - 12));
  });

  /**
   * True on phones: there the stages are listed behind "Stufen", leaving the picture free. Tablets and
   * desktops show the full bar with every stage's name.
   */
  readonly compactScaleBar = computed(() => !this.wide());

  /** The stage texts report the height of the tallest of them. */
  reportTextHeight(height: number): void {
    this.textHeight.set(height);
  }

  /** The journey's size. */
  resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }
    const { width: w, height: h } = this.size();
    if (w !== width || h !== height) {
      this.size.set({ width, height });
    }
  }
}
