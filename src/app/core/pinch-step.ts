import { DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';

/**
 * How far two fingers must spread apart or move together, as a factor of their starting distance,
 * before the pinch counts as one step.
 */
export const PINCH_STEP_RATIO = 1.25;
/** Wheel delta a trackpad pinch must add up to before it counts as one step. */
export const WHEEL_PINCH_DELTA = 40;
/** Quiet time after the last event of a trackpad pinch that ends the gesture. */
export const WHEEL_PINCH_END_MS = 250;

/**
 * A trackpad pinch, which browsers report as wheel events with the Ctrl key: one step per gesture,
 * +1 when the fingers spread apart (wheel up), −1 when they move together.
 */
export class WheelPinch {
  private sum = 0;
  private stepped = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly step: (direction: 1 | -1) => void) {}

  /** Handles a Ctrl-wheel event and returns true; returns false for any other wheel event. */
  handle(event: WheelEvent): boolean {
    if (!event.ctrlKey) {
      return false;
    }
    event.preventDefault();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.reset(), WHEEL_PINCH_END_MS);
    if (this.stepped) {
      return true;
    }
    this.sum -= event.deltaY;
    if (Math.abs(this.sum) >= WHEEL_PINCH_DELTA) {
      this.stepped = true;
      this.step(this.sum > 0 ? 1 : -1);
    }
    return true;
  }

  dispose(): void {
    clearTimeout(this.timer);
  }

  private reset(): void {
    this.sum = 0;
    this.stepped = false;
  }
}

/**
 * Follows a two-finger pinch on the element (touch screen or trackpad) continuously: `pinchBy` reports how many
 * CSS pixels the fingers moved apart (positive) or together (negative) since the last event, `pinchEnd` when the
 * gesture ends. A trackpad pinch (Ctrl + wheel) reports its wheel delta the same way.
 *
 * One finger must scroll the page as freely as anywhere else. So the element only listens passively, outside
 * Angular's change detection, and takes over (blocking the page's scrolling and zooming) only while two fingers
 * are down.
 */
@Directive({
  selector: '[appPinch]',
  host: { style: 'touch-action: pan-y' },
})
export class Pinch {
  /** Change of the distance between the fingers since the last event, in CSS pixels (positive: apart). */
  readonly pinchBy = output<number>();
  /** The pinch has ended (fingers lifted, or the trackpad has been quiet for a moment). */
  readonly pinchEnd = output<void>();

  private last = 0;
  private wheelTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const passive = { passive: true };
    // Only while two fingers are down: may stop the page from scrolling or zooming under the pinch.
    const onPinchMove = (event: TouchEvent) => this.onMove(event);
    const onStart = (event: TouchEvent) => {
      if (event.touches.length === 2) {
        this.last = touchDistance(event.touches);
        el.addEventListener('touchmove', onPinchMove, { passive: false });
      }
    };
    const onEnd = (event: TouchEvent) => {
      if (event.touches.length < 2 && this.last > 0) {
        this.last = 0;
        el.removeEventListener('touchmove', onPinchMove);
        this.pinchEnd.emit();
      }
    };
    // Not passive: a trackpad pinch must not zoom the page. Plain wheel events are left alone.
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) {
        return;
      }
      event.preventDefault();
      this.pinchBy.emit(-event.deltaY);
      clearTimeout(this.wheelTimer);
      this.wheelTimer = setTimeout(() => this.pinchEnd.emit(), WHEEL_PINCH_END_MS);
    };
    el.addEventListener('touchstart', onStart, passive);
    el.addEventListener('touchend', onEnd, passive);
    el.addEventListener('touchcancel', onEnd, passive);
    el.addEventListener('wheel', onWheel, { passive: false });
    inject(DestroyRef).onDestroy(() => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchmove', onPinchMove);
      el.removeEventListener('touchend', onEnd);
      el.removeEventListener('touchcancel', onEnd);
      el.removeEventListener('wheel', onWheel);
      clearTimeout(this.wheelTimer);
    });
  }

  private onMove(event: TouchEvent): void {
    if (event.touches.length !== 2 || this.last <= 0) {
      return;
    }
    if (event.cancelable) {
      event.preventDefault();
    }
    const distance = touchDistance(event.touches);
    if (distance > 0 && distance !== this.last) {
      this.pinchBy.emit(distance - this.last);
      this.last = distance;
    }
  }
}

function touchDistance(touches: TouchList): number {
  const a = touches[0];
  const b = touches[1];
  return a && b ? Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) : 0;
}
