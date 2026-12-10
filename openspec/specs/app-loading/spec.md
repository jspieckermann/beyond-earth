# app-loading Specification

## Purpose

Defines how the app is delivered to the browser: how long the bundled pictures are cached, how the installed app starts and opens its modules without a network, how new versions arrive, and how module code is loaded ahead of time so that opening a module does not wait.

## Requirements

### Requirement: Bundled pictures are cached between visits
The application SHALL serve its bundled pictures with a cache life of at least one week. While that week runs, a returning visitor's browser SHALL show a picture without asking the server first. After it, the browser SHALL be allowed to show the stored picture while it fetches a newer one in the background (`stale-while-revalidate`). The start document, the web manifest and the service worker files SHALL NOT be cached by the browser without asking the server, so that a new version is always found.

#### Scenario: Picture headers
- **WHEN** a bundled picture of any module (for example `eyes/img/<stem>-1280.webp` or `journey/tex/mars-1024.webp`) is requested from the deployed site
- **THEN** the response carries `Cache-Control` with `max-age` of at least 604800 seconds and `stale-while-revalidate`

#### Scenario: Start document stays fresh
- **WHEN** `index.html`, `manifest.webmanifest`, `ngsw.json` or `ngsw-worker.js` is requested from the deployed site
- **THEN** the response's `Cache-Control` requires the browser to ask the server before using a stored copy

#### Scenario: Hashed code unchanged
- **WHEN** a hashed script or style file (`main-*`, `chunk-*`, `styles-*`) is requested
- **THEN** it is still cached for one year as immutable

### Requirement: The app starts and opens every module offline
After one complete visit with a network connection, the application SHALL start without a network and SHALL open the home screen and every module without a network, including the place search of „Heute Nacht“. The code of every module SHALL be stored for this at the first visit, whether or not the module was opened. Pictures SHALL be stored the first time they are shown. Pictures shown before SHALL be shown offline. Only files from the application's own origin SHALL be stored. Offline, a picture that was never shown before MAY be missing, but the page around it SHALL keep working.

#### Scenario: Offline start
- **WHEN** a user has opened the home screen once with a connection
- **AND** later opens the application without a network
- **THEN** the home screen is displayed with its six module stars

#### Scenario: Module never opened before
- **WHEN** a user has visited only the home screen with a connection
- **AND** opens „Lichtgeschwindigkeit“ without a network
- **THEN** the module opens and can be used

#### Scenario: Place search offline
- **WHEN** a user has visited only the home screen with a connection
- **AND** later searches for a place in „Heute Nacht“ without a network
- **THEN** matching places are offered

#### Scenario: Picture seen before
- **WHEN** a user has looked at the first picture of „Die Augen im All“ with a connection
- **AND** opens the same picture's address without a network
- **THEN** the picture is displayed

#### Scenario: Deep link offline
- **WHEN** the application has been visited once with a connection
- **AND** a user opens `/module/zeitmaschine` directly without a network
- **THEN** the module „Zeitmaschine“ is displayed, not a browser error page

### Requirement: New versions arrive quietly
When a new version of the application is published, a user's installed copy SHALL load it in the background and SHALL use it from the next start. The running page SHALL NOT be reloaded and SHALL NOT change version while in use. No prompt, banner or button SHALL ask the user to update.

#### Scenario: Update during use
- **WHEN** a new version is published while a user is in a module
- **THEN** the module keeps running unchanged
- **AND** no update message is shown

#### Scenario: Next start uses the new version
- **WHEN** the new version has been loaded in the background
- **AND** the user closes the application and opens it again
- **THEN** the new version is displayed

### Requirement: Module code is loaded ahead of time
After the first page has been displayed and the browser is idle, the application SHALL load the code of all module pages in the background, so that opening a module does not wait for its code. This SHALL also happen on a first visit, before anything has been stored for offline use. Loading ahead SHALL NOT delay the display or the input response of the first page.

#### Scenario: Preloading after the home screen
- **WHEN** a user opens the home screen for the first time and waits until the page is idle
- **THEN** the code of every module page has been loaded

#### Scenario: Opening a module after preloading
- **WHEN** the module code has been loaded ahead
- **AND** the user taps a module star
- **THEN** the module page is displayed without requesting its code from the network

#### Scenario: First page not delayed
- **WHEN** a user opens a module's address directly
- **THEN** no other module's code is requested before that module's page is displayed
