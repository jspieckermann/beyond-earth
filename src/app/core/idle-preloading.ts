import { Service } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { Observable, from, switchMap } from 'rxjs';

/** The longest wait for an idle browser before the module code is loaded anyway, in milliseconds. */
export const IDLE_TIMEOUT = 2000;
/** The longest wait for the first page's pictures, in milliseconds: a picture that never loads does not stop preloading. */
export const PICTURE_TIMEOUT = 5000;

type IdleWindow = typeof globalThis & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
};

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Resolves once the document has loaded (at once where there is none, as on the server). */
function pageLoaded(): Promise<void> {
  if (typeof document === 'undefined' || document.readyState === 'complete') {
    return Promise.resolve();
  }
  return new Promise((resolve) => addEventListener('load', () => resolve(), { once: true }));
}

/**
 * Resolves once the pictures the first page shows at once have loaded or failed, at the latest after PICTURE_TIMEOUT:
 * the module code must not take the network from them. Lazy pictures are not waited for.
 */
async function picturesSettled(): Promise<void> {
  if (typeof document === 'undefined') {
    return;
  }
  // Let the page render the pictures of its first view.
  await delay(0);
  const pending = [...document.images].filter((img) => !img.complete && img.loading !== 'lazy');
  const settled = pending.map(
    (img) =>
      new Promise<void>((resolve) => {
        img.addEventListener('load', () => resolve(), { once: true });
        img.addEventListener('error', () => resolve(), { once: true });
      }),
  );
  await Promise.race([Promise.all(settled), delay(PICTURE_TIMEOUT)]);
}

/** Resolves when the browser is idle, at the latest after IDLE_TIMEOUT. */
function browserIdle(): Promise<void> {
  return new Promise<void>((resolve) => {
    const w = globalThis as IdleWindow;
    if (typeof w.requestIdleCallback === 'function') {
      w.requestIdleCallback(() => resolve(), { timeout: IDLE_TIMEOUT });
    } else {
      setTimeout(resolve, IDLE_TIMEOUT);
    }
  });
}

/**
 * Loads the code of every lazy route once the first page has been displayed, so that opening a module does not wait
 * for its code. The first page is never delayed: nothing loads before the document and the pictures of its first view
 * have loaded and the browser is idle once.
 */
@Service()
export class IdlePreloading implements PreloadingStrategy {
  private idle: Promise<void> | null = null;

  preload(_route: Route, load: () => Observable<unknown>): Observable<unknown> {
    return from(this.whenIdle()).pipe(switchMap(() => load()));
  }

  /** Resolves when the first page is complete and the browser idle; later calls do not wait again. */
  private whenIdle(): Promise<void> {
    this.idle ??= pageLoaded().then(picturesSettled).then(browserIdle);
    return this.idle;
  }
}
