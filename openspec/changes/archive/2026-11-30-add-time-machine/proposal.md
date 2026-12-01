## Why

Modul A shows how far away everything is and Modul B how long we would need to get there. Neither turns the direction around: the light travels to us, and because it takes time, every look at the sky is a look into the past. Modul D "Licht als Zeitmaschine" makes that personal with the user's own birth star and a calm ladder of light ages from the Moon to the oldest light there is. It belongs to the guided journey's fourth act, "Verstehen". The concept was refined on 27 Nov 2026 (`concepts/Module D Light as a Time Machine.md`) and reviewed the same day as the canvas mockup "Mockup Modul D: Licht als Zeitmaschine". The home-screen star still leads to a placeholder page.

## What Changes

- Replace the placeholder behind the "Licht als Zeitmaschine" star (`/module/zeitmaschine`) with the real module: **one calm page** with an entry and two parts, in German, with nothing moving by itself.
  1. **Einstieg:** explains for lay people, before anything else, why a star is seen as it was and not as it is: „Wenn du einen Stern siehst, siehst du ihn nicht so, wie er jetzt ist. Du siehst ihn so, wie er früher war.“, followed by the light that needs time for its way (a good second from the Moon, years to far longer from the stars) and the picture of a letter that was long under way.
  2. **Dein Geburtsstern:** from the optional birth year (the value already shared with Modul A, kept only on the device) the module picks one of 26 naked-eye stars whose distance in light-years is closest to the user's age, shows it large in its constellation, and says honestly how its light relates to the birth year (born the same year, as a child of N years, N years before birth, or "still on its way" under 8 years). Below: the distance and constellation, the line that the birth star moves outwards one light-year per birthday, "Nächstes Jahr: …" when the star changes next year, the birth-year field with "Vergessen", "Bild teilen" and "Wie genau weiss man das?". Without a birth year, an inviting sentence, the field and Arktur as an example.
  3. **Die Lichtleiste:** a vertical, scrolling list of 17 stations sorted by how long their light was under way, from the Moon (1,3 seconds) to the cosmic microwave background (13,8 billion years), each with its time, name, picture, sentence and "Als dieses Licht losflog: …", grouped by quiet unit labels (Sekunden und Minuten … Jahrmilliarden). With a birth year, the birth star is highlighted at its place and a fine line "Dein Leben beginnt · <Jahr>" marks the birth. At Arktur, Polarstern and the Andromeda galaxy a small collapsible reversal tells what someone there would see of the Earth. The page ends with „Weiter zurück kann niemand sehen.“
- One fact sheet for the module, below "Bild teilen" ("Wie genau weiss man das?"): what a light-year is, parallax and Gaia, why the module says "ungefähr", uncertain distances (Deneb, Polarstern), why naked-eye stars have practically never gone out, the dust in front of the galactic centre, light travel time versus today's distance for the farthest places, and Voyager 1 as the only thing made by people.
- **Bildkarte "Mein Geburtsstern":** the star in its constellation, „Mein Geburtsstern: Arktur.“ and, as a paragraph of its own, how its light relates to the birth, without the birth year or the age; file named after the star (`geburtsstern-arktur.png`).
- Two variants like Modul A, B and C: free exploration at the module address, and a guided main-journey variant (short entry, birth year asked and skippable, four stations: Sonne, the birth star or Arktur, Zentrum der Milchstrasse, Andromedagalaxie; closing line „Und manches Licht kommt nie bei uns an. Der Staub schluckt es.“ and "Weiter", which only signals completion to the embedding journey).
- Showing the birth star, or scrolling the ladder down to the Andromeda galaxy, marks the module as explored, so its star on the home screen glows brighter.
- **Stands on its own:** no links into the module from other modules and no links from it to other modules (decided 27 Nov 2026; Modul A's branch was already removed). No reference to "Heute Nacht" and no field for "another year" (both removed after the mockup review).

**Assumptions recorded here (from the concept's open questions):**
- **Pictures:** stars, the Moon, the Sun, Jupiter, the double cluster and the galactic centre are drawn on the device as calm points or glows in their colour, as in the mockup. Voyager 1, the Large Magellanic Cloud, the Andromeda galaxy, JADES-GS-z14-0 and the microwave background reuse Modul A's photos and credits. Naked-eye photos for every star are a later change.
- **Birth-star picture:** the star's constellation as a line figure drawn on the device from catalogue positions (reusing the Yale Bright Star Catalogue positions of "Heute Nacht" where they exist).
- **Under 8 years:** "Dein Licht ist noch unterwegs" with Sirius and the year of arrival, as in the concept.
- **Region:** the birth-star list is the concept's Central European list; no southern-hemisphere list.
- **Station texts** are fixed German texts written for the late 2020s ("um 1990, kurz nachdem die Mauer gefallen war"); they round, so they stay true for some years. Only the birth-star sentences, the life line, the reversal at Arktur and the card are computed from the current year.
- **Birth year:** asked in this module as in Modul A; whoever has given it once is not asked again.

Out of scope (later changes): the guided journey "Die Reise" itself; naked-eye photos of every station; birth stars for other regions; translations.

## Capabilities

### New Capabilities
- `time-machine`: Modul D as one page: entry, entry explanation, birth star (selection, honest sentence, outlook, birth-year field, picture), the light ladder (stations, unit labels, pictures, the life line, the reversals, the end), calculation, fact sheets, standing alone, the two variants, completion, haptics and silence, reduced motion, accessibility, responsive layout, privacy and loading.

### Modified Capabilities
- `home-screen`: "Placeholder destinations" lists "Licht als Zeitmaschine" among the real experiences.
- `share-cards`: "Card types" gains the card "Mein Geburtsstern", named after the star.

## Impact

- **Code:** new lazy feature folder `src/app/time-machine/` (route page, embeddable component, data for the birth stars, stations and constellation figures, a pure calculation, the light ladder, the birth-star picture). `app.routes.ts` gets a dedicated route for `module/zeitmaschine` before the generic module route. `core/share-card.ts` gains the card kind `geburtsstern`. The module marks `D` explored through `ExplorationProgress`.
- **Data:** stars, stations and texts from the concept; star positions from the Yale Bright Star Catalogue (public domain), partly already in `tonight/data/stars.ts`; Modul A's pictures and credits (`public/journey/img/*`). No new third-party images.
- **Browser APIs:** `IntersectionObserver` for the life line and the end of the ladder; `navigator.vibrate` as in Modul A–C.
- **Data on device:** reuses the birth year (`be.birthYear`) and the vibration setting; marks module `D` explored. No location.
- **Dependencies:** none.
