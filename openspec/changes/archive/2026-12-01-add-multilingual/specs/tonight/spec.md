## RENAMED Requirements

- FROM: `### Requirement: Places outside Central Europe`
- TO: `### Requirement: Places outside the guide latitudes`

## MODIFIED Requirements

### Requirement: Page entry
Activating the Heute-Nacht card on the home screen SHALL open the Heute-Nacht page at its address. The page SHALL be in the current language (see the localization capability), have the document title "Heute Nacht · Die Milchstrasse erleben", and move keyboard focus to the question „Wo stehst du heute Nacht?“. A visible "Zurück zum Himmel" control SHALL return to the home screen at any time. Opening the page SHALL NOT ask the browser for the device location. When no place is stored, the page SHALL show only the place question; when a place is stored, it SHALL show that place and, below it, what can be seen tonight.

#### Scenario: First visit
- **WHEN** a user without a stored place activates the Heute-Nacht card
- **THEN** the Heute-Nacht page opens with the question „Wo stehst du heute Nacht?“ and an empty place field, without the list
- **AND** the browser is not asked for the device location

#### Scenario: Returning visit
- **WHEN** a user with the stored place "Hamburg" opens the Heute-Nacht page
- **THEN** the place field shows Hamburg and the list for Hamburg is shown below without asking for a place again

#### Scenario: Back to the sky
- **WHEN** the user activates "Zurück zum Himmel"
- **THEN** the home screen is shown

### Requirement: Choosing a place
The page SHALL ask „Wo stehst du heute Nacht?“ and offer two ways. First, one field „Stadt oder Ort suchen“ that shows the chosen place and searches: it SHALL be a combobox with a popup list; from two typed letters on, the list SHALL suggest matching places from a list shipped with the app, at most eight at a time, each with its kind or region, operable with the keyboard (arrows, Enter, Escape). The list SHALL hold towns worldwide, graded by size: in Germany, Austria and Switzerland from 15.000 inhabitants, in the rest of Europe from 50.000, elsewhere from 100.000; and the International Dark Sky Places of Europe. A place SHALL be shown with its name in the current language where a common name in that language exists („Mailand“ in German, "Milan" in English), otherwise with its local name; the search SHALL find a place by its German, English and local name, with and without accents and umlauts. The region SHALL name the state or province and, outside Germany, the country, with the country name in the current language; a dark-sky place SHALL be marked as such („Sternenpark“). Matches SHALL be ordered with names starting with the typed text first, then by population. Without input the list SHALL suggest the stored place and the two dark-sky places nearest to it; without a stored place, the two nearest to the largest listed town in the device's time zone, or two in Germany when there is none. Focusing the field SHALL select the shown name so that it can be typed over; a clear control SHALL empty it. After a choice the list SHALL close and only the chosen place SHALL remain visible, with its region below the field. Loading the list SHALL NOT delay showing the page; if the user types before it is ready, the popup SHALL say that places are being loaded and show the matches as soon as they are. Second, „Meinen Standort verwenden“ directly below the field: only then SHALL the browser be asked for the device location; the position SHALL be rounded to 0,05° in latitude and longitude before it is used or stored, and shown as „Dein Standort“ followed in brackets by the nearest town of the shipped list within 25 km („Dein Standort (Hamburg)“), found on the device without asking any service; without such a town only „Dein Standort“. If the location is refused or unavailable, the page SHALL say so calmly and keep the search available. While no place is chosen, a note SHALL say that the place stays only on this device, rounded to a few kilometres. Only the last chosen place SHALL be kept; choosing another place replaces it. The page SHALL NOT offer a control „Ort vergessen“.

#### Scenario: Search a town
- **WHEN** the user types "Lüne" into the search field
- **THEN** the popup list suggests "Lüneburg" with its region
- **AND** after choosing it the list closes and the field shows "Lüneburg"

#### Scenario: Search a town outside the German-speaking countries
- **WHEN** the app is in English and the user types "Edinb"
- **THEN** the popup list suggests "Edinburgh" with "Scotland, United Kingdom"

#### Scenario: Name in the current language
- **WHEN** the app is in English and the user types "Munich"
- **THEN** the popup list suggests "Munich" with "Bavaria"
- **AND** when the app is in German and the user types "Munich", it suggests "München" with "Bayern"

#### Scenario: Small town outside the German-speaking countries
- **WHEN** the user searches a French town of 20.000 inhabitants
- **THEN** it is not suggested

#### Scenario: Dark-sky place in Europe
- **WHEN** the user types "Galloway"
- **THEN** the popup list suggests the Galloway Forest dark-sky park, marked as „Sternenpark“

#### Scenario: Device location on request only
- **WHEN** the user activates "Meinen Standort verwenden" and allows it at 53,5512° N, 9,9937° E
- **THEN** the place is stored as „Dein Standort (Hamburg)“ at 53,55° N, 10,00° E
- **AND** before the activation the browser had not been asked

#### Scenario: Device location near a town abroad
- **WHEN** the device location is at 40,42° N, 3,70° W
- **THEN** the place is shown as „Dein Standort (Madrid)“

#### Scenario: Device location far from any listed town
- **WHEN** the device location is at 72,00° N, 40,00° W
- **THEN** the place is shown as „Dein Standort“ without a town

#### Scenario: Location refused
- **WHEN** the user activates "Meinen Standort verwenden" and refuses the browser's request
- **THEN** a calm note says the location is not available and the search field stays usable

### Requirement: Places outside the guide latitudes
For a place outside 45° to 56° North, at any longitude, the page SHALL still show conditions, the list, positions, pictures, „Heute nicht zu sehen“, the tips and the facts, but instead of the steps „So findest du es“ each card SHALL show one calm sentence that a guide for this place does not exist yet. For a place between 45° and 56° North the steps SHALL be shown at any longitude, with times in the local time of the place.

#### Scenario: A place in the south
- **WHEN** the device location is at 40,42° N, 3,70° W
- **THEN** the list with positions is shown, and expanded cards say that a guide for this place does not exist yet

#### Scenario: A place west of Central Europe within the latitudes
- **WHEN** the chosen place is London
- **THEN** expanded cards show the steps „So findest du es“, with times in the local time of London

#### Scenario: A place in North America within the latitudes
- **WHEN** the chosen place is Montreal
- **THEN** expanded cards show the steps „So findest du es“, with times in the local time of Montreal
