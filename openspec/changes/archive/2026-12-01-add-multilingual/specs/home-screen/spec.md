## MODIFIED Requirements

### Requirement: Home screen is the start page
The application SHALL show the home screen at its root address. The home screen SHALL be presented in the current language (see the localization capability), and the document language SHALL be declared as that language.

#### Scenario: Opening the app
- **WHEN** a user whose browser prefers German opens the application root address for the first time
- **THEN** the home screen is displayed in German
- **AND** the page's language is declared as German

#### Scenario: Opening the app in English
- **WHEN** a user who has chosen "English" in the settings opens the application root address
- **THEN** the home screen is displayed in English
- **AND** the page's language is declared as English

### Requirement: Date and greeting
The top of the home screen SHALL show the current date in the long form of the current language (weekday, day, month) and exactly one short poetic greeting line in that language. The greeting SHALL NOT contain numbers.

#### Scenario: Date shown
- **WHEN** the home screen is displayed in German on Wednesday 18 November
- **THEN** the date line reads "Mittwoch, 18. November"

#### Scenario: Date shown in English
- **WHEN** the home screen is displayed in English on Wednesday 18 November
- **THEN** the date line reads "Wednesday 18 November"

#### Scenario: Greeting shown
- **WHEN** the home screen is displayed
- **THEN** exactly one greeting line is visible and it contains no digits
