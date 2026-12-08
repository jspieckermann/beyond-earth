# share-cards Specification

## Purpose

Lets users take a moment of the experience with them as a picture card. The card is drawn on the device and shared through the system's share sheet, or downloaded where sharing is not available.

## Requirements

### Requirement: Card types
The application SHALL be able to create these picture cards, all in the night-sky style, in the current language (see the localization capability) and with the app name of that language ("Die Milchstrasse erleben" or "Experience the Milky Way"):
- **Kronkorken:** "Wäre die Milchstrasse so gross wie Europa, wäre unser Sonnensystem ein Kronkorken."
- **Münze:** "Wäre die Milchstrasse eine Münze, läge Andromeda einen halben Meter entfernt."
- **Mein Alter:** "Auf dem [Planet] wäre ich [Alter]." (for example "Auf dem Mars wäre ich 16."), for a planet where the user's age is shown.
- **Reise:** "Nach [Ziel] mit [Tempo] der Lichtgeschwindigkeit: [Dauer]." and, as a paragraph of its own, the generations on board as a full sentence: "An Bord vergehen dabei [Anzahl] Generationen." (for example "Nach Proxima Centauri mit 1 % der Lichtgeschwindigkeit: 424 Jahre." / "An Bord vergehen dabei 17 Generationen."), for the current journey in "Reisen mit Lichtgeschwindigkeit". A journey within one generation reads "An Bord vergeht dabei eine Generation."; a lower bound puts "mindestens" before the duration and the generations. The saved or shared file is named after the destination (for example "proxima-centauri.png"); the other cards keep "milchstrasse.png". Above the sentence the card shows a picture of the destination from Modul A (its photo, or its surface drawn as a sphere), with a small credit line naming the picture's source and licence; where the picture cannot be made, the card shows the sentence alone.
- **Mein Geburtsstern:** "Mein Geburtsstern: [Stern]." and, as a paragraph of its own, how the star's light relates to the birth: "Das Licht, das heute von ihm ankommt, ist im Jahr meiner Geburt losgeflogen." (star and age at most one year apart), "Das Licht, das heute von ihm ankommt, ist nach meiner Geburt losgeflogen." (light younger), "Das Licht, das heute von ihm ankommt, war schon zu mir unterwegs, als ich geboren wurde." (light older), or "Sein Licht aus meinem Geburtsjahr ist noch zu mir unterwegs." (younger than 8 years, Sirius), for the birth star shown in "Licht als Zeitmaschine". Above the sentence the card shows the star glowing in its constellation's line figure. The card names neither the birth year nor the age. The file is named after the star (for example "geburtsstern-arktur.png"). File names SHALL be in the current language, in lower case without accents or umlauts: in English "milky-way.png" instead of "milchstrasse.png" and "birth-star-arcturus.png" instead of "geburtsstern-arktur.png"; destination names that are the same in both languages give the same file name.

#### Scenario: Age card
- **WHEN** the user's Mars age is 16 and the user shares the age card in the Mars close-up
- **THEN** the card reads "Auf dem Mars wäre ich 16."

#### Scenario: Comparison card
- **WHEN** the user chooses "Bild teilen" at the end of Modul A
- **THEN** the Kronkorken and Münze cards are offered

#### Scenario: Travel card
- **WHEN** the user shares the journey to Proxima Centauri at 20 %
- **THEN** the card reads "Nach Proxima Centauri mit 20 % der Lichtgeschwindigkeit: 21,2 Jahre." and, in a paragraph below, "An Bord vergeht dabei eine Generation."
- **AND** the downloaded file is named "proxima-centauri.png"

#### Scenario: Destination picture on the travel card
- **WHEN** the user shares a journey to Andromeda
- **THEN** the card shows the photo of Andromeda above the sentence with "Bild: Adam Evans · CC BY 2.0", and the preview's text alternative names Andromeda

#### Scenario: Birth-star card
- **WHEN** the birth year is 1989, the current year is 2026 and the user activates "Bild teilen" in "Dein Geburtsstern"
- **THEN** the card reads "Mein Geburtsstern: Arktur." and, in a paragraph below, "Das Licht, das heute von ihm ankommt, ist im Jahr meiner Geburt losgeflogen.", shows Bootes with Arktur glowing, contains neither "1989" nor "37"
- **AND** the downloaded file is named "geburtsstern-arktur.png"

#### Scenario: Travel card in English
- **WHEN** the app is in English and the user shares the journey to Proxima Centauri at 20 %
- **THEN** the card reads "To Proxima Centauri at 20 % of the speed of light: 21.2 years." and, in a paragraph below, the English sentence for one generation on board, with the app name "Experience the Milky Way"
- **AND** the downloaded file is named "proxima-centauri.png"

#### Scenario: Birth-star card in English
- **WHEN** the app is in English, the birth year is 1989, the current year is 2026 and the user shares the birth-star card
- **THEN** the card names Arcturus in English and the downloaded file is named "birth-star-arcturus.png"

### Requirement: Share or download
Before sharing, the application SHALL show a preview of the card with a text alternative. When the device can share image files, "Teilen" SHALL open the system share sheet with the card as a PNG image. Otherwise "Herunterladen" SHALL save the card as a PNG file. Cancelling the share sheet SHALL leave the user where they were, without an error. Focus SHALL return to the control that opened the preview when it closes.

#### Scenario: Share sheet available
- **WHEN** the device supports sharing image files and the user activates "Teilen"
- **THEN** the system share sheet opens with the card image

#### Scenario: No share support
- **WHEN** the device cannot share image files
- **THEN** a "Herunterladen" control saves the card as a PNG file

#### Scenario: Cancelled share
- **WHEN** the user cancels the system share sheet
- **THEN** no error is shown and the preview stays open

### Requirement: Cards are made on the device
Cards SHALL be drawn on the device. Creating or sharing a card SHALL NOT send any data to a server, and a card SHALL NOT contain the birth year.

#### Scenario: No upload
- **WHEN** the user creates and shares a card
- **THEN** no network request is made for it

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
