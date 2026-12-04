import { DestroyRef, Directive, inject } from '@angular/core';
import { PINCH_STEP_RATIO, WheelPinch } from '../../core/pinch-step';
import { ZoomState } from '../engine/zoom-state';

export { PINCH_STEP_RATIO };

/** Stages per wheel delta unit. */
export const WHEEL_RATE = 0.0025;
/** Stages per pixel of vertical drag (dragging up zooms out). */
export const DRAG_RATE = 0.008;
/** Quiet time after the last wheel event that counts as letting go. */
export const WHEEL_RELEASE_MS = 240;

/**
 * Which way a key press moves the journey: +1 out, −1 in, or null for keys it does not handle.
 * Keys typed into fields, and arrow keys on a rotatable planet, are left alone.
 */
export function keyIntent(event: KeyboardEvent): 1 | -1 | null {
  const target = event.target;
  if (target instanceof HTMLElement && (target.closest('input, textarea, select, [contenteditable="true"]') || target.closest('[data-rotatable]'))) {
    return null;
  }
  if (event.altKey || event.ctrlKey || event.metaKey) {
    return null;
  }
  switch (event.key) {
    case 'ArrowUp':
    case 'PageDown':
    case '+':
      return 1;
    case 'ArrowDown':
    case 'PageUp':
    case '-':
    case '−':
      return -1;
    default:
      return null;
  }
}

/**
 * Turns wheel and one-finger drag on the scene into stepless zoom, and snaps to the nearest stage
 * when the user lets go. A two-finger pinch moves exactly one stage per gesture: spreading the
 * fingers goes one stage up, moving them together one stage down; a trackpad pinch (Ctrl + wheel) does the same.
 */
@Directive({
  selector: '[appZoomInput]',
  host: {
    '(wheel)': 'onWheel($event)',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerEnd($event)',
    '(pointercancel)': 'onPointerEnd($event)',
  },
})
export class ZoomInput {
  private readonly zoom = inject(ZoomState);
  private readonly pointers = new Map<number, { x: number; y: number }>();
  /** Finger distance when the pinch began, or 0 while fewer than two fingers are down. */
  private pinchStart = 0;
  /** True from the second finger until all fingers are up: one finger left over must not drag. */
  private pinching = false;
  /** True once this pinch has taken its one step. */
  private pinchStepped = false;
  private wheelTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly wheelPinch = new WheelPinch((direction) => this.zoom.step(direction));

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.wheelTimer);
      this.wheelPinch.dispose();
    });
  }

  onWheel(event: WheelEvent): void {
    if (this.wheelPinch.handle(event)) {
      return;
    }
    event.preventDefault();
    const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    this.zoom.nudge(delta * WHEEL_RATE);
    clearTimeout(this.wheelTimer);
    this.wheelTimer = setTimeout(() => this.zoom.release(), WHEEL_RELEASE_MS);
  }

  onPointerDown(event: PointerEvent): void {
    if (event.target instanceof Element && event.target.closest('button, a, input')) {
      return;
    }
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (event.currentTarget instanceof Element && 'setPointerCapture' in event.currentTarget) {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic events in tests have no active pointer to capture.
      }
    }
    if (this.pointers.size >= 2) {
      // A second finger turns the touch into a pinch; a flight it started keeps going.
      this.pinching = true;
      this.pinchStart = this.currentPinchDistance();
      if (!this.pinchStepped) {
        this.zoom.stop();
      }
      return;
    }
    this.zoom.stop();
  }

  onPointerMove(event: PointerEvent): void {
    const previous = this.pointers.get(event.pointerId);
    if (!previous) {
      return;
    }
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pinching) {
      this.onPinchMove();
      return;
    }
    const dy = previous.y - event.clientY;
    this.zoom.nudge(dy * DRAG_RATE);
  }

  onPointerEnd(event: PointerEvent): void {
    if (!this.pointers.delete(event.pointerId)) {
      return;
    }
    this.pinchStart = this.currentPinchDistance();
    if (this.pointers.size === 0) {
      const stepped = this.pinchStepped;
      this.pinching = false;
      this.pinchStepped = false;
      if (!stepped) {
        this.zoom.release();
      }
    }
  }

  /** One step as soon as the fingers have spread apart or come together far enough; then nothing until they lift. */
  private onPinchMove(): void {
    const distance = this.currentPinchDistance();
    if (this.pinchStepped || this.pinchStart <= 0 || distance <= 0) {
      return;
    }
    const ratio = distance / this.pinchStart;
    if (ratio >= PINCH_STEP_RATIO) {
      this.pinchStepped = true;
      this.zoom.step(1);
    } else if (ratio <= 1 / PINCH_STEP_RATIO) {
      this.pinchStepped = true;
      this.zoom.step(-1);
    }
  }

  private currentPinchDistance(): number {
    const [a, b] = [...this.pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }
}
