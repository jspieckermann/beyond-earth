import { firstValueFrom, of } from 'rxjs';
import { IDLE_TIMEOUT, IdlePreloading, PICTURE_TIMEOUT } from './idle-preloading';

describe('IdlePreloading', () => {
  type IdleCallback = () => void;
  const w = globalThis as unknown as { requestIdleCallback?: unknown };
  let original: unknown;

  beforeEach(() => {
    vi.useFakeTimers();
    original = w.requestIdleCallback;
  });

  afterEach(() => {
    vi.useRealTimers();
    if (original === undefined) {
      Reflect.deleteProperty(w, 'requestIdleCallback');
    } else {
      w.requestIdleCallback = original;
    }
  });

  /** A route loader that records when it was called. */
  function loader(name: string, calls: string[]) {
    return () => {
      calls.push(name);
      return of(name);
    };
  }

  it('loads nothing before the browser is idle, then every route', async () => {
    let idle: IdleCallback | null = null;
    const request = vi.fn((callback: IdleCallback) => {
      idle = callback;
      return 1;
    });
    w.requestIdleCallback = request;
    const strategy = new IdlePreloading();
    const calls: string[] = [];
    const a = firstValueFrom(strategy.preload({}, loader('a', calls)));
    const b = firstValueFrom(strategy.preload({}, loader('b', calls)));
    await vi.advanceTimersByTimeAsync(IDLE_TIMEOUT * 2);
    expect(calls).toEqual([]);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(expect.any(Function), { timeout: IDLE_TIMEOUT });
    (idle as IdleCallback | null)?.();
    expect(await a).toBe('a');
    expect(await b).toBe('b');
    expect(calls).toEqual(['a', 'b']);
  });

  it('waits a fixed time where the browser has no requestIdleCallback', async () => {
    Reflect.deleteProperty(w, 'requestIdleCallback');
    const strategy = new IdlePreloading();
    const calls: string[] = [];
    const done = firstValueFrom(strategy.preload({}, loader('a', calls)));
    await vi.advanceTimersByTimeAsync(IDLE_TIMEOUT - 1);
    expect(calls).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(await done).toBe('a');
  });

  it('does not wait for idle again after the first time', async () => {
    Reflect.deleteProperty(w, 'requestIdleCallback');
    const strategy = new IdlePreloading();
    const calls: string[] = [];
    const first = firstValueFrom(strategy.preload({}, loader('a', calls)));
    await vi.advanceTimersByTimeAsync(IDLE_TIMEOUT);
    await first;
    const later = firstValueFrom(strategy.preload({}, loader('b', calls)));
    await vi.advanceTimersByTimeAsync(0);
    expect(await later).toBe('b');
    expect(calls).toEqual(['a', 'b']);
  });

  /** A picture of the first view that has not loaded yet. */
  function pendingPicture(loading: 'eager' | 'lazy' = 'eager'): HTMLImageElement {
    const img = document.createElement('img');
    img.loading = loading;
    Object.defineProperty(img, 'complete', { configurable: true, value: false });
    document.body.append(img);
    return img;
  }

  afterEach(() => document.body.querySelectorAll('img').forEach((img) => img.remove()));

  it('waits for the pictures of the first view before it waits for idle', async () => {
    Reflect.deleteProperty(w, 'requestIdleCallback');
    const img = pendingPicture();
    const strategy = new IdlePreloading();
    const calls: string[] = [];
    const done = firstValueFrom(strategy.preload({}, loader('a', calls)));
    await vi.advanceTimersByTimeAsync(IDLE_TIMEOUT * 2);
    expect(calls).toEqual([]);
    img.dispatchEvent(new Event('load'));
    await vi.advanceTimersByTimeAsync(IDLE_TIMEOUT);
    expect(await done).toBe('a');
  });

  it('does not wait for a picture that fails, nor for lazy pictures', async () => {
    Reflect.deleteProperty(w, 'requestIdleCallback');
    const failing = pendingPicture();
    pendingPicture('lazy');
    const strategy = new IdlePreloading();
    const calls: string[] = [];
    const done = firstValueFrom(strategy.preload({}, loader('a', calls)));
    await vi.advanceTimersByTimeAsync(0);
    failing.dispatchEvent(new Event('error'));
    await vi.advanceTimersByTimeAsync(IDLE_TIMEOUT);
    expect(await done).toBe('a');
  });

  it('stops waiting for pictures after a while', async () => {
    Reflect.deleteProperty(w, 'requestIdleCallback');
    pendingPicture();
    const strategy = new IdlePreloading();
    const calls: string[] = [];
    const done = firstValueFrom(strategy.preload({}, loader('a', calls)));
    await vi.advanceTimersByTimeAsync(PICTURE_TIMEOUT);
    expect(calls).toEqual([]);
    await vi.advanceTimersByTimeAsync(IDLE_TIMEOUT);
    expect(await done).toBe('a');
  });

  it('waits for the document to load first', async () => {
    Reflect.deleteProperty(w, 'requestIdleCallback');
    const state = vi.spyOn(document, 'readyState', 'get').mockReturnValue('interactive');
    const strategy = new IdlePreloading();
    const calls: string[] = [];
    const done = firstValueFrom(strategy.preload({}, loader('a', calls)));
    await vi.advanceTimersByTimeAsync(IDLE_TIMEOUT * 2);
    expect(calls).toEqual([]);
    state.mockRestore();
    dispatchEvent(new Event('load'));
    await vi.advanceTimersByTimeAsync(IDLE_TIMEOUT);
    expect(await done).toBe('a');
  });
});
