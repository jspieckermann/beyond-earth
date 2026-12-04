## Why

The cards of "Die Reise" show all of a module's screenshots at once: on phones up to three portrait screenshots side by side, each too small to read, on wide screens a grid of two or three. One picture at a time, centred and large enough to see what the module looks like, explains the module better; where a card has several pictures, the user steps through them.

## What Changes

- Every card shows one picture at a time, centred under the text on phones and in the right column on wide screens (the mockup's variant A, chosen by the user):
  - phones: the portrait screenshot about 40 % of the screen height (at most 400 px), so text, picture and „Zurück“/„Weiter“ fit on a 390 × 844 phone without scrolling;
  - tablets and desktops: the landscape screenshot fills the right column, at most about 60 % of the screen height.
- Cards with several pictures (1: three, 4 and 5: two) become a carousel:
  - „Vorheriges Bild“ and „Nächstes Bild“ arrow buttons beside the picture, unavailable at the first and the last picture;
  - small dots below it and the text „Bild 2 von 3“ show which picture is shown;
  - a swipe on the picture shows the next or previous picture, and beyond the last (or first) picture turns the card as before; a swipe beside the picture still turns the card;
  - each card starts at its first picture; a language change keeps the shown picture;
  - nothing moves on by itself; a picture change slides briefly, at once under reduced motion.
- Cards with one picture (2, 3 and 6) show it alone, without arrows and dots.
- The left and right arrow keys keep turning the cards.
- The README screenshots of the cards (`reise-karte-desktop.jpg`, `reise-karte-phone.jpg`) are retaken.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `the-journey`: a card shows one picture at a time, with a carousel for several pictures (new requirement); the swipe on the picture changes the picture before the card ("Guidance through the cards"); on phones the picture stands centred below the text instead of the pictures side by side ("Responsive layout").

## Impact

- `src/app/the-journey/the-journey-page.ts`, `.html`, `.css`: the shown picture's index per card, the carousel controls, the swipe on the picture, the sizes.
- `src/app/the-journey/i18n.ts`: the carousel's texts in German and English.
- Unit tests `the-journey-page.spec.ts`, end-to-end tests `e2e/the-journey.e2e.ts` (they count the pictures of a card and check the layout).
- `docs/screenshots/reise-karte-desktop.jpg`, `docs/screenshots/reise-karte-phone.jpg`.
- No change to the pictures themselves, their loading (the shown card's and its neighbours' pictures), the other cards' contents or other modules.
