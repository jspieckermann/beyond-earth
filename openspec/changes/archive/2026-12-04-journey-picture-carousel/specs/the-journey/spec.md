## ADDED Requirements

### Requirement: One picture at a time
Every card SHALL show one picture at a time, centred: on phones below the card's text, on tablets held sideways and desktops in the column right of the text. On phones the picture SHALL be about 40 % of the screen height and at most 400 px high; on tablets and desktops it SHALL fill the width of its column and be at most about 60 % of the screen height. The card's other pictures SHALL NOT be shown next to it.

A card with several pictures SHALL be a carousel:
- „Vorheriges Bild“ and „Nächstes Bild“ SHALL stand beside the picture as controls; „Vorheriges Bild“ SHALL NOT be available at the first picture and „Nächstes Bild“ SHALL NOT be available at the last;
- small dots below the picture, one per picture with the shown one highlighted, and the text „Bild 2 von 3“ SHALL show which picture is shown; the dots are no controls;
- a card SHALL always open at its first picture; a language change SHALL keep the shown picture;
- when the shown picture changes, the new one SHALL slide in briefly from the side it comes from, and when the system requests reduced motion it SHALL replace the old one at once;
- nothing SHALL move on to another picture without the user's action.

A card with one picture SHALL show it without these controls, dots and text. The controls SHALL have visible focus indicators and touch targets of at least 44 × 44 CSS px and be named in the current language; the shown picture keeps its text alternative.

#### Scenario: Card with three pictures
- **WHEN** card 1 is shown
- **THEN** only the picture of the Earth at the start is shown, with „Bild 1 von 3“ and three dots, the first highlighted
- **AND** „Nächstes Bild“ is available and „Vorheriges Bild“ is not

#### Scenario: Step through the pictures
- **WHEN** the user activates „Nächstes Bild“ twice on card 1
- **THEN** the picture of the whole Milky Way is shown with „Bild 3 von 3“, and „Nächstes Bild“ is no longer available

#### Scenario: Card with one picture
- **WHEN** card 2 is shown
- **THEN** its one picture is shown without „Vorheriges Bild“, „Nächstes Bild“, dots or „Bild 1 von 1“

#### Scenario: New card starts at its first picture
- **WHEN** the user shows the second picture of card 4, turns to card 5 and back to card 4
- **THEN** card 5 and then card 4 each show their first picture

#### Scenario: Language change keeps the picture
- **WHEN** the second picture of card 5 is shown in German and the user switches the language to English
- **THEN** the English version of the second picture is shown with „Picture 2 of 2“

#### Scenario: Reasonable size on a phone
- **WHEN** card 1 is shown at 390 × 844 px
- **THEN** the picture stands centred below the text, at most 400 px high, and the heading, the picture, „Eintauchen“ and „Weiter“ are visible without scrolling

#### Scenario: Reasonable size on a desktop
- **WHEN** card 1 is shown at 1440 × 900 px
- **THEN** one desktop picture stands right of the text, at most 60 % of the screen height high

## MODIFIED Requirements

### Requirement: Guidance through the cards
Every card SHALL show six dots, one per card, with the current card highlighted; each dot SHALL be a control with the name of its card that shows that card. Cards 2 to 6 SHALL offer „Zurück“, which shows the previous card; cards 1 to 5 SHALL offer „Weiter“, which shows the next card. On touch screens a horizontal swipe SHALL show the next or previous card; on the picture of a card with several pictures it SHALL first show the next or previous picture, and only a swipe beyond the last (or before the first) picture SHALL show the next (or previous) card. While focus is inside the journey and not in a text field, the left and right arrow keys SHALL show the previous or next card. Nothing SHALL move on without the user's action. A "Zurück zum Himmel" control SHALL lead to the home screen on every card. The journey SHALL store nothing; it always starts at card 1.

#### Scenario: Next and back
- **WHEN** the user activates „Weiter“ on card 3 and then „Zurück“ on card 4
- **THEN** card 4 and then card 3 are shown

#### Scenario: Jump with a dot
- **WHEN** the user activates the fifth dot on card 1
- **THEN** card 5 for "Das Unsichtbare" is shown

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

### Requirement: Responsive layout
The journey SHALL work from 320 px wide phones to desktop screens without horizontal scrolling and with nothing cut off. On phones the card's text SHALL stand above its picture, which stands centred below it, and the controls SHALL stay reachable at the bottom. On tablets held sideways and desktops the text SHALL stand on the left and the picture on the right.

#### Scenario: Small phone
- **WHEN** card 4 is shown at 320 × 640 px
- **THEN** there is no horizontal scrolling, and „Eintauchen“, „Nächstes Bild“, „Zurück“ and „Weiter“ can be reached

#### Scenario: Desktop
- **WHEN** card 2 is shown at 1440 × 900 px
- **THEN** the text stands left of the picture
