## Context

Starting point (see proposal.md, Why):

- **Build:** Angular 22 with the esbuild application builder.
  - The initial bundle is 302 kB raw, 80 kB transferred.
  - Every page is a `loadComponent` route in `app.routes.ts`.
  - The largest lazy file is the place list of „Heute Nacht“: `places.json`, loaded by a dynamic `import()`, 813 kB raw and 144 kB transferred.
  - All lazy code together is about 400 kB transferred.
- **Hosting:** Cloudflare Workers (static assets), configured through `public/_headers`.
  - Only `main-*`, `chunk-*`, `styles-*`, `polyfills-*` and `media/*` are cached as immutable.
  - Everything else, including all pictures under `public/`, falls back to `max-age=0, must-revalidate`.
- **Pictures:** WebP files of fixed names, written by the asset scripts in `scripts/` and committed. Some reach 970 kB.
- **Tests:**
  - Unit tests run on Vitest with jsdom.
  - Playwright runs every e2e suite against `ng serve`, the development build, on port 4300. A service worker cannot be tested there.
- **Project rules:**
  - No third-party requests at run time.
  - 85 % line coverage.
  - A clean lint.
  - e2e tests for most requirements.

## Goals / Non-Goals

**Goals:**
- Use the platform's own tools: Cloudflare headers, the Angular service worker and the Angular router's preloading. No new runtime library besides `@angular/service-worker`.
- The development server behaves exactly as it does today.
- Every requirement of `specs/app-loading/spec.md` is checked automatically:
  - the headers by reading `_headers`;
  - offline start, updates and preloading against a real production build.

**Non-Goals:**
- Making the bundles smaller, a web worker for `renderSphere`, prerendering and `@defer`. These were the other points of the analysis and are not part of this change.
- Push notifications, background sync, or any server.
- An update banner, an offline indicator, or any other UI.

## Decisions

### 1. Picture cache life through `_headers`, one week plus `stale-while-revalidate`

Add one rule per picture folder to `public/_headers`:

```
/journey/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=2592000
```

The same rule goes on `/eyes/*`, `/unseen/*`, `/tonight/*`, `/the-journey/*` and the icons. A second block sets `Cache-Control: no-cache` explicitly on `/index.html`, `/`, `/manifest.webmanifest`, `/ngsw.json` and `/ngsw-worker.js`.

- **Why not `immutable` with a year, like the code?** The picture names carry no hash. A picture corrected by an asset script keeps its name, and a year-long immutable cache would hide the fix.
- **Why not hashed picture names?** They would touch every asset script, every manifest and every test that names a file. A week saves the same round trips.
- **Duplicate rules:** Cloudflare joins duplicate header values with a comma. So `Cache-Control` is set in exactly one rule per path, and the catch-all `/*` rule never sets it.

### 2. Angular service worker, production build only

Add `@angular/service-worker` and `ngsw-config.json`. In `angular.json`, set `"serviceWorker": "ngsw-config.json"` only in the `production` configuration. In `app.config.ts`:

```ts
provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode(), registrationStrategy: 'registerWhenStable:30000' })
```

There are three groups in `ngsw-config.json`:

| Group | installMode | updateMode | Files |
|---|---|---|---|
| `app` | prefetch | prefetch | `/index.html`, `/manifest.webmanifest`, `/favicon.*`, `/*.css`, `/*.js` |
| `icons` | prefetch | prefetch | `/icon-*.png`, `/apple-touch-icon.png` |
| `pictures` | lazy | prefetch | `/journey/**`, `/eyes/**`, `/unseen/**`, `/tonight/**`, `/the-journey/**` |

What the groups do:
- `/*.js` covers every hashed chunk, the place list included. So every module and the place search work offline after the first visit, as the spec requires.
- Pictures are stored when they are first shown. With `updateMode: prefetch`, a stored picture whose hash changed in a new version is fetched again, and unchanged pictures are kept.
- Navigation requests fall back to `/index.html` (the default `navigationUrls`). Deep links such as `/module/zeitmaschine` therefore open offline.

Rejected alternatives:
- **Code in a lazy group, filled by router preloading:** fewer bytes for a module never opened. But the first visit is not controlled by the service worker yet, so nothing would be stored, and offline would depend on timing.
- **A hand-written service worker or Workbox:** more code to maintain and a new dependency. The Angular service worker already handles hashed versions, quiet updates and navigation fallback.

### 3. Quiet updates: the Angular service worker's default behaviour

The Angular service worker keeps each open page on the version it started with. It switches to a new version only when no page uses the old one anymore. That is exactly the "next start" rule of the spec.

The app does not inject `SwUpdate`, so it calls neither `activateUpdate` nor `document.location.reload()`. A unit test checks that `SwUpdate` is not used anywhere outside tests.

- **Rejected: a "Neue Version – neu laden" banner.** It would mean new UI, texts in two languages and accessibility work, against the calm UI. A visitor gets a fix with the next start anyway.

### 4. Preloading: own `IdlePreloading` strategy

New file `src/app/core/idle-preloading.ts`, a `PreloadingStrategy` provided as `@Service()`:

- It waits once, in three steps:
  1. until the document has loaded;
  2. until the pictures of the first view (not `loading="lazy"`) have loaded or failed, at most 5 s;
  3. until the browser is idle, through `requestIdleCallback` with a 2 s timeout, or through `setTimeout(…, 2000)` where `requestIdleCallback` does not exist.

  After that it loads every route's `loadComponent`.
- *Added during implementation:* the first version waited only for idle. `requestIdleCallback` can fire while a large picture of the first page is still loading, and then the module code competes with it. Steps 1 and 2 keep the first view first.
- It is registered with `provideRouter(routes, withPreloading(IdlePreloading), …)`.

Why not one of the built-in options:
- **Rejected: `PreloadAllModules`.** It starts right after the first navigation, while the home screen still draws its sky and the module page may still be setting up. The first page could feel slower. Waiting for idle keeps preloading out of the way, as the spec's "first page not delayed" asks.
- **Rejected: preloading on hover or when a star comes into view.** Phones have no hover, and all six stars are visible at once. So it would load everything anyway, only later.
- **Rejected: honouring `Save-Data` or 2G.** The service worker loads all code once anyway (decision 2). The proposal records why this is acceptable.

The place list is a dynamic `import()` inside „Heute Nacht“, not a route. Router preloading therefore does not touch it. Only the service worker stores it.

### 5. Testing against a production build

A second Playwright config, `playwright.prod.config.ts`:
- It runs `ng build` and then serves `dist/beyond-earth/browser` with a small Node static server, `scripts/serve-dist.mjs`. The server has SPA fallback to `index.html`, so no new dependency is needed.
- It uses port 4310 and only the `desktop` project.
- It runs only `e2e/prod/*.e2e.ts`. The normal config ignores that folder.

The suites:

- **`offline.e2e.ts`:**
  - Visit `/` and wait for `navigator.serviceWorker.ready` and a controlled page.
  - Set `context.setOffline(true)`, reload, and expect the six stars.
  - Open `/module/lichtgeschwindigkeit` and `/module/zeitmaschine` directly, the place search of „Heute Nacht“, and a gallery picture seen before.
- **`preload.e2e.ts`:**
  - Record the requests and open `/`. Wait for idle, then check that every route's chunk was requested.
  - Open a module address directly, and check that no other module's chunk was requested before its heading was visible.
- **`update.e2e.ts`:**
  - Copy the build, change a text in `index.html` and write a new `ngsw.json` with `ngsw-config` from `@angular/service-worker`. Serve that as the next version while a page is open.
  - Check that the open page keeps its old text and shows no message, and that a new page in a fresh context shows the new text.
- **`headers.e2e.ts`:** runs in Node and needs no browser. It parses `public/_headers` and checks the `Cache-Control` of each picture folder, the no-cache files and the unchanged code rules.

`npm run e2e:prod` runs this config. It is listed next to `npm run e2e` in the README.

## Risks / Trade-offs

- **[A broken version stays installed until the next start]** → The service worker loads `ngsw.json` with `no-cache` (decision 1). A fixed release reaches users one start later. If a release is so broken that the app cannot start, `ngsw-worker.js` falls back to the network on hash mismatches. As a last resort, publishing `safety-worker.js` as `ngsw-worker.js` removes the worker.
- **[The first visit downloads the code twice]** → The service worker fetches files with a cache-busting parameter, and router preloading fetches them again. That is about 400 kB once, after the first page is idle. Later visits are served from the service worker.
- **[Storage of up to about 25 MB of pictures]** → Only pictures that were shown are stored, and the browser can evict them under storage pressure. The app then fetches them again when online.
- **[The same picture name gets new content, and a browser keeps the old one for up to a week]** → With `stale-while-revalidate`, the next view fetches the new file in the background. The service worker compares hashes on every new version.
- **[Tests in a fresh profile]** → The normal e2e suites keep running against `ng serve` without a service worker, so their results do not change. Only `e2e/prod` uses the service worker.

## Migration Plan

1. Deploy as usual through Cloudflare Workers (static assets). The service worker registers itself on the first visit after the deploy.
2. **Rollback:**
   - Remove `serviceWorker` from `angular.json` and `provideServiceWorker` from `app.config.ts`.
   - Copy `node_modules/@angular/service-worker/safety-worker.js` to `public/ngsw-worker.js` for one release. That worker unregisters itself and clears its caches.
   - The header rules can stay.
