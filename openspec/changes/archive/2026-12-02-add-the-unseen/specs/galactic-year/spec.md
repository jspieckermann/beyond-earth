## MODIFIED Requirements

### Requirement: Fact sheet
Each part SHALL offer "Wie genau weiss man das?", which opens a fact sheet with that part's facts and closes with its close control or Escape, returning focus to the control that opened it:
- **Eine Runde:** that the Sun moves with all its planets, the whole Solar System, around the centre at about 230 km/s; why the motion is not felt (everything around us moves along, like in a calmly flying plane); the distance to the centre of about 26.000 light-years; that measurements give a galactic year of about 210 to 250 million years and the module uses 230; that the orbit is drawn as a circle and the Sun crosses the middle of the disc every 30 to 40 million years; that the visible stars and gas are not enough to hold the Sun on its orbit.
- **Zurückdrehen:** how rounds are calculated; that the fine rings show the rounds the Sun had completed by the time shown, and that "about 20" is rounded: with the measured 210 to 250 million years per round it would be 18 to 22; that the spiral arms stand still in the picture although in reality they turn more slowly; that the Earth globes are simplified drawings, not reconstructions; that our species exists for about 300.000 years, about an eighth of a percent of a round; that the neighbouring stars move along at almost the same speed; that the Milky Way picture is a reconstruction from measurements, with its source (NASA/JPL-Caltech/ESO/R. Hurt).

No fact sheet SHALL offer a branch to another module. (The former branch "Was hält die Sonne auf ihrer Bahn?" to "Das Unsichtbare" is dropped, because Modul E no longer explains dark matter.)

#### Scenario: Calculation disclosed
- **WHEN** the user opens the fact sheet of "Eine Runde"
- **THEN** it states that the module uses 230 million years per round and that measurements range from about 210 to 250 million years

#### Scenario: Drawings labelled
- **WHEN** the user opens the fact sheet of "Zurückdrehen"
- **THEN** it states that the Earth globes are simplified drawings and names the source of the Milky Way picture

#### Scenario: Branch to the invisible
- **WHEN** the user opens the fact sheet of "Eine Runde"
- **THEN** it says that the visible stars and gas are not enough to hold the Sun, and offers no branch "Was hält die Sonne auf ihrer Bahn?" to "Das Unsichtbare"

### Requirement: Two variants
The module SHALL support two variants:
- **Freies Erkunden** (used at the module address): all main and in-between stations, and the fact sheets.
- **Hauptreise** (for embedding in the later guided journey): the same page with only the stations today, 1, 2 and 3 rounds back. At the end of the page it SHALL show „Und all das kannst du sehen. Heute Nacht, über dir.“ and "Weiter: Rausgehen", which signals completion to the embedding journey.

#### Scenario: Main-journey variant
- **WHEN** the module runs in the main-journey variant
- **THEN** the time slider offers only today, 1, 2 and 3 rounds back

#### Scenario: Completion signalled
- **WHEN** the user activates "Weiter: Rausgehen" in the main-journey variant
- **THEN** the module signals completion to the embedding journey
