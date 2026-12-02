## MODIFIED Requirements

### Requirement: Fact sheet
The module SHALL offer one „Wie genau weiss man das?“ for both parts, directly below "Bild teilen" in "Dein Geburtsstern"; the light ladder SHALL have no opener of its own. Its sheet SHALL first explain what a light-year is (about 9,46 trillion km, so a star 37 light-years away sends light that is 37 years old), how near stars are measured by parallax (with the picture of a thumb that jumps when one eye is closed) and that Gaia measured almost two billion stars, why the module says "ungefähr" and uses the birth year only, and that light is the fastest messenger there is, and then, for the light ladder, that some distances are uncertain (Deneb about 1.500 to 2.600, Polarstern about 320 to 450 light-years) and the ladder shows the usual value, that naked-eye stars have practically never gone out since their light set off, that the times on Earth are rounded textbook values, that the galactic centre lies behind dense dust so its visible light does not reach us, that for the farthest places the ladder shows the light's travel time and they are much farther away today, and that Voyager 1 is no star but shows how slow everything made by people is.

#### Scenario: Fact sheet of the light ladder
- **WHEN** the user opens „Wie genau weiss man das?“ below "Bild teilen"
- **THEN** it explains parallax and Gaia, and it names the uncertain distances of Deneb and Polarstern and explains that naked-eye stars have practically never gone out

### Requirement: Stands on its own
The module SHALL contain no links to other modules, and no other module SHALL link to it; it SHALL be reached from the home screen and from „Eintauchen“ on its card in the tutorial "Die Reise" only. It SHALL show no reference to "Heute Nacht" and no field for a year other than the birth year.

#### Scenario: No links to other modules
- **WHEN** the user goes through every part of the page, with every fact sheet and reversal open
- **THEN** the only links leave to the home screen and to the settings

## REMOVED Requirements

### Requirement: Two variants
**Reason**: The guided main journey was replaced on 2 Dec 2026 by the tutorial "Die Reise" (see the-journey), which shows pictures of the modules and does not embed them; the short main-journey variant is no longer used.
**Migration**: None for users: Modul D always shows the full experience at its address. Code that embedded the component with `variant="hauptreise"` or listened to `completed` does not exist; the component no longer has these inputs and outputs.
