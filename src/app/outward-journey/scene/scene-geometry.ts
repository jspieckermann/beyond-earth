import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { LayoutMode } from '../../core/layout-mode';
import { STAGE_OFFSETS } from '../data/stages';
import { Point, Rect, STAGE_COUNT, earthOffsetAt, placeMarker } from '../engine/zoom-math';
import { ZoomState } from '../engine/zoom-state';
import { ScaleBarMemory } from './scale-bar-memory';

/** Width of the phone design the layers are drawn for, in base units. */
export const BASE_WIDTH = 390;
/** Top of the scale bar on phones, and its full height (the stage buttons plus spacing). */
export const SCALE_BAR_TOP = 72;
export const SCALE_BAR_FULL = STAGE_COUNT * 44 + 24;
/** Gap between the stage texts and the bottom edge on phones (stage-text.css). */
export const STAGE_TEXT_BOTTOM = 26;
/** Gap between the stage texts and the left and right edges on phones (stage-text.css). */
export const STAGE_TEXT_SIDE = 24;

/**
 * Screen geometry of one journey: viewport size, the base unit layers are drawn in,
 * the focus point and where the Earth is right now. Provided per journey component.
 */
@Injectable()
export class SceneGeometry {
  private readonly zoom = inject(ZoomState);
  private readonly layout = inject(LayoutMode).layout;
  private readonly memory = inject(ScaleBarMemory);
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
   * above it, so it keeps one form (full or compact) through the whole journey instead of switching
   * with the length of each stage's text.
   */
  private readonly text = signal<{ height: number; width: number | null } | null>(null);
  private readonly textHeight = computed(() => this.text()?.height ?? null);

  /**
   * The tallest text's height if it was measured at the current width. Right after a rotation the
   * stage texts still report the old width's height for a moment; that one must not decide anything.
   */
  private readonly currentTextHeight = computed(() => {
    const text = this.text();
    if (text === null || (text.width !== null && Math.abs(text.width - (this.size().width - 2 * STAGE_TEXT_SIDE)) >= 1)) {
      return null;
    }
    return text.height;
  });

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

  /** Height of the viewport with the browser's address bar shown (CSS `100svh`), or 0 where unknown. */
  private readonly smallViewport = signal(0);

  /**
   * The height the form of the scale bar is chosen for: the smallest the journey gets at this width.
   * Mobile browsers grow and shrink the viewport when their address bar hides or shows; going by the
   * smallest height keeps the scale bar from flipping while the bar moves.
   */
  private readonly stableHeight = computed(() => {
    const { width, height } = this.size();
    const small = this.smallViewport();
    // Where the browser knows the small viewport, that is it; elsewhere the smallest height seen so far.
    return small > 0 ? Math.min(height, small) : Math.min(height, this.memory.smallestHeight(width) ?? height);
  });

  /**
   * True when the stage buttons do not fit at full touch size (44 px each), even with the address bar
   * shown. Once compact at a width, it stays compact there (also after turning the phone and back);
   * while the stage texts have not been measured at a new width yet, it keeps its form.
   */
  readonly compactScaleBar = linkedSignal<{ wide: boolean; width: number; height: number; text: number | null; measured: boolean }, boolean>({
    source: () => ({
      wide: this.wide(),
      width: this.size().width,
      height: this.stableHeight(),
      text: this.currentTextHeight(),
      measured: this.text() !== null,
    }),
    computation: ({ wide, width, height, text, measured }, previous) => {
      if (wide) {
        return false;
      }
      if (this.memory.wasCompact(width)) {
        return true;
      }
      if (text === null && measured && previous !== undefined) {
        return previous.value;
      }
      const top = text === null ? height - 300 : height - STAGE_TEXT_BOTTOM - text;
      return Math.max(160, Math.min(SCALE_BAR_FULL, top - SCALE_BAR_TOP - 12)) < STAGE_COUNT * 44;
    },
  });

  /**
   * The stage texts report the height of the tallest of them, and the width of the box they were
   * measured in (null when unknown).
   */
  reportTextHeight(height: number, width: number | null = null): void {
    this.text.set({ height, width });
    this.remember();
  }

  /** The journey's size, and the height of the viewport with the address bar shown (0 when unknown). */
  resize(width: number, height: number, smallViewportHeight = 0): void {
    if (width <= 0 || height <= 0) {
      return;
    }
    this.memory.noteHeight(width, height);
    this.smallViewport.set(smallViewportHeight);
    const { width: w, height: h } = this.size();
    if (w !== width || h !== height) {
      this.size.set({ width, height });
    }
    this.remember();
  }

  private remember(): void {
    if (!this.wide() && this.currentTextHeight() !== null && this.compactScaleBar()) {
      this.memory.noteCompact(this.size().width);
    }
  }
}
