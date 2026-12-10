# Verification: improve-loading-performance (task 6.2)

**Date:** 10 Dec 2026.

**How it was measured:**
- Production build, served locally with `node scripts/serve-dist.mjs 4310`.
- Chromium through Playwright, desktop viewport.
- Network throttled to "Slow 4G" through the DevTools protocol: 562.5 ms latency and about 1.3 Mbit/s down.
- The measurement ran as a script, not by hand in DevTools: `measure.mjs` in the session's scratchpad, not committed.
- The normal e2e suite was running on the same machine at the same time. Absolute times are therefore on the slow side, and the comparisons are what counts.

## Observations

| Check | Result |
|---|---|
| Opening „Reisen mit Lichtgeschwindigkeit“ right after the home screen appears, before preloading, no service worker | 4305 ms from „Eintauchen“ to the heading, 11 chunk requests |
| Opening it after the home screen was idle (preloaded), no service worker | **347 ms**, **0 chunk requests** |
| Second visit of the first gallery picture of „Die Augen im All“ | shown after 396 ms. 2 pictures from the service worker, **0 from the network**. 30 code files from the service worker, 0 from the network |
| Offline start (browser offline) after that visit | home screen with six stars after **308 ms** |

## What this does not cover

- **The browser's HTTP cache under the real headers.** The local server sends `no-cache` for every file, so that the tests always see changes. The week-long `Cache-Control` of the pictures is checked by `e2e/prod/headers.e2e.ts` against `public/_headers`. After the next deploy, check it live:

  ```bash
  curl -sI https://beyond-earth.jspieckermann.workers.dev/eyes/img/hubble-krebsnebel-1280.webp | grep -i cache-control
  # expected: public, max-age=604800, stale-while-revalidate=2592000
  curl -sI https://beyond-earth.jspieckermann.workers.dev/ngsw.json | grep -i cache-control
  # expected: no-cache
  ```
