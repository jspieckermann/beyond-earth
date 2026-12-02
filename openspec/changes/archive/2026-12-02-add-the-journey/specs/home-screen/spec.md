## MODIFIED Requirements

### Requirement: Journey entry
The home screen SHALL offer a "Die Reise" action that leads to the first card of the tutorial "Die Reise" (see the the-journey capability). The action SHALL always carry this name and look like the other actions. The home screen SHALL stay the start page: the tutorial SHALL NOT open by itself, also not on the first visit.

#### Scenario: Repeat the journey
- **WHEN** the user activates "Die Reise"
- **THEN** card 1 of the tutorial, the card of Modul A, is shown

#### Scenario: First visit
- **WHEN** the application is opened for the first time
- **THEN** the home screen is shown, not the tutorial

### Requirement: Placeholder destinations
Until the linked features exist, every destination reachable from the home screen (Meine Sterne) SHALL show a calm placeholder page naming the destination and offering a way back to the home screen. A destination whose feature exists SHALL open that feature instead. All five modules (Modul A "Die Reise nach draussen", Modul B "Reisen mit Lichtgeschwindigkeit", Modul C "Das galaktische Jahr", Modul D "Licht als Zeitmaschine", Modul E "Das Unsichtbare") , "Heute Nacht" and the tutorial "Die Reise" SHALL open their experiences, and the settings control SHALL open the settings page with the switches for night mode and vibration. The addresses of the removed modules "Die Sandkorn-Welt" and "Sterne zählen" SHALL lead back to the home screen like any unknown module address.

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
