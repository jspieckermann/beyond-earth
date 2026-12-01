## MODIFIED Requirements

### Requirement: Module entry
Activating "Eintauchen" for "Das galaktische Jahr" on the home screen, or "Wie lange dauert eine Runde um die Galaxie?" in Modul A, SHALL open the Modul C experience at its module address in its free-exploration variant. The page SHALL be in the current language (see the localization capability), have the document title "Das galaktische Jahr · Die Milchstrasse erleben", start at its top with the Sun at today's place and move keyboard focus to its main heading. It SHALL NOT ask for the user's location. A visible "Zurück zum Himmel" control SHALL return to the home screen at any time.

#### Scenario: Enter from the home screen
- **WHEN** the user selects the "Das galaktische Jahr" star and activates "Eintauchen"
- **THEN** Modul C opens with the title "Das galaktische Jahr · Die Milchstrasse erleben" and focus on its main heading

#### Scenario: Enter from Modul A
- **WHEN** the user activates "Wie lange dauert eine Runde um die Galaxie?" in the fact sheet of "Die ganze Milchstrasse"
- **THEN** Modul C opens at the top of its page

#### Scenario: No location request
- **WHEN** the module opens and is used through all its parts
- **THEN** the browser is never asked for the device location

