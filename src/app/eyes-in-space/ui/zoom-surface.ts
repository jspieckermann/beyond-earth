import { Directive, ElementRef, inject, input, model, output } from '@angular/core';
import { Box } from '../layout/fit';
import { DOUBLE_TAP_SCALE, WHOLE, isZoomed, panBy, zoomAt } from '../layout/zoom';

/** A one-finger move shorter than this stays a tap. */
export const TAP_SLOP = 10;
/** A horizontal swipe at least this long pages. */
export const SWIPE_DISTANCE = 50;
/** Two taps within this time make a double tap. */
export const DOUBLE_TAP_TIME = 350;
/** How fast the plain mouse wheel zooms, per pixel of wheel delta. */
const WHEEL_RATE = 0.0015;
/** How fast a trackpad pinch (Ctrl + wheel) zooms, per pixel of wheel delta: it follows the fingers. */
const PINCH_RATE = 0.01;

interface Point {
  readonly x: number;
  readonly y: number;
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const middle = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/**
 * The gestures on a picture of Modul F, with Pointer Events: two fingers pinch, one finger moves a zoomed picture or swipes
 * a whole one to page, and a double tap zooms to 2.5× or back. A single tap does nothing. The mouse wheel and a trackpad
 * pinch (Ctrl + wheel) zoom about the pointer, following it.
 * Controls inside the surface keep their own clicks. Fingers on the text of a picture (`data-no-tap`) pinch and swipe
 * as anywhere else, but a double tap there does not zoom.
 */
@Directive({
  selector: '[appZoomSurface]',
  host: {
    style: 'touch-action: none',
    '(pointerdown)': 'down($event)',
    '(pointermove)': 'move($event)',
    '(pointerup)': 'up($event)',
    '(pointercancel)': 'cancel($event)',
    '(wheel)': 'wheel($event)',
    // Safari zooms the page with its own gesture events; the picture zooms instead.
    '(gesturestart)': '$event.preventDefault()',
    '(gesturechange)': '$event.preventDefault()',
  },
})
export class ZoomSurface {
  /** The fitted picture, in px from the surface's top left. */
  readonly box = input.required<Box>();
  readonly zoom = model(WHOLE);
  /** A swipe of a whole picture: 1 to the next picture, −1 to the previous one. */
  readonly swipe = output<1 | -1>();

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly pointers = new Map<number, Point>();
  private start: Point | null = null;
  private moved = false;
  /** The gesture used two fingers, so it ends as neither tap nor swipe. */
  private multi = false;
  private zoomedAtStart = false;
  /** The gesture started where a double tap does nothing, such as the text. */
  private tapless = false;
  private lastPinch = 0;
  private lastTap: { at: number; point: Point } | null = null;

  protected down(event: PointerEvent): void {
    if (this.isControl(event.target) || event.button > 0) {
      return;
    }
    this.el.setPointerCapture?.(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pointers.size === 1) {
      this.start = { x: event.clientX, y: event.clientY };
      this.moved = false;
      this.multi = false;
      this.zoomedAtStart = isZoomed(this.zoom());
      this.tapless = event.target instanceof Element && event.target.closest('[data-no-tap]') !== null;
    } else if (this.pointers.size === 2) {
      this.multi = true;
      const [a, b] = [...this.pointers.values()];
      this.lastPinch = distance(a, b);
    }
  }

  protected move(event: PointerEvent): void {
    const previous = this.pointers.get(event.pointerId);
    if (!previous) {
      return;
    }
    const point = { x: event.clientX, y: event.clientY };
    if (this.pointers.size >= 2) {
      const [a0, b0] = [...this.pointers.values()];
      const before = middle(a0, b0);
      this.pointers.set(event.pointerId, point);
      const [a, b] = [...this.pointers.values()];
      const now = distance(a, b);
      const mid = middle(a, b);
      if (this.lastPinch > 0 && now > 0) {
        const zoomed = zoomAt(this.zoom(), now / this.lastPinch, this.relative(mid), this.box());
        this.zoom.set(panBy(zoomed, mid.x - before.x, mid.y - before.y, this.box()));
      }
      this.lastPinch = now;
      return;
    }
    this.pointers.set(event.pointerId, point);
    if (this.start && distance(point, this.start) > TAP_SLOP) {
      this.moved = true;
    }
    if (isZoomed(this.zoom())) {
      this.zoom.set(panBy(this.zoom(), point.x - previous.x, point.y - previous.y, this.box()));
    }
  }

  protected up(event: PointerEvent): void {
    if (!this.pointers.delete(event.pointerId)) {
      return;
    }
    if (this.pointers.size > 0) {
      this.lastPinch = 0;
      return;
    }
    const start = this.start;
    this.start = null;
    if (this.multi || !start) {
      return;
    }
    const end = { x: event.clientX, y: event.clientY };
    if (!this.moved) {
      if (!this.tapless) {
        this.tapAt(end);
      }
      return;
    }
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    if (!this.zoomedAtStart && Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
      this.swipe.emit(dx < 0 ? 1 : -1);
    }
  }

  protected cancel(event: PointerEvent): void {
    this.pointers.delete(event.pointerId);
    if (this.pointers.size === 0) {
      this.start = null;
    }
  }

  protected wheel(event: WheelEvent): void {
    // The plain wheel over the text scrolls it, should it be long; a pinch zooms the picture wherever it is.
    if (this.isControl(event.target) || (!event.ctrlKey && event.target instanceof Element && event.target.closest('[data-no-tap]'))) {
      return;
    }
    event.preventDefault();
    const rate = event.ctrlKey ? PINCH_RATE : WHEEL_RATE;
    this.zoom.set(zoomAt(this.zoom(), Math.exp(-event.deltaY * rate), this.relative({ x: event.clientX, y: event.clientY }), this.box()));
  }

  private tapAt(point: Point): void {
    const now = Date.now();
    const last = this.lastTap;
    if (last && now - last.at <= DOUBLE_TAP_TIME && distance(last.point, point) <= TAP_SLOP * 3) {
      this.lastTap = null;
      const zoom = this.zoom();
      this.zoom.set(isZoomed(zoom) ? WHOLE : zoomAt(WHOLE, DOUBLE_TAP_SCALE, this.relative(point), this.box()));
      return;
    }
    this.lastTap = { at: now, point };
  }

  /** A point on the screen relative to the middle of the fitted picture. */
  private relative(point: Point): Point {
    const rect = this.el.getBoundingClientRect();
    const box = this.box();
    return { x: point.x - rect.left - box.x - box.width / 2, y: point.y - rect.top - box.y - box.height / 2 };
  }

  private isControl(target: EventTarget | null): boolean {
    return target instanceof Element && target.closest('button, a, input, label, [data-control]') !== null;
  }
}
