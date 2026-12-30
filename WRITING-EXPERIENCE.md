# Adding writing

When Prashant asks to add a piece, make the whole reading experience without waiting for a second request.

1. Preserve supplied writing exactly unless asked to edit it. Add the piece to `src/data/posts.ts`.
2. Read the piece and pick one thing in it that can change over its length. In Grace it is the window: open at the title, shut by the last line. Do not reuse the window for another piece.
3. Make that thing as a run of stills in both day and night versions. Model it in `art/scenes.py`, put the sky or background behind it in `art/compose.py`, and save to `public/art/<slug>/day-00.webp`, `night-00.webp` and on. Keep the stills smooth. The browser adds a fine grain.
4. `src/components/reading/Reading.tsx` plays the stills as the page scrolls. The pointer already blows the picture about. Change either if the piece asks for something else.
5. Give the title its own entrance. Grace blows in from the side.
6. Make a 1200 by 630 share card at `public/og/<slug>.jpg`, under 300 KB so WhatsApp shows it.
7. Under reduced motion the first still is shown and nothing moves. The text must never be covered, and it must work without a mouse.
8. Check desktop and mobile, day and night, the full scroll, the keyboard, and that the chosen theme survives a reload. No em dashes, no filler, no invented facts.
