# The Comment Fight: review

**Built:** 36 s, 1920x1080, 30 fps, silent. Not rendered yet.

## Creative calls
- The argument and replies are **staged by us** and set as film typography on ink, with no usernames, avatars, vote counts or Reddit interface. They illustrate the daily thread and aren't presented as real posts. If you want real ones, post them in your playtest thread and swap the text.
- Carrier: the yellow-highlighted titles lift off the comment and grow into their poster cards. After the round, the green Forrest Gump card shrinks back into the thread as the reply's attachment.
- Round 3 of the Play Along lineup (Forrest Gump 8.8 vs The Matrix 8.7, gap 0.1), so the two films tell one consistent day.
- Ground changes are paper-cut wipes (clip-path), never cross-fades. The end card's paper wipe covers the claim directly.
- The scene measures where the highlighted titles landed after the fonts load (`document.fonts.ready`), then builds its timeline.

## Measured vs looked at
- `check`: no errors. Frames looked at: 0, 1.4, 1.6, 3.0, 4.15-4.8 (morph), 5.3, 8.0, 10.5, 11.6 (punch-in), 14.0, 15.85, 16.4, 17.0, 20.5, 23.5, 25.35-25.65 (seam), 31, 35.75, plus the phone-width sheet.
- Not checked: sound and the final render.

## Warnings kept
- `film_silent`: kept. There is no music source on this machine (HeyGen isn't signed in), so the film is delivered silent. See "Sound" below.
- `text_below_floor`: kept. The app's own UI is shown at its real proportions (1.1-1.75x), so years, the progress row and rating labels sit at 17-27 px. Every line the story depends on is repeated in film type at 88 px or more.
- `panel_out_of_canvas` (the phone): kept. The phone is deliberately cropped by the frame at 1.5x.

## Weakest shot
4.8-4.95 s: the two cards sit alone on paper for about 5 frames before the phone builds around them. Starting the phone 0.1 s earlier would close that gap.

## Sound
None yet. To add it, sign in (`npx hyperframes auth login`) so a music bed and sound effects can be pulled from the catalog, or drop your own track into `assets/` as an `<audio id="music">` on the root. The cuts sit on a 120 bpm grid (one beat = 0.5 s), so a 120 bpm track lines up with them. Clicks belong on the touch discs and pops on the rating reveals.

## Data
The lineup comes from the game's own `pickMovies()` over the real catalog, run with seed 2554 (the script is described in `../STORYLINES.md`), and the points follow the game's scoring rule. The date in the game header is a variable (`gameDate`, set to November 14, 2026). Posters are the bundled TMDB WebPs, and the ratings are the IMDb snapshot in `src/server/movies.ts`. Before publishing, confirm the IMDb and TMDB rights for submitted media (see `docs/reddit-game-of-the-day-hackathon.md`).
