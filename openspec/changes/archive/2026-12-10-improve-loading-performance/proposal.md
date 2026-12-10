## Why

The first start is already light: about 80 kB transferred, and every module is a lazy route. Three things still slow the app down:

- **Pictures are fetched again on every visit.** `public/_headers` gives only the hashed JS and CSS files a long cache life. Every picture keeps the default `max-age=0, must-revalidate`. That is more than 25 MB in `public/`, 18 MB of them in `eyes/`. A returning visitor waits for one round trip per picture, and on a weak mobile connection that is the slowest part of opening a module.
- **There is no offline start.** The app has a web manifest and can be installed, but it has no service worker. An installed app opened outside, under the night sky with poor reception, shows nothing. That is exactly where „Heute Nacht“ is used.
- **Opening a module waits for its code.** A module's code is loaded only when its star is tapped. On a phone this gives a short, visible pause between the home screen and the module.

## What Changes

- **Longer cache life for pictures:** the bundled pictures under `journey/`, `eyes/`, `unseen/`, `tonight/` and `the-journey/` get a cache life of one week plus `stale-while-revalidate`. A returning visitor sees them at once, and a changed picture arrives in the background. `index.html`, the manifest and the service worker files keep `max-age=0`, so a new version is always found.
- **Service worker (`@angular/service-worker`) in production builds:**
  - The app shell and the code of every module are stored when the app is installed.
  - Pictures are stored the first time they are shown.
  - After one visit with a connection, the app starts and every module opens without a network. Pictures seen before are shown offline.
  - A new version is loaded in the background and used from the next start. The running page is never reloaded during use.
- **Module code preloaded in the background:** after the first page has been shown and the browser is idle, the code of all module routes is loaded. Opening a module then no longer waits, even on a first visit before the service worker has stored anything.

**Assumptions recorded here:**
- **Updates arrive quietly.** A new version is used from the next start. No banner or button asks for a reload. This keeps the calm night-sky UI. Bug fixes therefore reach a visitor one start later.
- **One week** is long enough to save the round trips, and short enough that a corrected picture never stays stale for long. The service worker checks pictures by their hash anyway.
- **The development server runs without a service worker**, so `ng serve` keeps showing changes at once.
- **No offline note in the UI.** A picture not seen before stays missing offline, as it does today on a broken connection.
- **No exception for `Save-Data` or 2G.** The offline store downloads all app code once, about 400 kB compressed, including the place list of „Heute Nacht“. That is less than one of the largest gallery pictures, which are up to 970 kB. And the offline start helps most exactly on poor connections. So a data-saving setting does not switch preloading or the offline store off.

## Capabilities

### New Capabilities
- `app-loading`: how the app is delivered and cached: cache life of the bundled pictures, the offline start through a service worker, quiet updates, and preloading of module code.

### Modified Capabilities
None. No module, card or screen changes its behaviour. Only loading becomes faster and works offline.

## Impact

- **Dependencies:** adds `@angular/service-worker` (Angular 22, same version as `@angular/core`).
- **Configuration:** adds `ngsw-config.json` and `serviceWorker` in `angular.json` for the production configuration only.
- **Code:**
  - `src/app/app.config.ts`: `provideServiceWorker` and `withPreloading`.
  - New `src/app/core/idle-preloading.ts`: the preloading strategy.
- **Deployment:** `public/_headers` (Cloudflare Workers (static assets)) gets the picture rules and explicit `no-cache` for `ngsw-worker.js`, `ngsw.json`, `index.html` and the manifest.
- **Tests:**
  - Unit tests for the preloading strategy and the config.
  - e2e tests against the production build (`playwright.prod.config.ts`, `npm run e2e:prod`, a small static server `scripts/serve-dist.mjs`): headers, offline start, preloading and quiet updates.
- **Not affected:**
  - Bundle sizes of the routes.
  - The project rule against third-party requests: the service worker only stores files from the app's own origin.
