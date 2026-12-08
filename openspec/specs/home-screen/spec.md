# home-screen Specification

## Purpose

The home screen is the calm, night-sky start page for returning users of "Die Milchstrasse erleben". From here they freely explore the six experience modules, take the short tutorial "Die Reise" through them, see what the real sky offers tonight, and reach their saved personal moments.

## Requirements

### Requirement: Home screen is the start page
The application SHALL show the home screen at its root address. The home screen SHALL be presented in the current language (see the localization capability), and the document language SHALL be declared as that language.

#### Scenario: Opening the app
- **WHEN** a user whose browser prefers German opens the application root address for the first time
- **THEN** the home screen is displayed in German
- **AND** the page's language is declared as German

#### Scenario: Opening the app in English
- **WHEN** a user who has chosen "English" in the settings opens the application root address
- **THEN** the home screen is displayed in English
- **AND** the page's language is declared as English

### Requirement: Night-sky presentation
The home screen SHALL fill the viewport with a dark night sky showing the Milky Way band running diagonally from lower left to upper right, a dark dust lane within it, and a faint field of background stars. These visual elements SHALL be purely decorative and hidden from assistive technology.

#### Scenario: Decorative sky is not announced
- **WHEN** a screen-reader user navigates the home screen
- **THEN** no element of the band, dust lane or background stars is announced

#### Scenario: Reduced motion
- **WHEN** the user's system requests reduced motion
- **THEN** the sky does not animate

### Requirement: Date and greeting
The top of the home screen SHALL show the current date in the long form of the current language (weekday, day, month) and exactly one short poetic greeting line in that language. The greeting SHALL NOT contain numbers.

#### Scenario: Date shown
- **WHEN** the home screen is displayed in German on Wednesday 18 November
- **THEN** the date line reads "Mittwoch, 18. November"

#### Scenario: Date shown in English
- **WHEN** the home screen is displayed in English on Wednesday 18 November
- **THEN** the date line reads "Wednesday 18 November"

#### Scenario: Greeting shown
- **WHEN** the home screen is displayed
- **THEN** exactly one greeting line is visible and it contains no digits

### Requirement: Quiet home screen
The home screen SHALL NOT play narration or sound effects.

#### Scenario: No audio on home
- **WHEN** the user opens the home screen and interacts with any element on it
- **THEN** no narration and no sound effect is played

### Requirement: Settings entry
The home screen SHALL offer a settings control in the top-right corner that is labelled "Einstellungen" for assistive technology and leads to the settings destination.

#### Scenario: Open settings
- **WHEN** the user activates the settings control
- **THEN** the settings destination is shown

### Requirement: Exploration is shown by brightness only
A module the user has explored in depth SHALL be shown as a brighter, larger star with a brighter label; a module not yet explored SHALL be shown fainter. The home screen SHALL NOT show points, percentages, badges or other scores. The explored state SHALL persist on the user's device across visits without an account. Explored states stored under earlier letters SHALL be carried over once to the same modules under the current letters (C "Das galaktische Jahr", D "Licht als Zeitmaschine", E "Das Unsichtbare"), and explored states of the removed modules "Die Sandkorn-Welt" and "Sterne zählen" SHALL be dropped. A letter F stored under earlier letters (when F was "Das Unsichtbare") SHALL never mark the new Modul F "Die Augen im All" as explored.

#### Scenario: Explored module appears brighter
- **WHEN** the user has explored "Reisen mit Lichtgeschwindigkeit" and returns to the home screen
- **THEN** the "Reisen mit Lichtgeschwindigkeit" star is shown in the explored (brighter) style
- **AND** stars of unexplored modules are shown in the faint style

#### Scenario: Stored progress survives the renumbering
- **WHEN** the device stored "Die Reise nach draussen", "Reisen mit Lichtgeschwindigkeit" and "Die Sandkorn-Welt" as explored under the old letters
- **THEN** "Die Reise nach draussen" and "Reisen mit Lichtgeschwindigkeit" are shown explored, and no other module is

#### Scenario: Stored progress survives the second renumbering
- **WHEN** the device stored "Das galaktische Jahr" as explored under its earlier letter E
- **THEN** "Das galaktische Jahr" is shown explored, and "Das Unsichtbare", which now has the letter E, is not

#### Scenario: Stored progress survives the removal of "Sterne zählen"
- **WHEN** the device stored "Licht als Zeitmaschine", "Sterne zählen" and "Das Unsichtbare" as explored under the letters D, E and F
- **THEN** "Licht als Zeitmaschine" and "Das Unsichtbare" are shown explored, and no other module is
- **AND** "Die Augen im All" is not shown explored

#### Scenario: New module starts unexplored
- **WHEN** the device stored modules A to E as explored under the current letters and the home screen is displayed
- **THEN** "Die Augen im All" is shown in the faint style

#### Scenario: No scores
- **WHEN** the home screen is displayed
- **THEN** no points, percentages or badges are visible

#### Scenario: Unavailable device storage
- **WHEN** device storage cannot be read or written
- **THEN** the home screen still renders, with all modules shown as not yet explored

### Requirement: Module preview
Selecting a module star SHALL mark it as selected (a visible ring) and open a preview next to it showing its exploration status ("Schon vertieft" or "Noch nicht vertieft"), the full module title, one poetic line, and an "Eintauchen" button. The poetic line of "Die Augen im All" SHALL be „Das All, so nah wie nie.“ ("Space, closer than ever."). The title and the poetic line SHALL always be shown in full: the preview SHALL be large enough for a two-line title and the whole line, SHALL grow with its text (for example with larger system text) instead of cutting it off, and long words SHALL break instead of running out of the preview. At most one module SHALL be selected at a time. The preview SHALL stay within the screen and SHALL NOT cover the selected star. On the phone layout the preview opens next to the selected star. On tablet and desktop layouts the preview SHALL always open at the same place in the empty sky below the band, SHALL be connected to the selected star by a thin decorative line, and SHALL NOT cover any module star. Activating "Eintauchen" SHALL open that module's destination.

#### Scenario: Select a star
- **WHEN** no star is selected and the user activates the "Das Unsichtbare" star
- **THEN** the star is shown as selected
- **AND** a preview shows "Noch nicht vertieft" or "Schon vertieft", "Das Unsichtbare", its poetic line „Was hinter dem Staub liegt.“ and an "Eintauchen" button

#### Scenario: Preview of Modul F
- **WHEN** the user activates the "Die Augen im All" star
- **THEN** a preview shows "Die Augen im All", „Das All, so nah wie nie.“ and an "Eintauchen" button

#### Scenario: Switch selection
- **WHEN** "Licht als Zeitmaschine" is selected and the user activates the "Das Unsichtbare" star
- **THEN** only "Das Unsichtbare" is selected and the preview shows "Das Unsichtbare"

#### Scenario: Close the preview
- **WHEN** a preview is open and the user presses Escape, activates the selected star again, or activates an empty area of the sky
- **THEN** the preview closes and no star is selected
- **AND** if the preview was closed with Escape, keyboard focus returns to the star that was selected

#### Scenario: Enter a module
- **WHEN** the preview for "Das Unsichtbare" is open and the user activates "Eintauchen"
- **THEN** the "Das Unsichtbare" module is shown

#### Scenario: Preview near the screen edge
- **WHEN** the user selects the star nearest the top-right edge ("Die Augen im All") on a 320 px wide screen
- **THEN** the preview is fully visible and does not overlap the selected star

#### Scenario: Nothing cut off
- **WHEN** the user selects any of the six module stars on a 320 × 640 or 390 × 844 phone, a 768 × 1024 or 834 × 1194 tablet, or a 1024 × 768 or 1440 × 900 screen
- **THEN** the status, the full title, the whole poetic line and "Eintauchen" are visible inside the preview

#### Scenario: Preview on large screens
- **WHEN** the user selects any module star on a 1440 × 900 desktop or an 834 × 1194 tablet
- **THEN** the preview appears at the same place below the band, connected to the star by a line
- **AND** it covers none of the six module stars, and every other star can still be selected directly

### Requirement: Heute-Nacht card
The home screen SHALL show a "Heute Nacht" card above the bottom actions. When a place is known, the card SHALL show, computed with the same rules as the Heute-Nacht page: the place name in the kicker („HEUTE NACHT · HAMBURG“), when it is dark enough tonight („ab 18:15 Uhr“, or that it does not get fully dark), the darkness level the user chose as a filled count on a five-point scale (with an accessible text equivalent such as "Dunkelheit 2 von 5"), a moon line, and the highlight of the night with its direction and the number of objects visible at the preselected moment („7 Dinge mit blossem Auge, zum Beispiel Saturn im Süden.“). The highlight SHALL be the Milky Way when it is visible at some moment tonight, otherwise the brightest planet visible at the preselected moment, otherwise the brightest planet visible at another moment, otherwise the first visible object other than the Moon. When the Milky Way is not visible tonight, the card SHALL name its next good night when there is one within 30 nights („Die Milchstrasse: wieder am Samstag.“). When no place is known, the card SHALL instead invite the user to choose a place ("Wo stehst du heute Nacht?") without requesting device location automatically. The card SHALL end with a visible prompt into the page: „Ort wählen ›“ without a place, „Was du heute siehst ›“ with one. Activating the card SHALL open the Heute-Nacht page.

#### Scenario: Location known
- **WHEN** the home screen is displayed and the place "Hamburg" with darkness level 2 is known on 26 November 2026
- **THEN** the card shows "HEUTE NACHT · HAMBURG", when it is dark enough, two of five darkness dots, a moon line, the number of visible objects and a planet as the highlight with its direction
- **AND** it ends with „Was du heute siehst ›“, and activating the card opens the Heute-Nacht page

#### Scenario: Milky Way not visible
- **WHEN** the home screen is displayed for a known place on a night when the Moon outshines the band all night
- **THEN** the card names the Milky Way's next good night

#### Scenario: Milky Way visible
- **WHEN** the home screen is displayed for a known place with darkness level 4 on a moonless night
- **THEN** the highlight is the Milky Way

#### Scenario: No location yet
- **WHEN** the home screen is displayed and no location is known
- **THEN** the card shows "Wo stehst du heute Nacht?" and offers to choose a place
- **AND** the browser is not asked for the device location

#### Scenario: Open Heute Nacht
- **WHEN** the user activates the card
- **THEN** the Heute-Nacht page is shown

### Requirement: Journey entry
The home screen SHALL offer a "Die Reise" action that leads to the first card of the tutorial "Die Reise" (see the the-journey capability). The action SHALL always carry this name and look like the other actions. The home screen SHALL stay the start page: the tutorial SHALL NOT open by itself, also not on the first visit.

#### Scenario: Repeat the journey
- **WHEN** the user activates "Die Reise"
- **THEN** card 1 of the tutorial, the card of Modul A, is shown

#### Scenario: First visit
- **WHEN** the application is opened for the first time
- **THEN** the home screen is shown, not the tutorial

### Requirement: Meine Sterne entry
The home screen SHALL show a "Meine Sterne" action with the number of saved moments only when at least one moment is saved. Activating it SHALL lead to the "Meine Sterne" destination. When it is hidden, "Die Reise" SHALL use the full width of the action row.

#### Scenario: Moments saved
- **WHEN** the user has saved 2 moments
- **THEN** "Meine Sterne" is shown with the count 2
- **AND** activating it shows the "Meine Sterne" destination

#### Scenario: Nothing saved
- **WHEN** the user has saved no moments
- **THEN** "Meine Sterne" is not shown and "Die Reise" spans the action row

### Requirement: Placeholder destinations
Until the linked features exist, every destination reachable from the home screen (Meine Sterne) SHALL show a calm placeholder page naming the destination and offering a way back to the home screen. A destination whose feature exists SHALL open that feature instead. All six modules (Modul A "Die Reise nach draussen", Modul B "Reisen mit Lichtgeschwindigkeit", Modul C "Das galaktische Jahr", Modul D "Licht als Zeitmaschine", Modul E "Das Unsichtbare", Modul F "Die Augen im All"), "Heute Nacht" and the tutorial "Die Reise" SHALL open their experiences, and the settings control SHALL open the settings page with the switches for night mode and vibration. The addresses of the removed modules "Die Sandkorn-Welt" and "Sterne zählen" SHALL lead back to the home screen like any unknown module address.

#### Scenario: Visit a placeholder and return
- **WHEN** the user opens the "Meine Sterne" destination
- **THEN** a page titled "Meine Sterne" with a note that it is coming soon is shown
- **AND** activating its back link returns to the home screen

#### Scenario: Modul A is no longer a placeholder
- **WHEN** the user activates "Eintauchen" for "Die Reise nach draussen"
- **THEN** the Modul A experience opens instead of a placeholder page

#### Scenario: Travel planner is no longer a placeholder
- **WHEN** the user activates "Eintauchen" for "Reisen mit Lichtgeschwindigkeit"
- **THEN** the travel planner opens instead of a placeholder page

#### Scenario: Galactic year is no longer a placeholder
- **WHEN** the user activates "Eintauchen" for "Das galaktische Jahr"
- **THEN** the Modul C experience opens instead of a placeholder page

#### Scenario: Time machine is no longer a placeholder
- **WHEN** the user activates "Eintauchen" for "Licht als Zeitmaschine"
- **THEN** the Modul D experience opens instead of a placeholder page

#### Scenario: The unseen is no longer a placeholder
- **WHEN** the user activates "Eintauchen" for "Das Unsichtbare"
- **THEN** the Modul E experience opens instead of a placeholder page

#### Scenario: Eyes in space opens its gallery
- **WHEN** the user activates "Eintauchen" for "Die Augen im All"
- **THEN** the Modul F experience opens with its start at `/module/augen-im-all`

#### Scenario: Heute Nacht is no longer a placeholder
- **WHEN** the user activates the Heute-Nacht card
- **THEN** the Heute-Nacht page opens instead of a placeholder page

#### Scenario: The journey is no longer a placeholder
- **WHEN** the user activates "Die Reise"
- **THEN** card 1 of the tutorial opens instead of a placeholder page

#### Scenario: Settings are no longer a placeholder
- **WHEN** the user activates the settings control
- **THEN** the settings page with the switches „Nachtmodus“ and „Vibration“ opens instead of a placeholder page

#### Scenario: Removed module
- **WHEN** the user opens the address of "Die Sandkorn-Welt"
- **THEN** the home screen is shown

#### Scenario: Removed module "Sterne zählen"
- **WHEN** the user opens the address of "Sterne zählen" (`/module/sterne-zaehlen`)
- **THEN** the home screen is shown

### Requirement: Accessibility
The home screen SHALL meet WCAG 2.1 AA and report zero automated accessibility (axe) violations, in the normal look and in night mode. All controls SHALL be reachable and operable with the keyboard in a logical order (settings, module stars in the order along the band, preview, Heute-Nacht card, bottom actions), SHALL show a visible focus indicator, and SHALL have touch targets of at least 44 × 44 CSS px. Text SHALL have a contrast ratio of at least 4.5:1 against its background.

#### Scenario: Automated check
- **WHEN** an axe accessibility scan is run on the home screen, with and without an open preview, and in night mode
- **THEN** it reports zero violations

#### Scenario: Keyboard only
- **WHEN** a keyboard-only user tabs through the home screen
- **THEN** focus moves through settings, the six stars in the order along the band (A, B, C, D, E, F), the Heute-Nacht card and the bottom actions, each with a visible focus indicator

#### Scenario: Keyboard only in night mode
- **WHEN** night mode is on and a keyboard-only user tabs through the home screen
- **THEN** focus moves from settings directly to the first star; the home screen has no night-mode control

### Requirement: Responsive layout
The home screen SHALL work from 320 px wide phones to desktop screens without horizontal scrolling, with three layouts. In every layout the sky SHALL fill the whole viewport and module stars and labels SHALL NOT overlap each other or be cut off.
- **Phone** (narrower than 768 px): text, sky stage, card and actions in one centered column no wider than a phone.
- **Tablet** (768 px or wider, portrait, narrower than 1100 px): date, settings and greeting at the top; the band and module stars across the full width; the Heute-Nacht card and the actions side by side at the bottom.
- **Desktop** (1100 px or wider, or 768 px or wider in landscape): a quiet column on the left with the app name, date, greeting, a short hint ("Wähle einen Stern am Band, um einzutauchen."), the Heute-Nacht card and the actions; the band and module stars fill the rest of the window; settings in the top-right corner.

#### Scenario: Small phone
- **WHEN** the home screen is displayed at 320 × 640 px
- **THEN** the phone layout is used, there is no horizontal scrolling and no module labels overlap

#### Scenario: Tablet portrait
- **WHEN** the home screen is displayed at 834 × 1194 px
- **THEN** the tablet layout is used: the band spans the full width and the Heute-Nacht card and actions sit side by side below it

#### Scenario: Desktop
- **WHEN** the home screen is displayed at 1440 × 900 px
- **THEN** the desktop layout is used: the left column holds greeting, card and actions, and the module stars are spread across the rest of the window

#### Scenario: Tablet landscape
- **WHEN** the home screen is displayed at 1024 × 768 px
- **THEN** the desktop layout is used without horizontal scrolling or cut-off labels

### Requirement: Privacy and no hurdles
The home screen SHALL work without an account or sign-in and SHALL NOT load resources from third-party servers.

#### Scenario: No third-party requests
- **WHEN** the home screen loads
- **THEN** all requested resources come from the application's own origin

### Requirement: Module stars in band order
The home screen SHALL show the six experience modules as six selectable stars, spread evenly along the Milky Way band, from lower left to upper right: A "Die Reise nach draussen", B "Reisen mit Lichtgeschwindigkeit", C "Das galaktische Jahr", D "Licht als Zeitmaschine", E "Das Unsichtbare", F "Die Augen im All" (short label „Augen im All“, in English "Eyes in space" with the short label "Eyes in space"). Each star SHALL carry a short visible label and an accessible name equal to the module's full title. No module SHALL be locked. On tablet and desktop layouts the labels SHALL stay visible while their star is selected. A star and its visible label SHALL form one control: activating the label SHALL have exactly the same effect as activating the star, hovering the label SHALL indicate that it is clickable, and star and label together SHALL be a single keyboard stop whose focus indicator encloses both.

#### Scenario: All modules present
- **WHEN** the home screen is displayed
- **THEN** six module stars are shown in the order A, B, C, D, E, F along the band, with "Die Augen im All" last
- **AND** each star has a visible short label and an accessible name with the full module title
- **AND** no star for "Sterne zählen" or "Die Sandkorn-Welt" is shown

#### Scenario: Evenly spread
- **WHEN** the home screen is displayed on the phone, tablet or desktop layout
- **THEN** the distances between neighbouring stars along the band differ from each other by at most a quarter

#### Scenario: Select a module by its label
- **WHEN** no module is selected and the user taps or clicks the label "Zeitmaschine"
- **THEN** "Licht als Zeitmaschine" is selected and its preview opens, exactly as when its star is activated

#### Scenario: Close by activating the label again
- **WHEN** "Das Unsichtbare" is selected on the tablet or desktop layout and the user activates its label again
- **THEN** the preview closes and no module is selected

#### Scenario: Every label selects its own module
- **WHEN** the user activates the centre of any module's label on the phone, tablet or desktop layout
- **THEN** that module, and no other, is selected

#### Scenario: One keyboard stop per module
- **WHEN** a keyboard user tabs through the module constellation
- **THEN** each module is reached exactly once, in the order along the band, and the focus indicator surrounds both its star and its label
