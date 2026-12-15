# BeyondEarth

## About the project

> **🚀 Try the app: [beyond-earth.jspieckermann.workers.dev](https://beyond-earth.jspieckermann.workers.dev)**

Beyond Earth is a web app that lets laypeople feel the scale of our galaxy instead of just looking at it, from a zoom out to the edge of the universe and journeys at light speed and the history of the Earth told in rounds around the galaxy to their own birth star, whose light set off the year they were born, and the most impressive pictures of Hubble and James Webb, and then sends them outside: Heute Nacht shows what they can see tonight from their own place with the naked eye. Above all, the project evaluates the AI-assisted interplay of vision, rough concept, detailed concept and spec-driven design.

### Languages

The app speaks German and English ("Experience the Milky Way"). On a first visit it follows the browser: German when the browser prefers German, English otherwise. The choice under „Sprache“ / "Language" in the settings (the icon with three sliders at the top right of every page) applies at once, without reloading and without losing what was entered, and stays on the device. The document language, document titles, numbers, dates and units follow the language; addresses stay the same in both. Places in Tonight are named as they are known in the chosen language ("München" / "Munich") and can be found under any of their names. Texts live in typed catalogs per feature (`i18n.ts`) and, for the data of the modules, in English overlays next to the German data (`*.en.ts`), so a missing English text fails the type check. The concepts are bilingual as well.

### Concepts

Each concept is written in German and English in the same file: the German text comes first, the English version follows, and a line at the top of each part switches between them.

- [Vision: Experience the Milky Way](concepts/Vision.md): the initial prompt the concept was built from
- [Concept: Experience the Milky Way](concepts/Concept%20Experience%20the%20Milky%20Way.md): rough concept of the whole app
- [Module A: The journey outwards](concepts/Module%20A%20The%20Journey%20Outwards.md): detailed concept of the zoom from the Earth to the universe
- [Module B: Travelling at the speed of light](concepts/Module%20B%20Travelling%20at%20the%20Speed%20of%20Light.md): detailed concept of the light-speed travel planner
- [Module C: The galactic year](concepts/Module%20C%20The%20Galactic%20Year.md): detailed concept of the Sun's journey around the galactic centre and the Earth of the past
- [Module D: Light as a time machine](concepts/Module%20D%20Light%20as%20a%20Time%20Machine.md): detailed concept of the birth star and the light ladder from the Moon to the oldest light
- [Module E: The unseen](concepts/Module%20E%20The%20Unseen.md): detailed concept of the Milky Way in five kinds of light
- [Module F: Eyes in space](concepts/Module%20F%20Eyes%20in%20Space.md): detailed concept of the gallery of Hubble and Webb pictures
- [Tonight](concepts/Tonight.md): detailed concept of what can be seen tonight with the naked eye, and how to find it
- [The journey](concepts/The%20Journey.md): detailed concept of the tutorial through the modules

The specifications derived from them live in [openspec/specs](openspec/specs), the archived changes in [openspec/changes/archive](openspec/changes/archive).

## Process model

![AI assisted Product Development with SDD: Step 1 provide the vision, Step 2 review the concept, Step 3 create a detailed module concept, Step 4 create a visual module mockup, Step 5 start spec-driven development with guardrails (5.1 create artifacts, 5.2 implement the module, 5.3 review in the application, 5.4 archive and continue), then continue with the next module](docs/vorgehensmodell.png)

## Screenshots

### Home screen

The modules are stars along the band of the Milky Way. Selecting a star opens a short preview.

| Desktop | Phone, with a module preview |
| --- | --- |
| ![Home screen on a desktop](docs/screenshots/home-desktop.jpg) | ![Home screen on a phone with the preview of "Reisen mit Lichtgeschwindigkeit"](docs/screenshots/home-preview-phone.jpg) |

### Die Reise

"Die Reise" on the home screen is a short tutorial through the modules, at `/reise`. Seven cards, each at its own address, starting directly with Modul A: one card per module with its line, two or three sentences on what you do in it, screenshots of the module, one at a time (a carousel where a card has several), and „Eintauchen“, and a last card that points to Heute Nacht. „Weiter“ and „Zurück“, the dots at the top, swiping and the arrow keys turn the cards; the browser's back button returns from a module to its card. Nothing moves on by itself and nothing is stored.

The screenshots are real pictures of the app in German and English, for phones and wide screens, and the cards show the set of the current language. They are made with fixed example data by `scripts/build-journey-shots.mjs` against a running dev server (`node scripts/build-journey-shots.mjs --url http://localhost:4200`, or `--only <ids>` for single pictures) and committed under `public/the-journey/img`. Run it again after a visible change of a module.

| Card 1 on a phone, second picture | Card 4 on a desktop |
| --- | --- |
| ![The card of "Die Reise nach draussen": label „Modul A · 1 von 7“, seven dots at the top, the line, the description, „Eintauchen“ and below one screenshot of the solar system, centred between two arrows, with three dots and „Bild 2 von 3“](docs/screenshots/reise-karte-phone.jpg) | ![The card of "Licht als Zeitmaschine" on a desktop: the text on the left, on the right one screenshot of the birth star and the light bar between two arrows, with „Bild 1 von 2“; above, the fourth of seven dots](docs/screenshots/reise-karte-desktop.jpg) |

### Modul A: Die Reise nach draussen

One continuous zoom from the Earth to the observable universe, resting at seven stages.

| Die Erde | Erde und Mond |
| --- | --- |
| ![Stage "Die Erde"](docs/screenshots/a1-erde.jpg) | ![Stage "Erde und Mond"](docs/screenshots/a2-mond.jpg) |

| Das Sonnensystem | Benachbarte Sternensysteme |
| --- | --- |
| ![Stage "Das Sonnensystem"](docs/screenshots/a3-sonnensystem.jpg) | ![Stage "Benachbarte Sternensysteme"](docs/screenshots/a4-alpha-centauri.jpg) |

| Die ganze Milchstrasse | Die Lokale Gruppe |
| --- | --- |
| ![Stage "Die ganze Milchstrasse"](docs/screenshots/a5-milchstrasse.jpg) | ![Stage "Die Lokale Gruppe"](docs/screenshots/a6-lokale-gruppe.jpg) |

| Das ganze Universum |
| --- |
| ![Stage "Das ganze Universum"](docs/screenshots/a7-universum.jpg) |

Every named object can be opened up close, from the planets to galaxies and the most distant places.

| Andromeda up close | Mars up close (phone) | Solar system (phone) |
| --- | --- | --- |
| ![Close-up of Andromeda](docs/screenshots/a-andromeda-closeup.jpg) | ![Close-up of Mars on a phone](docs/screenshots/a-mars-closeup-phone.jpg) | ![The solar system on a phone](docs/screenshots/a-solar-system-phone.jpg) |

### Modul B: Reisen mit Lichtgeschwindigkeit

A travel planner: choose a place from Modul A and a speed, and see how long the journey takes on board and on Earth, and how many generations it needs.

| Desktop | Tablet: Sagittarius A* at 99.9999 % |
| --- | --- |
| ![Travel planner on a desktop](docs/screenshots/b-planner-desktop.jpg) | ![Travel planner on a tablet, journey to Sagittarius A* at 99.9999 % of the speed of light](docs/screenshots/b-planner-tablet-sgr-a.jpg) |

| Speeds of real and planned spacecraft | Choosing a destination | Sharing a journey |
| --- | --- | --- |
| ![Speed presets Voyager 1, Orion, Longshot, Daedalus and Starshot](docs/screenshots/b-voyager-phone.jpg) | ![Searchable destination list grouped by the stages of Modul A](docs/screenshots/b-destination-picker-phone.jpg) | ![Share dialog with the travel card to Andromeda](docs/screenshots/b-share-card-phone.jpg) |

The travel card is drawn on the device and saved under the name of the destination, here `mars.png`:

![Travel card: "Nach Mars mit 0,0057 % der Lichtgeschwindigkeit: 37 Tage. An Bord vergeht dabei eine Generation."](docs/screenshots/b-travel-card.jpg)

### Modul C: Das galaktische Jahr

The whole Solar System races around the centre of the Milky Way at about 230 km/s; one round, a galactic year, takes 230 million years. A slider turns the Sun back along its orbit, up to twenty rounds, through 24 stations of Earth's history. A small globe shows the Earth of that time. Fine rings show how many rounds the Sun had completed by then: about 20 today, none at its formation.

| Desktop: one round back, Pangaea and the first dinosaurs |
| --- |
| ![Modul C on a desktop: one round back, 230 million years ago, with Pangaea on the globe](docs/screenshots/c-dinosaurier-desktop.jpg) |

| One round explained (phone) | Snowball Earth, three rounds back (tablet) | The Sun's formation, twenty rounds back (phone) |
| --- | --- | --- |
| ![The part "Eine Runde" on a phone](docs/screenshots/c-runde-phone.jpg) | ![Three rounds back on a tablet: Snowball Earth](docs/screenshots/c-schneeball-tablet.jpg) | ![Twenty rounds back on a phone: the Sun and the Earth form](docs/screenshots/c-entstehung-phone.jpg) |

### Modul D: Licht als Zeitmaschine

Light needs time for its way, so every look at the stars is a look into the past. One quiet page explains this first and then finds the user's birth star. From the birth year (optional, kept only on the device and shared with Modul A) it picks the naked-eye star whose light set off about the year they were born, draws it in its constellation and says honestly how its light relates to the birth. Below, the light ladder runs from the Moon (1,3 seconds) through stars and galaxies to the oldest light there is. Each station tells what happened on Earth when its light set off, a line marks where the user's life begins, and „Und andersherum?“ turns the view round: someone on Arktur would see the Earth of 1989 today. One „Wie genau weiss man das?“ below „Bild teilen“ explains light-years, parallax and the uncertain distances.

| Desktop: Arktur for the birth year 1989, the light ladder beside it |
| --- |
| ![Modul D on a desktop: Arktur in Bootes on the left, the light ladder with Sirius, Arktur, the life line 1989 and Aldebaran on the right](docs/screenshots/d-desktop.jpg) |

| The entry, without a birth year (phone) | Dein Geburtsstern (phone) | The life line and „Und andersherum?“ (phone) |
| --- | --- | --- |
| ![The entry and the part "Dein Geburtsstern" without a birth year, with Arktur as an example](docs/screenshots/d-einstieg-phone.jpg) | ![Arktur in the constellation Bootes with its sentence, the birth-year field, "Bild teilen" and "Wie genau weiss man das?"](docs/screenshots/d-geburtsstern-phone.jpg) | ![The light ladder at Arktur with the reversal open, then the line "Dein Leben beginnt · 1989"](docs/screenshots/d-lichtleiste-phone.jpg) |

| The oldest light, from the galactic centre to the cosmic microwave background (tablet) | Sharing the birth star (phone) |
| --- | --- |
| ![The end of the light ladder on a tablet: the galactic centre, the Large Magellanic Cloud, Andromeda, JADES-GS-z14-0 and the cosmic microwave background](docs/screenshots/d-andromeda-tablet.jpg) | ![Share dialog with the birth-star card: "Mein Geburtsstern: Arktur."](docs/screenshots/d-share-card-phone.jpg) |

### Modul E: Das Unsichtbare

Your eye sees only one colour of the sky. One quiet page shows the others. The band of the Milky Way can be switched between five kinds of light, all cut to the same part of the sky: visible (Gaia), near infrared (2MASS), far infrared (IRIS), radio (408 MHz) and gamma rays (the Fermi bubbles). The pictures are real sky surveys, built into `public/unseen/img` by `scripts/build-unseen-assets.mjs`, with a credit line under each. Modul A's „Was verbirgt der Staub?“ leads straight to the views.

| Desktop: the band in near infrared |
| --- |
| ![Modul E on a desktop: the Milky Way in near infrared, the dust gone and a bright bulge of stars in the middle, with the five views below](docs/screenshots/e-desktop.jpg) |

| The Fermi bubbles in gamma rays (phone) |
| --- |
| ![The view "Gamma": two huge bubbles above and below the disc, with its sentence](docs/screenshots/e-gamma-phone.jpg) |

### Modul F: Die Augen im All

Modules A to E make sizes, times and invisible light graspable; Modul F shows what space really looks like. It is a gallery of the most impressive pictures of Hubble and James Webb, and the picture is the module. It opens with both telescopes on one page: a short text about both, a photo of each, a table that compares them and draws every value (the year, both mirrors to scale beside a person, the light each sees on one spectrum, the way from the Earth past the Moon to Webb), and „Mehr über die beiden“ for their stories. „Zu den 20 Bildern“ leads into the gallery: ten pictures of each telescope, mixed and ordered from near to far. Every picture fills the screen on black and is never cropped. Its name, one or two sentences, a quiet line such as „Hubble · ca. 6.500 Lichtjahre · 2014“ and the credit stay in one fixed place: below the picture on upright screens, in a column left of it on wide ones. The text always stays; it steps aside only while the picture is zoomed. Pinch, double tap, the wheel and the plus and minus keys zoom up to four times; swiping, the edge arrows and the arrow keys page through the gallery, with a fine progress bar „4 / 20“. Every picture has its own address (`/module/augen-im-all/<n>`), so the back button and shared links land on exactly that picture. For the Säulen der Schöpfung and the Krebsnebel, „Mit Webb vergleichen“ / „Mit Hubble vergleichen“ lays both pictures exactly on top of each other under a slider. „Bild teilen“ shares the picture with its name, sentence and credit, and „Wie genau weiss man das?“ names the instrument and what the colours mean.

The pictures come only from the official pages of NASA, STScI, ESA/Hubble and ESA/Webb. `scripts/build-eyes-assets.mjs` builds them once into `public/eyes/img` in several widths (up to 2560 px, more for panoramas), aligns the comparison pairs, and the outputs are committed; the app loads nothing from third-party servers. `node scripts/build-eyes-assets.mjs --check` verifies that every file of the manifest exists.

| Desktop: Webb's Säulen der Schöpfung, picture 9 of 20 |
| --- |
| ![Modul F on a desktop: Webb's Säulen der Schöpfung on black, on the left its name, sentence, the line "Webb · ca. 6.500 Lichtjahre · 2022", "Wie genau weiss man das?", "Mit Hubble vergleichen" and the credit; "9 / 20" at the bottom](docs/screenshots/f-desktop.jpg) |

| The start: both telescopes compared (phone) | A picture with its text (phone) | Hubble and Webb compared (phone) |
| --- | --- | --- |
| ![The start on a phone: photos of Hubble and James Webb side by side, and below them the drawn comparison: 1990 and 2021, the round Hubble mirror and Webb's 18 golden hexagons beside a person, and the button "Zu den 20 Bildern"](docs/screenshots/f-start-phone.jpg) | ![Hubble's Pferdekopfnebel im Infrarot on a phone, below it the name, the sentence, the line "Hubble · ca. 1.500 Lichtjahre · 2013", "Wie genau weiss man das?" and the credit, with "3 / 20" at the bottom](docs/screenshots/f-bild-phone.jpg) | ![The Krebsnebel split by a slider: Hubble in visible light on the left, Webb in infrared on the right, with the sentence "Wo Hubble glühendes Gas sieht, zeigt Webb die Fäden aus Staub darin."](docs/screenshots/f-vergleich-phone.jpg) |

### Heute Nacht

What can I see tonight from here with the naked eye, and how do I find it? Everything is on one page: the place and how dark it is there on top, below it the conditions of the night, three moments (Abends, Mitternacht, Morgens) and the objects visible at the chosen moment, from the Moon and the planets to bright stars, constellations and, on good nights, the Milky Way. Each object shows where it stands (compass direction and height in fists), a dark night photo as the eye sees it with the object marked, a sentence on what the eye really sees and three or four steps to find it. Below follows what is not visible tonight and why, and the next good night for the Milky Way. Sun, Moon, planets and stars are calculated on the device with [astronomy-engine](https://github.com/cosinekitty/astronomy); the place list (towns worldwide, graded by size, with their German and English names, and the dark-sky places of Europe, built from GeoNames by `scripts/build-places.mjs`) ships with the app and loads in the background, so no place ever leaves the device. The guides to each object hold for places between 45° and 56° North.

| Desktop: Hamburg on 26 November 2026, a nearly full Moon |
| --- |
| ![Heute Nacht on a desktop: Hamburg, darkness 2 of 5, the conditions, the three moments and the Moon as first object](docs/screenshots/hn-desktop.jpg) |

| Place, darkness and conditions (phone) | How dark is it there? (phone) | Saturn, marked in a naked-eye photo (phone) |
| --- | --- | --- |
| ![Place field with Hamburg, the darkness choice, the conditions and the summary below the moments](docs/screenshots/hn-ort-phone.jpg) | ![The darkness choice open with its five levels](docs/screenshots/hn-dunkelheit-phone.jpg) | ![The card of Saturn expanded: marked photo, eye sentence and steps](docs/screenshots/hn-saturn-phone.jpg) |

| A night for the Milky Way, 9 December 2026 at a dark place (phone) | Night mode for outside (phone) | Settings (phone) |
| --- | --- | --- |
| ![The Milky Way as first object on a moonless night at darkness 4](docs/screenshots/hn-milchstrasse-phone.jpg) | ![Heute Nacht in red-on-black night mode](docs/screenshots/hn-nachtmodus-phone.jpg) | ![Settings with the switches Nachtmodus and Vibration, in night mode](docs/screenshots/einstellungen-phone.jpg) |

Night mode turns the whole app red on black so that the phone does not spoil dark-adapted eyes. It is switched, like the vibration of Modul A, only in the settings; their gear sits at the same place on every page. On the home screen, the Heute-Nacht card shows the highlight of the night for the chosen place:

![Home screen with the Heute-Nacht card for Hamburg: 7 Dinge mit blossem Auge, zum Beispiel Saturn im Süden](docs/screenshots/hn-home-desktop.jpg)

Sources and licences of the pictures shown in the screenshots are listed in the app under "Bildnachweise"; for Licht als Zeitmaschine, Die Augen im All and Heute Nacht they are credited below each picture and in the fact sheet „Wie genau weiss man das?“.

---

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.1.6.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Deployment (Cloudflare Workers)

The app is a static single-page app and is hosted on Cloudflare Workers as static assets, at https://beyond-earth.jspieckermann.workers.dev. The Worker is connected to this GitHub repository, and every push to `main` is published.

| Setting | Value |
| --- | --- |
| Build command | `npx ng build` |
| Deploy command | `npx wrangler deploy` |
| Node version | from `.nvmrc` |

[wrangler.jsonc](wrangler.jsonc) uploads `dist/beyond-earth/browser` and answers unknown paths such as `/einstellungen` with `index.html`, so the Angular router can take over. Response headers are set in [public/_headers](public/_headers):
- a year, immutable, for the hashed build files;
- a week plus `stale-while-revalidate` for the pictures;
- `no-cache` for `index.html`, the manifest and the service worker files;
- a few security headers.

### Service worker (offline start)

Production builds include the Angular service worker, configured in [ngsw-config.json](ngsw-config.json):
- At the first visit it stores the app and the code of every module. After that, the app starts and every module opens without a network.
- Pictures are stored the first time they are shown.
- A new version is loaded in the background and used from the next start. The app never asks for a reload.
- `ng serve` and development builds run without it.

**Rollback:** to remove the service worker from users' browsers, remove `serviceWorker` from `angular.json` and `provideServiceWorker` from [src/app/app.config.ts](src/app/app.config.ts). Then publish one release with `node_modules/@angular/service-worker/safety-worker.js` copied to `public/ngsw-worker.js`. That worker unregisters itself and deletes its caches.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

The e2e tests use [Playwright](https://playwright.dev/) and run against the development server:

```bash
npm run e2e
```

The suites in `e2e/prod` need the production build, because only it has the service worker. They cover the cache headers, the offline start, quiet updates and preloading. This command builds the app, serves it with [scripts/serve-dist.mjs](scripts/serve-dist.mjs) on port 4310 and runs them:

```bash
npm run e2e:prod
```

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
