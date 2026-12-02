# the-unseen Specification

## Purpose

Modul E "Das Unsichtbare": on one page, users see how little of the Milky Way their eyes can see. They switch the band of the Milky Way between five kinds of light and see what each one reveals that the eye cannot.

## Requirements

### Requirement: Module entry
Activating "Eintauchen" for "Das Unsichtbare" on the home screen SHALL open the Modul E experience at its module address in its free-exploration variant. The page SHALL be in the current language (see the localization capability), have the document title "Das Unsichtbare · Die Milchstrasse erleben", start at its top and move keyboard focus to its main heading. It SHALL NOT ask for the user's location. A visible "Zurück zum Himmel" control SHALL return to the home screen at any time.

#### Scenario: Enter from the home screen
- **WHEN** the user selects the "Das Unsichtbare" star and activates "Eintauchen"
- **THEN** Modul E opens with the title "Das Unsichtbare · Die Milchstrasse erleben" and focus on its main heading

#### Scenario: No location request
- **WHEN** the module opens and is used through all its parts
- **THEN** the browser is never asked for the device location

### Requirement: One page with an entry and one part
The module SHALL be a single page. From top to bottom it SHALL hold an entry explanation, then the part „Ein Band, viele Lichter“ with its own heading, then „Wie genau weiss man das?“. In free exploration the page SHALL end without a closing sentence. There SHALL be no scenes, no steps and no buttons to move on. Nothing SHALL move or change unless the user acts.

#### Scenario: Order of the page
- **WHEN** the module opens
- **THEN** the entry comes first, then „Ein Band, viele Lichter“ as the only part, then „Wie genau weiss man das?“, and no closing sentence follows

#### Scenario: Nothing changes by itself
- **WHEN** the user waits two minutes without any input
- **THEN** nothing on the page has moved and nothing has been announced

### Requirement: Entry explanation for lay people
Below the main heading, the page SHALL show, large, „Dein Auge sieht nur eine Farbe des Himmels. Hier sind die anderen.“ After it SHALL come the explanation, without technical terms. In free exploration it SHALL have three short paragraphs:
1. that light is a wave in every length, from radio waves kilometres long to gamma rays shorter than the nucleus of an atom, and that the eye sees only a narrow strip of it, from violet to red;
2. that the sky looks different in every kind of light (cold dust gives off heat, fast particles broadcast radio waves, the most violent outbursts send gamma rays), and that the centre of the Milky Way hides from the eye behind dust;
3. that what is seen at night is only one view of many, and that five of them can be switched further down.

The main-journey variant SHALL show the explanation in two sentences instead. The entry SHALL be text only, without a drawing.

#### Scenario: Entry first
- **WHEN** the module opens
- **THEN** „Dein Auge sieht nur eine Farbe des Himmels. Hier sind die anderen.“ is the first text below the page heading, followed by the three paragraphs of the explanation and no drawing

### Requirement: Five views of the band
„Ein Band, viele Lichter“ SHALL show a wide picture of the central Milky Way band and, below it, a slider through exactly five views in this order, with their names below its stops: „Sichtbar“, „Nahes Infrarot“, „Fernes Infrarot“, „Radio“, „Gamma“. Exactly one view SHALL be chosen. When the page opens, the chosen view SHALL be „Sichtbar“. While dragging, the pictures of the two neighbouring views SHALL blend into each other; letting go SHALL settle on the nearest view with a soft cross-fade. Choosing a view SHALL show the view's sentence and explanation (main journey) below the picture:
- **Sichtbar:** „So sieht dein Auge die Milchstrasse. Die dunklen Flecken sind keine Lücken, das ist Staub.“ / Dunkle Wolken aus Staub verdecken das Zentrum.
- **Nahes Infrarot:** „Hinter dem Staub: Milliarden Sterne, die dein Auge nie sehen wird.“ / Infrarot geht durch den Staub fast ungehindert hindurch.
- **Fernes Infrarot:** „Jetzt leuchtet der Staub selbst. Aus ihm entstehen neue Sterne.“ / Der Staub ist kalt, aber nicht ganz kalt. Seine Wärme ist dieses Licht.
- **Radio:** „Schnelle Teilchen in den Magnetfeldern der Galaxie. Und mittendrin etwas, das funkt.“ / Elektronen, fast so schnell wie das Licht, senden in den Magnetfeldern der Milchstrasse Radiowellen aus. Der grosse Bogen sind die Reste alter Sternexplosionen. Im hellen Zentrum liegt Sagittarius A*.
- **Gamma:** „Spuren eines Ausbruchs aus dem Zentrum, grösser als die halbe Milchstrasse.“ / Die Blasen wurden erst 2010 entdeckt. Woher sie genau kommen, wird noch erforscht.

All five pictures SHALL show exactly the same part of the sky, so that switching changes what is seen but not where. The module SHALL NOT offer "Bild teilen" or any picture card.

In free exploration, the explanation SHALL be replaced by two short parts of at most three sentences each: „Was du siehst“, what the picture shows compared with the eye, and „Was nur dieses Licht verrät“, what can be learned from this light that the eye cannot reveal (for „Sichtbar“ headed „Wo dein Auge an seine Grenze stösst“, saying that the view ends behind the dust). The two parts SHALL NOT be announced when the view changes. The main-journey variant SHALL show the explanation instead.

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

### Requirement: Survey pictures
The five views SHALL use real images from sky surveys, bundled with the application. They SHALL NOT be drawings. Each SHALL be cut to the same section of the sky: galactic longitude −90° to +90° with the centre in the middle, and galactic latitude −60° to +60°. The images SHALL be served in sizes for small and large screens. Below every survey picture, a small credit line SHALL name the survey, its source and its licence. Every picture SHALL have a text alternative, and for each view that text SHALL say what changes compared with „Sichtbar“ (for example „Der Staub verschwindet, in der Mitte leuchtet ein heller Bauch aus Sternen.“). In night mode the pictures SHALL be tinted red and dimmed like every picture of the application.

#### Scenario: Credit line
- **WHEN** the user chooses „Radio“
- **THEN** a credit line below the picture names the radio survey, its source and its licence

#### Scenario: Text alternative says what changes
- **WHEN** the user chooses „Nahes Infrarot“
- **THEN** the picture's text alternative says that the dust disappears and a bright bulge of stars shines in the middle

### Requirement: Fact sheet
The module SHALL offer one „Wie genau weiss man das?“ at the end of the page. Its sheet SHALL explain:
- that the colours of the invisible views are translated, bright meaning "a lot of this light";
- that from the direction of the centre only about a trillionth of the visible light gets through the dust;
- that Karl Jansky caught the first radio waves from the Milky Way in the early 1930s;
- the sources of the sky pictures.

It SHALL close with its close control or Escape, returning focus to the control that opened it.

#### Scenario: Colours and sources disclosed
- **WHEN** the user opens „Wie genau weiss man das?“
- **THEN** the sheet says that the colours are translated, names Karl Jansky and names the sources of the sky pictures

### Requirement: Entry from Modul A
The module SHALL be reachable from the home screen and from Modul A's branch "Was verbirgt der Staub?". Arriving from Modul A SHALL scroll the page to „Ein Band, viele Lichter“ and move focus to its heading. An unknown target part SHALL be ignored, so the page starts at its top. The module SHALL contain no links to other modules.

#### Scenario: From Modul A
- **WHEN** the user activates "Was verbirgt der Staub?" in Modul A
- **THEN** Modul E opens at „Ein Band, viele Lichter“ with focus on that part's heading

#### Scenario: No links out
- **WHEN** the user goes through the page with the fact sheet open
- **THEN** the only links leave to the home screen and to the settings

### Requirement: Two variants
The module SHALL support two variants:
- **Freies Erkunden** (used at the module address): everything described above.
- **Hauptreise** (for embedding in the later guided journey): the entry in short form; „Ein Band, viele Lichter“ with only the views „Sichtbar“, „Nahes Infrarot“ and „Radio“; the fact sheet as a small control. At the end it SHALL show „Und alles, was du hier siehst, ist alt. Licht braucht Zeit.“ and "Weiter", which only signals completion to the embedding journey.

#### Scenario: Main-journey variant
- **WHEN** the module runs in the main-journey variant
- **THEN** only the views „Sichtbar“, „Nahes Infrarot“ and „Radio“ are shown

#### Scenario: Completion signalled
- **WHEN** the user activates "Weiter" in the main-journey variant
- **THEN** the module signals completion to the embedding journey and navigates nowhere by itself

### Requirement: Completion marks the module explored
Choosing a view other than „Sichtbar“ SHALL mark the module as explored, so the home screen shows its star in the explored style.

#### Scenario: Explored by switching
- **WHEN** the user chooses „Radio“ and goes back to the home screen
- **THEN** the "Das Unsichtbare" star is shown in the explored style

#### Scenario: Not yet explored
- **WHEN** the user only scrolls through the page and goes back
- **THEN** the module is not marked as explored

### Requirement: Silence
The module SHALL NOT play any sound, SHALL NOT read any text aloud and SHALL NOT vibrate.

#### Scenario: No vibration
- **WHEN** vibration is switched on and the user switches through all five views
- **THEN** no vibration is triggered

### Requirement: Reduced motion
When the system requests reduced motion, the views SHALL switch at once, without a cross-fade or zoom (while dragging, the pictures still follow the finger), and arriving from Modul A SHALL jump to the part without smooth scrolling.

#### Scenario: No cross-fade
- **WHEN** reduced motion is requested and the user chooses „Gamma“
- **THEN** the gamma picture replaces the previous one at once

### Requirement: Accessibility
The module SHALL meet WCAG 2.1 AA. It SHALL report zero automated accessibility (axe) violations with each of the five views chosen, with the fact sheet open, and in day and night mode. The views SHALL be a slider with a label, whose arrow keys move one whole view and whose value is announced as the name of the view. The view's sentence SHALL be announced once when the view changes. Controls SHALL have visible focus indicators and touch targets of at least 44 × 44 CSS px. Text SHALL keep a contrast ratio of at least 4.5:1.

#### Scenario: Automated check
- **WHEN** an axe scan runs with „Sichtbar“, with „Gamma“ and with the fact sheet open, in day and night mode
- **THEN** it reports zero violations

#### Scenario: Keyboard only
- **WHEN** a keyboard user focuses the views and presses the right arrow key
- **THEN** „Nahes Infrarot“ is chosen and its sentence is announced once

### Requirement: Responsive layout
The module SHALL work from 320 px wide phones to desktop screens without horizontal scrolling and with nothing cut off. On phones and upright tablets everything SHALL follow in one column, and the names of the views below the slider SHALL wrap onto more lines when needed, without overlapping. On wide screens (and tablets held sideways) the picture of the band SHALL span the content width.

#### Scenario: Small phone
- **WHEN** the module is shown at 320 × 640 px
- **THEN** there is no horizontal scrolling, the whole picture of the band is visible, and all five view controls can be reached

### Requirement: Privacy and loading
The module SHALL work without an account and SHALL NOT load resources from third-party servers. Of the views, only the picture of the chosen view SHALL be loaded. The module SHALL NOT read or store personal data such as the birth year.

#### Scenario: No third-party requests
- **WHEN** the user switches through all views
- **THEN** every requested resource comes from the application's own origin
