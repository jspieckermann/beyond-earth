## MODIFIED Requirements

### Requirement: Branches and travel links
In free exploration the module SHALL offer these optional branches, each leading to the named module's destination:
- in the fact sheet of "Das Sonnensystem", "Mit Lichtgeschwindigkeit weiterreisen" leads to the travel planner "Reisen mit Lichtgeschwindigkeit" (B), with Proxima Centauri as destination;
- in every close-up (planets, Moon, Sun, Earth, Voyager 1, neighbouring stars, parts of the Milky Way, galaxies of the Local Group and places of the universe), "Wie lange bräuchte ich dorthin?" leads to "Reisen mit Lichtgeschwindigkeit" (B) with that object as destination, remembering the stage and close-up to return to;
- in the fact sheet of "Die ganze Milchstrasse", "Wie lange dauert eine Runde um die Galaxie?" leads to "Das galaktische Jahr" (C) and "Was verbirgt der Staub?" to "Das Unsichtbare" (E), opening it at its part „Ein Band, viele Lichter“.
"Benachbarte Sternensysteme" SHALL NOT offer a branch to "Die Sandkorn-Welt", which no longer exists. No stage SHALL offer a branch to "Licht als Zeitmaschine" (D), which stands on its own.

#### Scenario: No branch to the sand-grain world
- **WHEN** the view rests at "Benachbarte Sternensysteme"
- **THEN** no "Wie leer ist das wirklich?" branch is shown

#### Scenario: No branch to the time machine
- **WHEN** the view rests at "Die Lokale Gruppe"
- **THEN** no "Licht als Zeitmaschine" branch is shown

#### Scenario: How long to get there
- **WHEN** the user opens the Andromeda close-up at "Die Lokale Gruppe" and activates "Wie lange bräuchte ich dorthin?"
- **THEN** the travel planner opens with Andromeda as destination

#### Scenario: Light-time branch
- **WHEN** the user activates "Mit Lichtgeschwindigkeit weiterreisen" in the fact sheet of "Das Sonnensystem"
- **THEN** the travel planner opens with Proxima Centauri as destination

#### Scenario: Branch to the unseen
- **WHEN** the view rests at "Die ganze Milchstrasse" and the user activates "Was verbirgt der Staub?" in its fact sheet
- **THEN** Modul E "Das Unsichtbare" opens at „Ein Band, viele Lichter“
