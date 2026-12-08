## ADDED Requirements

### Requirement: Telescope picture card
The application SHALL be able to create the card "Teleskopbild" for a gallery picture of "Die Augen im All", in the night-sky style, in the current language and with the app name of that language. The card SHALL show the whole picture, not cropped, above the text; the text SHALL be the picture's name and, as a paragraph of its own, its sentence. Below the text the card SHALL show the picture's credit word for word as in the module, with its licence where the licence asks for it, for example „Bild: NASA, ESA, CSA, STScI“. The card SHALL show no logos. The preview's text alternative SHALL name the picture. The file SHALL be named after the picture in the current language, in lower case without accents or umlauts (for example "saeulen-der-schoepfung.png", in English "pillars-of-creation.png").

#### Scenario: Card of the pillars
- **WHEN** the user shares Hubble's picture 5 from its fact sheet
- **THEN** the card shows the whole picture of the Säulen der Schöpfung, the name "Säulen der Schöpfung", in a paragraph below its sentence „Drei Säulen aus Gas und Staub im Adlernebel, die grösste vier Lichtjahre hoch. In ihrem Inneren entstehen neue Sterne.“, and the credit of the picture
- **AND** the downloaded file is named "saeulen-der-schoepfung.png"

#### Scenario: Card in English
- **WHEN** the app is in English and the user shares Webb's picture 12
- **THEN** the card names "Stephan's Quintet" with its English sentence and the app name "Experience the Milky Way"
- **AND** the downloaded file is named "stephans-quintet.png"

#### Scenario: Made on the device
- **WHEN** the user creates and shares a telescope picture card
- **THEN** no network request is made for it beyond the bundled picture of the application's own origin
