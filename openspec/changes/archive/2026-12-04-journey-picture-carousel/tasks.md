## 1. State and texts

- [x] 1.1 In `the-journey-page.ts` add the shown picture as a `linkedSignal` of the card index, the derived `picture()`, previous/next steps bounded at both ends, and the current card's other pictures in the prefetch (design decisions 1 and 2); verify with unit tests that a card opens at its first picture, steps stop at both ends, turning a card and back resets to the first picture, and a language change keeps the shown picture
- [x] 1.2 Add „Bilder“, „Vorheriges Bild“, „Nächstes Bild“ and „Bild {n} von {m}“ in German and English to `the-journey/i18n.ts`; verify with the i18n unit tests that both languages have them

## 2. Carousel markup and layout

- [x] 2.1 Replace the picture grid in `the-journey-page.html` by one picture with, for several pictures, the group „Bilder“, the two arrow buttons (`aria-disabled` at the ends), decorative dots and the live text „Bild 2 von 3“ (design decision 3); verify with unit tests that card 1 renders one image, three dots and „Bild 1 von 3“, card 2 renders one image and no carousel controls, and activating the end buttons changes nothing
- [x] 2.2 Style the picture in `the-journey-page.css`: on phones centred below the text, `min(40svh, 400px)` high; on tablets and desktops filling the right column, at most `60vh` high; a short slide when the picture changes, none under reduced motion; remove the `--count`/`--columns` grid (design decision 5); verify by looking at card 1 at 390 × 844, 320 × 640 and 1440 × 900 against the mockup's variant A

## 3. Swipe

- [x] 3.1 Extend the swipe in `the-journey-page.ts`: a swipe that starts on the picture of a card with several pictures steps the picture while one exists in that direction, otherwise turns the card; a swipe beside the picture turns the card (design decision 4); verify with unit tests that three left swipes on card 1's picture show picture 2, picture 3 and then card 2, a left swipe on the text turns the card at once, and mouse drags still do nothing

## 4. End-to-end and screenshots

- [x] 4.1 Update `e2e/the-journey.e2e.ts`: card 1 shows one picture and steps with „Nächstes Bild“ to „Bild 3 von 3“; at 390 × 844 heading, picture, „Eintauchen“ and „Weiter“ are visible without scrolling and the picture is at most 400 px high; at 320 × 640 on card 4 „Eintauchen“, „Nächstes Bild“, „Zurück“ and „Weiter“ can be reached without horizontal scrolling; at 1440 × 900 one picture stands right of the text, at most 60 % of the height; the existing axe checks (cards 1, 2 and 6, day and night, English) still report zero violations; run it and verify it passes
- [x] 4.2 Retake `docs/screenshots/reise-karte-desktop.jpg` (1440 × 900) and `docs/screenshots/reise-karte-phone.jpg` (390 × 844, card 2 as before) and verify they show one picture per card

## 5. Finish

- [x] 5.1 Run `npx ng test --watch=false` (line coverage at least 85 %), `npm run lint` (zero errors) and the e2e tests of "Die Reise" and the home screen; verify all pass
