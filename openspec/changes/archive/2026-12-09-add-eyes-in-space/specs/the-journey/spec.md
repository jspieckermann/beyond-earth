## RENAMED Requirements

- FROM: `### Requirement: Six cards at their own addresses`
- TO: `### Requirement: Seven cards at their own addresses`

## MODIFIED Requirements

### Requirement: Seven cards at their own addresses
The tutorial "Die Reise" SHALL open at `/reise` in the current language (see the localization capability), with the document title "Die Reise · Die Milchstrasse erleben". It SHALL start directly with the card of Modul A and consist of seven cards in this order, each at its own address:

| No. | Card | Address |
| --- | --- | --- |
| 1 | Die Reise nach draussen (Modul A) | `/reise` |
| 2 | Reisen mit Lichtgeschwindigkeit (Modul B) | `/reise/lichtgeschwindigkeit` |
| 3 | Das galaktische Jahr (Modul C) | `/reise/galaktisches-jahr` |
| 4 | Licht als Zeitmaschine (Modul D) | `/reise/zeitmaschine` |
| 5 | Das Unsichtbare (Modul E) | `/reise/das-unsichtbare` |
| 6 | Die Augen im All (Modul F) | `/reise/augen-im-all` |
| 7 | Und jetzt: raus | `/reise/heute-nacht` |

There SHALL be no welcome card before the card of Modul A.

Every card SHALL fill the screen. An unknown card address SHALL show card 1 at `/reise`. The browser's back navigation SHALL show the card shown before. The journey SHALL NOT open by itself; it is reached through "Die Reise" on the home screen or its address.

#### Scenario: Open the journey
- **WHEN** the user opens `/reise`
- **THEN** card 1 for "Die Reise nach draussen" is shown with the title "Die Reise · Die Milchstrasse erleben"

#### Scenario: Card of Modul F
- **WHEN** the user opens `/reise/augen-im-all`
- **THEN** card 6 for "Die Augen im All" is shown

#### Scenario: Unknown card
- **WHEN** the user opens `/reise/irgendwas`
- **THEN** card 1 is shown at `/reise`

### Requirement: Module cards
Cards 1 to 6 SHALL each introduce one module, A to F, with:
- above the heading, small: „Modul A · 1 von 7“ (the module's letter, the card's number);
- the module's title as heading;
- the module's line from the home screen (for example „Was hinter dem Staub liegt.“);
- two or three sentences on what one does in the module, not what one learns, in the current language;
- one to three screenshots of the module (see "Module pictures");
- „Eintauchen“, which opens the module at its own address;
- „Schon vertieft“ next to the card's number when the module counts as explored on the device.

The descriptions SHALL be:
- **A:** „Zoom selbst hinaus: von der Erde über das Sonnensystem und die Leere zwischen den Sternen bis zum ganzen Universum. Tippe einen Planeten an und sieh, wie alt du dort wärst.“
- **B:** „Such dir ein Ziel und ein Tempo. Dann siehst du, wie lange die Reise dauert und wer ankommt: du, deine Urenkel oder niemand, den du je kennen wirst.“
- **C:** „Dreh die Sonne auf ihrer Bahn um das Zentrum zurück, Runde um Runde. Eine kleine Erde zeigt, wie unser Planet zu jeder Zeit aussah, bis zu seiner Entstehung.“
- **D:** „Gib dein Geburtsjahr ein und finde den Stern, dessen Licht damals losgeflogen ist. Dann scroll die Lichtleiste hinunter, vom Mond bis zum ältesten Licht des Universums.“
- **E:** „Schalte das Band der Milchstrasse zwischen fünf Arten von Licht um, vom sichtbaren Licht bis zu Gammastrahlen. Jede zeigt etwas, das dein Auge nie sehen wird.“
- **F:** „Blättere durch die schönsten Bilder von Hubble und Webb, vom Nächsten bis zum Fernsten. Zoom hinein in die Details, und leg an zwei Orten die Bilder beider Teleskope übereinander.“

#### Scenario: Card of Modul B
- **WHEN** card 2 is shown
- **THEN** it shows „Modul B · 2 von 7“, the heading "Reisen mit Lichtgeschwindigkeit", „Acht Minuten bis zur Sonne. Dann weiter.“, its description and its picture

#### Scenario: Card of Modul F
- **WHEN** card 6 is shown
- **THEN** it shows „Modul F · 6 von 7“, the heading "Die Augen im All", „Das All, so nah wie nie.“, its description and its first picture

#### Scenario: Dive in
- **WHEN** the user activates „Eintauchen“ on card 2
- **THEN** Modul B opens at `/module/lichtgeschwindigkeit`, and the browser's back navigation shows card 2 again

#### Scenario: Dive into Modul F
- **WHEN** the user activates „Eintauchen“ on card 6
- **THEN** Modul F opens with its start at `/module/augen-im-all`

#### Scenario: Already explored
- **WHEN** Modul B counts as explored and card 2 is shown
- **THEN** „Schon vertieft“ is shown next to „Modul B · 2 von 7“, and on card 1 (Modul A, not explored) it is not

### Requirement: Closing card
Card 7 SHALL show the heading „Und jetzt: raus“, the line „Und all das kannst du sehen. Heute Nacht, über dir.“, „Heute Nacht zeigt dir, was du von deinem Ort aus mit blossem Auge sehen kannst, und wo es steht.“, one screenshot of "Heute Nacht", a control „Heute Nacht öffnen“ that opens "Heute Nacht", and a control „Zum Himmel“ that leads to the home screen.

#### Scenario: Open Heute Nacht
- **WHEN** the user activates „Heute Nacht öffnen“ on card 7
- **THEN** the Heute-Nacht page is shown

### Requirement: Module pictures
The cards SHALL show real screenshots of the application, not illustrations. Each picture SHALL exist in German and English, and in a phone version (portrait) and a desktop version (landscape). A card SHALL show the pictures of the current language, and SHALL switch to the other language's pictures at once when the language changes; on phones it SHALL show the phone versions, on tablets and desktops the desktop versions. The pictures per card SHALL be:

| Card | Pictures |
| --- | --- |
| 1 (A) | the Earth at the start; the solar system; the whole Milky Way |
| 2 (B) | the arrival of a journey to Proxima Centauri at 1 % of the speed of light, with both clocks and the generations |
| 3 (C) | the Milky Way from above with the Sun turned back one round (230 million years) and the Earth of that time |
| 4 (D) | Arktur as the birth star (birth year 1989) in its constellation; a part of the light ladder |
| 5 (E) | the band in visible light; the band in near infrared |
| 6 (F) | the start with Hubble and Webb; picture 12, Webb's Kosmische Klippen, with its text |
| 7 | "Heute Nacht" for Hamburg on 26 November 2026, with Saturn as an object |

The pictures SHALL contain no personal data beyond these fixed examples. Every picture SHALL have a text alternative in both languages that says what it shows of the module. In night mode the pictures SHALL be tinted red and dimmed like every picture of the application.

#### Scenario: English pictures
- **WHEN** the language is English and card 2 is shown on a phone
- **THEN** the picture is the English phone screenshot of Modul B, and its text alternative is in English

#### Scenario: Language change
- **WHEN** card 5 is shown in German and the user switches the language to English
- **THEN** card 5 shows the English screenshots without leaving the card

#### Scenario: Desktop pictures
- **WHEN** card 1 is shown at 1440 × 900 px
- **THEN** it shows the desktop screenshots of Modul A

#### Scenario: Pictures of Modul F
- **WHEN** card 6 is shown and the user activates „Nächstes Bild“
- **THEN** the screenshot of the start is followed by the screenshot of the Kosmische Klippen with its text, with „Bild 2 von 2“

### Requirement: Guidance through the cards
Every card SHALL show seven dots, one per card, with the current card highlighted; each dot SHALL be a control with the name of its card that shows that card. Cards 2 to 7 SHALL offer „Zurück“, which shows the previous card; cards 1 to 6 SHALL offer „Weiter“, which shows the next card. On touch screens a horizontal swipe SHALL show the next or previous card; on the picture of a card with several pictures it SHALL first show the next or previous picture, and only a swipe beyond the last (or before the first) picture SHALL show the next (or previous) card. While focus is inside the journey and not in a text field, the left and right arrow keys SHALL show the previous or next card. Nothing SHALL move on without the user's action. A "Zurück zum Himmel" control SHALL lead to the home screen on every card. The journey SHALL store nothing; it always starts at card 1.

#### Scenario: Next and back
- **WHEN** the user activates „Weiter“ on card 3 and then „Zurück“ on card 4
- **THEN** card 4 and then card 3 are shown

#### Scenario: Jump with a dot
- **WHEN** the user activates the fifth dot on card 1
- **THEN** card 5 for "Das Unsichtbare" is shown

#### Scenario: From Modul F to the closing card
- **WHEN** the user activates „Weiter“ on card 6
- **THEN** card 7 „Und jetzt: raus“ is shown

#### Scenario: Arrow keys
- **WHEN** focus is on card 2 and the user presses the right arrow key
- **THEN** card 3 is shown

#### Scenario: Swipe through the pictures, then the card
- **WHEN** on a touch screen the user swipes left on the picture of card 1 three times
- **THEN** the second picture, then the third picture of card 1, and then card 2 are shown

#### Scenario: Swipe beside the picture
- **WHEN** on a touch screen the user swipes left on the text of card 1 while its first picture is shown
- **THEN** card 2 is shown

#### Scenario: No automatic advance
- **WHEN** the user waits two minutes on a card without input
- **THEN** the same card and the same picture are still shown

### Requirement: Accessibility
The journey SHALL meet WCAG 2.1 AA and report zero automated accessibility (axe) violations on card 1, card 2, card 6 and card 7, in day and night mode and in English. Each card SHALL have its title as main heading; when the card changes, focus SHALL move to that heading and „Karte <n> von 7: <Titel>“ SHALL be announced once. The dots SHALL have a text equivalent („Karte 3 von 7“) and the current dot SHALL be marked as current. Controls SHALL have visible focus indicators and touch targets of at least 44 × 44 CSS px. Swiping SHALL only be an additional way; every action SHALL be possible with controls and the keyboard.

#### Scenario: Focus on change
- **WHEN** the user activates „Weiter“ on card 1
- **THEN** focus is on the heading "Reisen mit Lichtgeschwindigkeit" and „Karte 2 von 7: Reisen mit Lichtgeschwindigkeit“ is announced once

#### Scenario: Automated check
- **WHEN** an axe scan runs on card 1, card 2, card 6 and card 7, in day and night mode, and in English
- **THEN** it reports zero violations

### Requirement: Privacy and loading
The journey SHALL work without an account, SHALL NOT store anything on the device and SHALL NOT load resources from third-party servers. Only the pictures of the shown card and its neighbours SHALL be loaded.

#### Scenario: No third-party requests
- **WHEN** the user goes through all seven cards
- **THEN** every requested resource comes from the application's own origin, and nothing new is stored on the device
