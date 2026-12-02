## MODIFIED Requirements

### Requirement: One page with an entry and one part
The module SHALL be a single page. From top to bottom it SHALL hold an entry explanation, then the part „Ein Band, viele Lichter“ with its own heading, then „Wie genau weiss man das?“. The page SHALL end without a closing sentence. There SHALL be no scenes, no steps and no buttons to move on. Nothing SHALL move or change unless the user acts.

#### Scenario: Order of the page
- **WHEN** the module opens
- **THEN** the entry comes first, then „Ein Band, viele Lichter“ as the only part, then „Wie genau weiss man das?“, and no closing sentence follows

#### Scenario: Nothing changes by itself
- **WHEN** the user waits two minutes without any input
- **THEN** nothing on the page has moved and nothing has been announced

### Requirement: Entry explanation for lay people
Below the main heading, the page SHALL show, large, „Dein Auge sieht nur eine Farbe des Himmels. Hier sind die anderen.“ After it SHALL come the explanation, without technical terms. It SHALL have three short paragraphs:
1. that light is a wave in every length, from radio waves kilometres long to gamma rays shorter than the nucleus of an atom, and that the eye sees only a narrow strip of it, from violet to red;
2. that the sky looks different in every kind of light (cold dust gives off heat, fast particles broadcast radio waves, the most violent outbursts send gamma rays), and that the centre of the Milky Way hides from the eye behind dust;
3. that what is seen at night is only one view of many, and that five of them can be switched further down.

The entry SHALL be text only, without a drawing.

#### Scenario: Entry first
- **WHEN** the module opens
- **THEN** „Dein Auge sieht nur eine Farbe des Himmels. Hier sind die anderen.“ is the first text below the page heading, followed by the three paragraphs of the explanation and no drawing

### Requirement: Five views of the band
„Ein Band, viele Lichter“ SHALL show a wide picture of the central Milky Way band and, below it, a slider through exactly five views in this order, with their names below its stops: „Sichtbar“, „Nahes Infrarot“, „Fernes Infrarot“, „Radio“, „Gamma“. Exactly one view SHALL be chosen. When the page opens, the chosen view SHALL be „Sichtbar“. While dragging, the pictures of the two neighbouring views SHALL blend into each other; letting go SHALL settle on the nearest view with a soft cross-fade. Choosing a view SHALL show the view's sentence below the picture:
- **Sichtbar:** „So sieht dein Auge die Milchstrasse. Die dunklen Flecken sind keine Lücken, das ist Staub.“
- **Nahes Infrarot:** „Hinter dem Staub: Milliarden Sterne, die dein Auge nie sehen wird.“
- **Fernes Infrarot:** „Jetzt leuchtet der Staub selbst. Aus ihm entstehen neue Sterne.“
- **Radio:** „Schnelle Teilchen in den Magnetfeldern der Galaxie. Und mittendrin etwas, das funkt.“
- **Gamma:** „Spuren eines Ausbruchs aus dem Zentrum, grösser als die halbe Milchstrasse.“

All five pictures SHALL show exactly the same part of the sky, so that switching changes what is seen but not where. The module SHALL NOT offer "Bild teilen" or any picture card.

Below the sentence SHALL stand two short parts of at most three sentences each: „Was du siehst“, what the picture shows compared with the eye, and „Was nur dieses Licht verrät“, what can be learned from this light that the eye cannot reveal (for „Sichtbar“ headed „Wo dein Auge an seine Grenze stösst“, saying that the view ends behind the dust). The two parts SHALL NOT be announced when the view changes.

#### Scenario: What a view reveals
- **WHEN** the user chooses „Radio“ while exploring freely
- **THEN** „Was du siehst“ names the smooth band without stars or dust, the arcs and the bright centre, and „Was nur dieses Licht verrät“ names the magnetic fields, the traces of old star explosions and the discovery of Sagittarius A* in 1974

#### Scenario: Starts with the visible view
- **WHEN** the module opens
- **THEN** „Sichtbar“ is chosen and its sentence „So sieht dein Auge die Milchstrasse. Die dunklen Flecken sind keine Lücken, das ist Staub.“ is shown

#### Scenario: Switch to near infrared
- **WHEN** the user chooses „Nahes Infrarot“
- **THEN** the picture shows the near-infrared survey of the same part of the sky, and „Hinter dem Staub: Milliarden Sterne, die dein Auge nie sehen wird.“ is shown

#### Scenario: Nothing to share
- **WHEN** the user chooses any view
- **THEN** no "Bild teilen" control is shown

#### Scenario: Same part of the sky
- **WHEN** the user switches through all five views
- **THEN** each picture has the same size and frame, and the galactic centre sits at the same place in each

## REMOVED Requirements

### Requirement: Two variants
**Reason**: The guided main journey was replaced on 2 Dec 2026 by the tutorial "Die Reise" (see the-journey), which shows pictures of the modules and does not embed them; the short main-journey variant is no longer used.
**Migration**: None for users: Modul E always shows the full experience at its address. Code that embedded the component with `variant="hauptreise"` or listened to `completed` does not exist; the component no longer has these inputs and outputs.
