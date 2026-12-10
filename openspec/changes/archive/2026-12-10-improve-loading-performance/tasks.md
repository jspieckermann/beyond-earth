## 1. Picture cache headers

- [x] 1.1 Extend `public/_headers` as in design decision 1:
  - `Cache-Control: public, max-age=604800, stale-while-revalidate=2592000` for `/journey/*`, `/eyes/*`, `/unseen/*`, `/tonight/*`, `/the-journey/*` and the icons;
  - `Cache-Control: no-cache` for `/`, `/index.html`, `/manifest.webmanifest`, `/ngsw.json` and `/ngsw-worker.js`;
  - the code rules stay unchanged, and `/*` sets no `Cache-Control`.

  Verify: every picture folder in `public/` has exactly one `Cache-Control` rule (`ls public`).
- [x] 1.2 Write `e2e/prod/headers.e2e.ts`, a Node test without a browser. It parses `_headers` into path → headers and covers the scenarios "Picture headers", "Start document stays fresh" and "Hashed code unchanged". It also checks that no path gets two `Cache-Control` values, and that every top-level folder in `public/` holding `.webp` files has a picture rule. Verify: the test passes, and fails when one rule is removed (tried once by hand).

## 2. Service worker

- [x] 2.1 Add `@angular/service-worker` at the version of `@angular/core`. Verify: `npm ls @angular/service-worker` shows one version, equal to core's.
- [x] 2.2 Write `ngsw-config.json` with the groups `app`, `icons` and `pictures` (design decision 2). Set `"serviceWorker": "ngsw-config.json"` in the `production` configuration of `angular.json` only. Verify:
  - `npm run build` writes `ngsw.json` and `ngsw-worker.js` into `dist/beyond-earth/browser`;
  - `ngsw.json` lists every `chunk-*.js` under `app`, and the pictures under `pictures`;
  - a development build writes neither file.
- [x] 2.3 In `app.config.ts`, add `provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode(), registrationStrategy: 'registerWhenStable:30000' })`. Do not inject `SwUpdate` anywhere. Verify unit tests:
  - the config contains the service worker provider with these options;
  - a source scan finds no `SwUpdate`, `activateUpdate` or `location.reload` in `src/app` outside `*.spec.ts`. The scan runs as a Node test in `e2e/prod/sources.e2e.ts`, because the unit tests have no Node types for `node:fs`.

## 3. Preloading

- [x] 3.1 Write `src/app/core/idle-preloading.ts` (`@Service()`, `PreloadingStrategy`). It waits for idle once, through `requestIdleCallback` with `timeout: 2000` or a `setTimeout` fallback of 2000 ms, and then loads each route. Verify unit tests with fake timers:
  - nothing loads before idle;
  - every route loads after idle;
  - the fallback works without `requestIdleCallback`;
  - a second navigation does not wait for idle again;
  - added during implementation: it first waits for the document to load and for the pictures of the first view (at most `PICTURE_TIMEOUT`, 5 s), ignoring lazy pictures and pictures that fail.
- [x] 3.2 Register it with `withPreloading(IdlePreloading)` in `provideRouter`. Verify:
  - a unit test that the router config uses the strategy;
  - `npm test` stays green, with no test of a page waiting for preloaded routes.

## 4. Production e2e setup

- [x] 4.1 Write `scripts/serve-dist.mjs`: a Node static server for `dist/beyond-earth/browser` with SPA fallback to `index.html` and correct MIME types for `.js`, `.css`, `.json`, `.webp`, `.png`, `.svg` and `.webmanifest`. It takes the port and the folder as arguments. Verify:
  - `node scripts/serve-dist.mjs 4310` serves `/`, `/module/zeitmaschine` (index) and `/ngsw-worker.js` with status 200;
  - an unknown file with an extension returns 404.
- [x] 4.2 Write `playwright.prod.config.ts`:
  - port 4310, `desktop` project only, `testDir: e2e/prod`;
  - `webServer`: `npm run build && node scripts/serve-dist.mjs 4310`.

  Add `testIgnore: 'prod/**'` to `playwright.config.ts`, and the script `"e2e:prod": "playwright test -c playwright.prod.config.ts"` to `package.json`. Verify: `npm run e2e` runs no `prod` suite, and `npm run e2e:prod` starts the build and runs `headers.e2e.ts`.

## 5. Behaviour against the production build

- [x] 5.1 Write `e2e/prod/offline.e2e.ts` for the scenarios:
  - "Offline start";
  - "Module never opened before" (Lichtgeschwindigkeit);
  - "Deep link offline" (`/module/zeitmaschine`);
  - "Place search offline" (search „Berlin“ in „Heute Nacht“);
  - "Picture seen before" (the first gallery picture of „Die Augen im All“).

  Wait for a page controlled by the service worker, then use `context.setOffline(true)`. Verify: `npm run e2e:prod -- offline` passes.
- [x] 5.2 Write `e2e/prod/preload.e2e.ts` for "Preloading after the home screen" and "Opening a module after preloading" (no request for the module's chunk when its star is tapped). Add "First page not delayed": with the requests recorded, open a module address directly; no other module's chunk is requested before its heading is visible. Verify: `npm run e2e:prod -- preload` passes.
- [x] 5.3 Write `e2e/prod/update.e2e.ts` for "Update during use" and "Next start uses the new version", as in design decision 5:
  - copy the build;
  - change a text in its `index.html`;
  - write a new `ngsw.json` with the `ngsw-config` command of `@angular/service-worker`;
  - switch the server to that copy while a page is open.

  Verify:
  - `npm run e2e:prod -- update` passes;
  - the open page keeps the old text and shows no dialog, banner or `role="status"` message about an update.

## 6. Finish

- [x] 6.1 Run the project gates. Verify:
  - `npm run test:coverage` passes with at least 85 % line coverage;
  - `npm run lint` has zero errors;
  - `npm run e2e` and `npm run e2e:prod` pass;
  - `npm run build` shows no new budget errors.
- [x] 6.2 Check the effect by hand on the production build (`node scripts/serve-dist.mjs 4310`, Chrome DevTools, "Slow 4G"):
  - a second visit loads no picture from the network;
  - opening a module after the home screen is idle requests no chunk from the network;
  - the app starts offline.

  Note the observations in this change's folder in `verification.md`.
- [x] 6.3 Document `npm run e2e:prod`, the service worker (production only), and the rollback with `safety-worker.js` in `README.md`. Verify: the README names all three.
