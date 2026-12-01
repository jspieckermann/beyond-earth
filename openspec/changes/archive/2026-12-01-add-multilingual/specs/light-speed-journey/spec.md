## MODIFIED Requirements

### Requirement: Module entry
Activating "Eintauchen" for "Reisen mit Lichtgeschwindigkeit" on the home screen SHALL open the Modul B experience at its module address in its free-exploration variant. The page SHALL be in the current language (see the localization capability) and have the document title "Reisen mit Lichtgeschwindigkeit · Die Milchstrasse erleben", and keyboard focus SHALL move to its main heading. Without a destination in the address it SHALL start with Proxima Centauri at 10 % of the speed of light. It SHALL NOT ask for the user's location. A visible "Zurück zum Himmel" control SHALL return to the home screen at any time.

#### Scenario: Enter from the home screen
- **WHEN** the user selects the "Reisen mit Lichtgeschwindigkeit" star and activates "Eintauchen"
- **THEN** the travel planner opens with Proxima Centauri and 10 % and the title "Reisen mit Lichtgeschwindigkeit · Die Milchstrasse erleben"

#### Scenario: No location request
- **WHEN** the module opens and is used with every destination
- **THEN** the browser is never asked for the device location

