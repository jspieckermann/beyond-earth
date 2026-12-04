## Context

See proposal.md for the motivation. `TheJourneyPage` renders the current card from `CARDS`; its `pictures()` (current card × language × device) are all rendered at once in `.pictures`, a grid with `--columns` (phones: side by side, at least two columns) or up to two columns on wide screens, each an `NgOptimizedImage` with `priority`. A pointer swipe on the whole `<article class="card">` (touch and pen only, at least 60 px sideways, more sideways than vertical) turns the card; the left and right arrow keys turn the card; the pictures of the neighbouring cards are prefetched. The page announces card changes in a polite live region and moves focus to the heading. A mockup with both picture sizes was shown (`tmp/mockup-reise/compare.html`); the user chose variant A.

## Goals / Non-Goals

**Goals:**
- One picture at a time, centred, at the chosen size, with a carousel where a card has several.
- One swipe gesture that serves both the pictures and the cards without surprising the user.
- No new dependency; the carousel is a few lines of state and markup in the page.

**Non-Goals:**
- No change to the pictures, their alt texts, their sizes in `shots.json` or the script that makes them.
- No autoplay, no looping from the last picture to the first, no zoom of a picture.
- The arrow keys keep turning cards; they do not step through pictures.

## Decisions

1. **The shown picture is a `linkedSignal` of the card.** `shown = linkedSignal({ source: index, computation: () => 0 })`: it resets to the first picture whenever the card changes, and keeps its value when only the language or the device changes (they are not its source), so a language switch shows the same picture in the other language. `picture = computed(() => pictures()[min(shown(), length - 1)])`.
   *Alternatives:* a plain signal reset in the card-change effect (one more imperative step to forget); keeping the index in the URL (the spec keeps one address per card, and a picture is not worth an address).

2. **One `<img>` per shown picture, tracked by its source.** The template renders only `picture()` inside `@for (p of [picture()]; track p.src)`, so a picture change creates a new element that can slide in like a new card (same keyframes, the direction from the last step, none under reduced motion). The other pictures of the current card join the existing prefetch, so stepping shows them at once; this stays within "the pictures of the shown card and its neighbours". Only the shown picture keeps `priority`.

3. **Controls: two arrow buttons beside the picture, dots as decoration.** „Vorheriges Bild“ and „Nächstes Bild“ are `<button type="button">`, 44 × 44 px, left and right of the picture (they fit beside the phone picture even at 320 px: a 256 px high portrait screenshot is about 118 px wide). At the ends they get `aria-disabled="true"` and ignore activation instead of `disabled`, so a focused button keeps focus when it reaches the end. The dots and „Bild 2 von 3“ sit below; the dots are `aria-hidden`, the text is a polite live region, so stepping is announced without moving focus. The carousel is a `role="group"` named „Bilder“ / "Pictures". Nothing is rendered for a card with one picture.
   *Alternatives:* dots as controls (each would need a 44 × 44 target, too much for a small indicator); arrows over the picture (they would cover the screenshot on phones).

4. **One swipe handler decides between picture and card.** The existing `pointerdown`/`pointerup` pair on the card stays; `pointerdown` also notes whether it started on the picture (`.frame`). On a valid swipe: if it started on the picture and the card has a picture in that direction, it steps the picture; otherwise it turns the card as before. So swiping across the pictures continues seamlessly onto the next card, and a swipe on the text always turns the card. Mouse drags are still ignored.
   *Alternatives:* a swipe on the picture that never turns the card (stops dead at the last picture); separate gesture areas with `touch-action` tricks (more fragile on mobile browsers).

5. **Sizes from the mockup, in CSS.**
   - Phones: the picture's height is `min(40svh, 400px)`, its width follows the aspect ratio, centred. `svh` keeps the size steady while the address bar hides or shows. On 390 × 844 this makes heading, text, „Eintauchen“, picture and „Weiter“ fit without scrolling, as in the mockup.
   - Tablets and desktops: the picture fills the right column's width with `max-height: 60vh`, keeping its aspect ratio, centred in the column.
   The `--count`/`--columns` grid goes away.

6. **Texts.** `i18n.ts` gains, in German and English: „Bilder“ / "Pictures", „Vorheriges Bild“ / "Previous picture", „Nächstes Bild“ / "Next picture", „Bild {n} von {m}“ / "Picture {n} of {m}".

## Risks / Trade-offs

- [A swipe meant for the card lands on the picture and only changes the picture] → it is the chosen behaviour; the dots, „Bild 1 von 3“ and the arrows show that there are more pictures, and the next swipes reach the card.
- [On short phones (320 × 640) the picture at 40 % of the height is small] → it is still larger than each of today's side-by-side pictures; the e2e check makes sure everything stays reachable there.
- [Tests and screenshots count three images on card 1] → unit and e2e tests are rewritten for one image plus the carousel; the README card screenshots are retaken.
- [Removing `disabled` semantics could let the end buttons act] → their handlers check the bounds; unit tests cover both ends.
