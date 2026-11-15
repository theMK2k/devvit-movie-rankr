# Play Along: review

**Built:** 38.4 s, 1920x1080, 30 fps, silent. Not rendered yet.

## Creative calls
- The viewer plays round 1 (Inglourious Basterds vs Forrest Gump) against the real timer, with a 300 px countdown echo beside the UI.
- The miss moved from round 6 to round 3: Forrest Gump 8.8 vs The Matrix 8.7. It's the closest pair in the lineup, and it keeps the 49-character *Fellowship of the Ring* title out of a layout it would break. Score: 36 of 200.
- The UI is the app's real CSS at its mobile values (`assets/rankr.css`), zoomed 1.75x on the stage and 1.1x in the phone. Nothing inside the game is invented. Film type lives outside the UI.
- Hand-off: the phone fades in at 1.59x with its matchup exactly over the stage's matchup, then pulls back, so the cards never jump.
- The Reddit thread is a labelled placeholder (`#ph-thread` in `compositions/phone.html`). Replace it with a screen recording from your playtest subreddit.

## Measured vs looked at
- `check`: no errors. Frames looked at: 0, 6.2, 8.1, 10.2, 17.5, 19.42-20.1 (the seam, frame by frame), 21.5, 25.5, 28.5, 33.5, 38.15, plus the phone-width sheet.
- Not checked by anyone: sound (there is none) and the final render.

## Warnings kept
- `film_silent`: kept. There is no music source on this machine (HeyGen isn't signed in), so the film is delivered silent. See "Sound" below.
- `text_below_floor`: kept. The app's own UI is shown at its real proportions (1.1-1.75x), so years, the progress row and rating labels sit at 17-27 px. Every line the story depends on is repeated in film type at 88 px or more.
- `content_overlap` at 19.5 s: kept. It's the deliberate cross-fade of two identical matchups at the hand-off.
- `contrast_aa_failure` 4.42:1: kept. It's the app's own muted "Your pick" text on its pink incorrect card. Fix it in the app if you want, and the film follows.

## Weakest shot
The phone section (19.4-30.1 s). The game on the phone is small (17 px labels), and the middle beat rests on a placeholder. A real recording of the post and thread in Reddit would make it the strongest shot. With more time I'd push in on the phone for the thread beat.

## Sound
None yet. To add it, sign in (`npx hyperframes auth login`) so a music bed and sound effects can be pulled from the catalog, or drop your own track into `assets/` as an `<audio id="music">` on the root. The cuts sit on a 120 bpm grid (one beat = 0.5 s), so a 120 bpm track lines up with them. Clicks belong on the touch discs and pops on the rating reveals.

## Data
The lineup comes from the game's own `pickMovies()` over the real catalog, run with seed 2554 (the script is described in `../STORYLINES.md`), and the points follow the game's scoring rule. The date in the game header is a variable (`gameDate`, set to November 14, 2026). Posters are the bundled TMDB WebPs, and the ratings are the IMDb snapshot in `src/server/movies.ts`. Before publishing, confirm the IMDb and TMDB rights for submitted media (see `docs/reddit-game-of-the-day-hackathon.md`).
