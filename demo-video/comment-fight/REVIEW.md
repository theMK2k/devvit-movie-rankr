# The Comment Fight: review

**Built:** 36 s, 1920x1080, 30 fps, with music. Not rendered yet.

## Creative calls
- The argument and replies are **staged by us** and set as film typography on ink, with no usernames, avatars, vote counts or Reddit interface. They illustrate the daily thread and aren't presented as real posts. If you want real ones, post them in your playtest thread and swap the text.
- Carrier: the yellow-highlighted titles lift off the comment and grow into their poster cards. After the round, the green Forrest Gump card shrinks back into the thread as the reply's attachment.
- Round 3 of the Play Along lineup (Forrest Gump 8.8 vs The Matrix 8.7, gap 0.1), so the two films tell one consistent day.
- Ground changes are paper-cut wipes (clip-path), never cross-fades. The end card's paper wipe covers the claim directly.
- The scene measures where the highlighted titles landed after the fonts load (`document.fonts.ready`), then builds its timeline.

## Measured vs looked at
- `check`: no errors. Frames looked at: 0, 1.4, 1.6, 3.0, 4.15-4.8 (morph), 5.3, 8.0, 10.5, 11.6 (punch-in), 14.0, 15.85, 16.4, 17.0, 20.5, 23.5, 25.35-25.65 (seam), 31, 35.75, plus the phone-width sheet.
- Not checked: how the music sounds (it was measured, not heard) and the final render.

## Warnings kept
- `text_below_floor`: kept. The app's own UI is shown at its real proportions (1.1-1.75x), so years, the progress row and rating labels sit at 17-27 px. Every line the story depends on is repeated in film type at 88 px or more.
- `panel_out_of_canvas` (the phone): kept. The phone is deliberately cropped by the frame at 1.5x.

## Weakest shot
4.8-4.95 s: the two cards sit alone on paper for about 5 frames before the phone builds around them. Starting the phone 0.1 s earlier would close that gap.

## Sound
- Bed: "Fliptrix - Third Eye Sight feat. Jehst (Pete Cannon Remix)" from *High Focus Remixes - The Instrumentals*, 90 bpm, trimmed from 5.86 s to `assets/music/third-eye-sight.m4a` and levelled to -15 LUFS. A 1.5 s fade under the end card.
- The track's quiet intro (about -25 dB in the film) sits under the thread, builds through the lift-off, and the full beat enters at 4.83 s, as the cards land in the matchup at 4.85 s. Measured in film time.
- Measured: -15.1 LUFS integrated, short-term max -13.8, true peak -6.4 dBTP, no clipping. **Measured, not heard.**
- No riser into the end card and no effects (no catalog access).

## Data
The lineup comes from the game's own `pickMovies()` over the real catalog, run with seed 2554 (the script is described in `../STORYLINES.md`), and the points follow the game's scoring rule. The date in the game header is a variable (`gameDate`, set to November 14, 2026). Posters are the bundled TMDB WebPs, and the ratings are the IMDb snapshot in `src/server/movies.ts`. Before publishing, confirm the IMDb and TMDB rights for submitted media (see `docs/reddit-game-of-the-day-hackathon.md`).

## Music rights
The bed is a commercial Pete Cannon instrumental from your own library. Confirm you may publish it in a public video: YouTube Content ID may claim it (three tracks in the same folder are already tagged "[Copyright claim]"). The trimmed file is git-ignored (`demo-video/.gitignore`), so it isn't pushed with the repo, and a fresh clone renders without music until the file is restored.
