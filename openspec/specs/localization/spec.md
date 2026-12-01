# localization Specification

## Purpose

Offers the whole app in German and English: which language is shown on the first visit, how the user changes it, how it is kept on the device, and how texts, numbers, dates and the declared document language follow it.

## Requirements

### Requirement: Two languages
The application SHALL be available in German and English. In each language every visible text, every text for assistive technology (labels, descriptions, text alternatives, live announcements), every document title, every fact sheet and every share card SHALL be in that language; no page SHALL mix the two, except names that are the same in both languages and the language names in the language choice. The English name of the application SHALL be "Experience the Milky Way"; the German name stays "Die Milchstrasse erleben". Addresses (paths and query parameters) SHALL be the same in both languages. Places in the place list of "Heute Nacht" SHALL be named in the current language where a common name in that language exists, and with their local name otherwise (see the tonight capability).

#### Scenario: English home screen
- **WHEN** the app is in English and the home screen is shown
- **THEN** all its texts are English and the document title contains "Experience the Milky Way"

#### Scenario: Same address in both languages
- **WHEN** the user switches from German to English while Modul D is shown
- **THEN** the address stays "/module/zeitmaschine"

#### Scenario: Place names per language
- **WHEN** the app is in English and the user searches "Mün" on the Heute-Nacht page
- **THEN** the suggestion reads "Munich"
- **AND** a town without an English name, such as "Lüneburg", keeps its local name

### Requirement: Quoted texts in specifications
Every text quoted in German in a specification of this application (labels, titles, sentences, examples) SHALL be shown exactly as quoted when the app is in German. When the app is in English, the English counterpart with the same meaning and role SHALL be shown instead; sentences that are built from parts (numbers, names, plurals) SHALL follow English grammar. Wherever a specification says "German number format" or "German long form", the format of the current language SHALL be used.

#### Scenario: Back control in English
- **WHEN** the app is in English and a module page is shown
- **THEN** the control that the module specifications call "Zurück zum Himmel" reads "Back to the sky"

#### Scenario: Built sentence in English
- **WHEN** the app is in English and the journey within one generation is shown in "Reisen mit Lichtgeschwindigkeit"
- **THEN** the generations sentence uses the English singular, not a word-by-word translation of the German one

### Requirement: Language on the first visit
When no language choice is stored on the device, the application SHALL show German if the browser's preferred languages put German (any region) before English or contain German but not English, and English otherwise. Detection SHALL happen on the device, without asking any service.

#### Scenario: German browser
- **WHEN** a first-time user's browser prefers "de-AT"
- **THEN** the app is shown in German

#### Scenario: Other browser language
- **WHEN** a first-time user's browser prefers "fr-FR" and then "en-US"
- **THEN** the app is shown in English

#### Scenario: No language information
- **WHEN** the browser reports no preferred language
- **THEN** the app is shown in English

### Requirement: Changing the language
The language SHALL be changed only in the settings page with the language choice. The choice SHALL be stored on the device and SHALL win over the browser language on every later visit. Changing it SHALL take effect at once on the current page and on every page shown afterwards, without reloading the page, without changing the address and without losing state the user has entered on the current visit (for example a chosen place, a birth year, a position in a journey). Keyboard focus SHALL stay on the language choice.

#### Scenario: Switch to English
- **WHEN** the app is in German and the user chooses "English" in the settings
- **THEN** the settings page is shown in English at once, focus stays on the choice, and the document title reads "Settings · Experience the Milky Way"

#### Scenario: Choice is remembered
- **WHEN** the user has chosen "Deutsch", the browser prefers English, and the user opens the app again later
- **THEN** the app is shown in German

#### Scenario: State is kept
- **WHEN** the user has entered the birth year 1989 in Modul D, opens the settings, switches to English and returns
- **THEN** Modul D shows the birth star for 1989 in English

#### Scenario: Storage unavailable
- **WHEN** the browser refuses to store data and the user switches the language
- **THEN** the new language is used for the rest of the visit

### Requirement: Declared document language
The document language (the `lang` attribute of the page) SHALL always match the shown language ("de" or "en") and SHALL change together with it. Text in the other language, such as a language name in the language choice, SHALL declare its own language.

#### Scenario: Language declared
- **WHEN** the app is shown in English
- **THEN** the page's language is declared as English

#### Scenario: Switch updates declaration
- **WHEN** the user switches from English to German
- **THEN** the page's language is declared as German at once

### Requirement: Numbers, dates and units per language
Numbers, dates and units SHALL follow the current language. German SHALL use a decimal comma and a full stop between thousands ("1.234,5"), German long dates ("Mittwoch, 18. November") and German unit words ("Mio. km", "Mrd. Lichtjahre"). English SHALL use a decimal point and a comma between thousands ("1,234.5"), English long dates with the day before the month ("Wednesday 18 November") and English unit words with the short scale ("million km", "billion light-years"; German "Milliarde" is English "billion"). Physical units SHALL remain metric in both languages.

#### Scenario: Distance in English
- **WHEN** the app is in English and Modul A rests at a stage that shows 4,2 Lichtjahre in German
- **THEN** it shows "4.2 light-years"

#### Scenario: Date in English
- **WHEN** the app is in English and the home screen is displayed on Wednesday 18 November
- **THEN** the date line reads "Wednesday 18 November"

### Requirement: Accessibility in both languages
Every page SHALL meet WCAG 2.1 AA and report zero automated accessibility (axe) violations in both languages, in the normal look and in night mode. English texts SHALL fit the same fixed rooms as the German ones without being cut off or overlapping.

#### Scenario: Automated check in English
- **WHEN** an axe scan is run on each page with the app in English
- **THEN** it reports zero violations

#### Scenario: Longest texts fit
- **WHEN** the app is in English on a phone 360 px wide and Modul C's stations are passed
- **THEN** no title, sentence or caption is cut off and the slider does not move
