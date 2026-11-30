# Play Along: review

**Built:** 44.6 s, 1920x1080, 30 fps, with music. Not rendered yet. Updated on November 29, 2026 for the second-chance rule.

## Creative calls
- The viewer plays round 1 (Inglourious Basterds vs Forrest Gump) against the real timer, with a 300 px countdown echo beside the UI.
- The run follows the game's current rules (commit 8c60eab). The first miss in round 3 (Forrest Gump 8.8 vs The Matrix 8.7, the closest pair) shows the real "Second chance!" box. Round 4 runs at half points ("Pick the higher-rated movie for half points."), and the second miss on American Beauty 8.3 ends the run at 36 of 200. The run stops at round 4 because round 5 brings in the 49-character *Fellowship of the Ring* title, which breaks the layout.
- Next round uses the app's own slide (440 ms ease-in-out, one slot, clipped by the matchup, with the loser sliding out under a winner that stays left), as added in commits 2de1316 and 8028e5a. The cards keep the app's rule that both cards in a row are the same height. At 11.05 s Saving Private Ryan (two-line title) slides out under Forrest Gump: all three cards share its height during the slide, then Forrest Gump and The Matrix (both one-line) settle together to the shorter height in 0.2 s.
- The finished-run box shows no "Your rank" line. The game only adds one on Reddit when standings exist, and any number here would be invented.
- The UI is the app's real CSS at its mobile values (`assets/rankr.css`), zoomed 1.75x on the stage and 1.1x in the phone. Nothing inside the game is invented. Film type lives outside the UI.
- Hand-off: the phone fades in at 1.59x with its matchup exactly over the stage's matchup, then pulls back, so the cards never jump.
- The Reddit beat uses your three phone screenshots of r/movie_rankr_dev (`assets/reddit-screenshots/`). They overlap by exactly 2442 px, so they're stitched into one scroll (`assets/reddit-feed.webp`, 2x) under Reddit's fixed top bar (`assets/reddit-bar.webp`), with a 36 px dark status strip like the game screen's. The feed flicks twice (0.8 s and 1.0 s, power2.out): Science Fiction to Horror, then on to 1990s and 1980s, coming to rest on "Play today".
- The screenshots show the feed, not a comment thread (every post has 0 comments), so the line over it changed from "Then argue in today's thread" to "Pick a genre or a decade", which the feed shows. The held Science Fiction card reads "scored 0 of 200 points" and "1 player today", from your own test plays.

## Measured vs looked at
- `check`: no errors. Frames looked at: 0, 6.2, 7.97, 8.3, 11.27, 16.8, 19.37, 20.2, 22.6, 23.5, 25.7, 26.4, 30.05-33.0 (feed scroll), 44.35, plus the earlier seam and phone-width sheets.
- `timeline_track_too_dense` (stage.html has four timed film lines): kept. They're short lines on one stage, and splitting them into scenes would break the single continuous take.
- Not checked by anyone: how the music sounds (it was measured, not heard) and the final render.

## Warnings kept
- `text_below_floor`: kept. The app's own UI is shown at its real proportions (1.1-1.75x), so years, the progress row and rating labels sit at 17-27 px. Every line the story depends on is repeated in film type at 88 px or more.
- `content_overlap` at 25.7 s: kept. It's the deliberate cross-fade of two identical matchups at the hand-off.
- `contrast_aa_failure` 4.42:1: kept. It's the app's own muted "Your pick" text on its pink incorrect card. Fix it in the app if you want, and the film follows.

## Weakest shot
The phone section (25.6-36.3 s). The game on the phone is small (17 px labels), and the Reddit feed is small too. A thread with real comments would make the social point that the feed can't. With more time I'd push in on the phone for the feed beat.

## Sound
- Bed: "Fliptrix - Third Eye Sight feat. Jehst (Pete Cannon Remix)" from *High Focus Remixes - The Instrumentals*, the same track as Comment Fight (at your request), 90 bpm, cut from 63.46 s to `assets/music/third-eye-sight.m4a` and levelled to -15 LUFS. A 1.5 s fade at the end. Comment Fight uses 5.86-41.86 s of the track, so the two films use different passages.
- How it follows the story, measured in film time:
  - The track's loudest hit lands at 0.56 s, under round 1.
  - Its first stop starts at 21.92 s, just after the losing tap on American Beauty at 21.9 s, so RUN OVER appears in silence. The beat returns at 23.89 s while the result is held.
  - Its second stop (31.86-33.23 s) covers the slide back from the feed, and the beat returns at 33.23 s, one frame after "A new lineup every midnight UTC" starts.
  - The end card starts on a beat (35.91 s).
- Measured: -15.0 LUFS integrated, short-term max -14.4, true peak -6.9 dBTP, no clipping. **Measured, not heard.**
- Earlier beds, replaced at your request: "Now now now", "Borrowed Time", then "You Don't Own Me".
- No sound effects (no catalog access).

## Data
The lineup comes from the game's own `pickMovies()` over the real catalog, run with seed 2554 (the script is described in `../STORYLINES.md`), and the points follow the game's scoring rule. The date in the game header is a variable (`gameDate`, set to November 14, 2026). Posters are the bundled TMDB WebPs, and the ratings are the IMDb snapshot in `src/server/movies.ts`. Before publishing, confirm the IMDb and TMDB rights for submitted media (see `docs/reddit-game-of-the-day-hackathon.md`).

## Music rights
The bed is a commercial Pete Cannon instrumental from your own library. Confirm you may publish it in a public video: YouTube Content ID may claim it (three tracks in the same folder are already tagged "[Copyright claim]"). The trimmed file is git-ignored (`demo-video/.gitignore`), so it isn't pushed with the repo, and a fresh clone renders without music until the file is restored.
