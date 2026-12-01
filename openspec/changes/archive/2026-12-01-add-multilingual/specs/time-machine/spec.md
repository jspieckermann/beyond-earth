## MODIFIED Requirements

### Requirement: Module entry
Activating "Eintauchen" for "Licht als Zeitmaschine" on the home screen SHALL open the Modul D experience at its module address in its free-exploration variant. The page SHALL be in the current language (see the localization capability), have the document title "Licht als Zeitmaschine · Die Milchstrasse erleben", start at its top and move keyboard focus to its main heading. It SHALL NOT ask for the user's location. A visible "Zurück zum Himmel" control SHALL return to the home screen at any time.

#### Scenario: Enter from the home screen
- **WHEN** the user selects the "Licht als Zeitmaschine" star and activates "Eintauchen"
- **THEN** Modul D opens with the title "Licht als Zeitmaschine · Die Milchstrasse erleben" and focus on its main heading

#### Scenario: No location request
- **WHEN** the module opens and is used through all its parts
- **THEN** the browser is never asked for the device location

