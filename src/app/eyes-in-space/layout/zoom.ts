import { Size } from './fit';

/**
 * How far a picture is zoomed and moved, applied as `translate(x, y) scale(scale)` with the origin in the middle of the
 * fitted picture. x and y are CSS px; at scale 1 the picture is whole and cannot move.
 */
export interface ZoomState {
  readonly scale: number;
  readonly x: number;
  readonly y: number;
}

export const WHOLE: ZoomState = { scale: 1, x: 0, y: 0 };
export const MAX_SCALE = 4;
/** One press of plus or minus. */
export const KEY_ZOOM_FACTOR = 1.5;
/** Where a double tap zooms to. */
export const DOUBLE_TAP_SCALE = 2.5;
/** One arrow key moves a zoomed picture by this share of the fitted picture. */
export const PAN_STEP = 0.1;
/** Above this scale the largest file is loaded. */
export const LARGE_FILE_SCALE = 1.5;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const clampScale = (scale: number) => clamp(scale, 1, MAX_SCALE);

/** Keeps the picture's edges from moving inside its fitted box. */
export function clampPan(state: ZoomState, box: Size): ZoomState {
  const scale = clampScale(state.scale);
  const maxX = ((scale - 1) * box.width) / 2;
  const maxY = ((scale - 1) * box.height) / 2;
  // `+ 0` turns −0 into 0, so that a whole picture is always exactly WHOLE.
  return { scale, x: clamp(state.x, -maxX, maxX) + 0, y: clamp(state.y, -maxY, maxY) + 0 };
}

/**
 * Zooms by a factor about a point, given relative to the middle of the fitted picture, so that the point stays where it is
 * on the screen (as far as the edges allow).
 */
export function zoomAt(state: ZoomState, factor: number, point: { x: number; y: number }, box: Size): ZoomState {
  const scale = clampScale(state.scale * factor);
  const ratio = scale / state.scale;
  return clampPan({ scale, x: point.x - (point.x - state.x) * ratio, y: point.y - (point.y - state.y) * ratio }, box);
}

/** Moves a zoomed picture by dx, dy CSS px. */
export function panBy(state: ZoomState, dx: number, dy: number, box: Size): ZoomState {
  return clampPan({ ...state, x: state.x + dx, y: state.y + dy }, box);
}

export const isZoomed = (state: ZoomState) => state.scale > 1.001;
