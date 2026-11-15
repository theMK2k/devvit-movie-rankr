# Half a Point: spec

GOAL:    In 40 s of cuts the viewer learns the three rules that make movie-rankr hard (every pair within 0.5, a 10-second speed bonus, one run a day) and sees it played on a phone.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps. Devpost demo video, under 60 s.
TIME:    41 s x 30 = 1230 frames. 120 bpm: a beat is 0.5 s (15 frames), a bar 2 s. Every cut and stamp sits on a beat.
         Silent for now (no music source); the grid is ready for a 120 bpm track.

DATA:    First matchups of lineups produced by `pickMovies()` for six real challenge modes (see ../STORYLINES.md):
         1980s Rain Man 8.0 / Back to the Future Part II 7.8 (0.2) · HORROR Split 7.3 / World War Z 7.0 (0.3) ·
         ANIMATION The Incredibles 8.0 / Ratatouille 8.1 (0.1) · 1990s Titanic 8.0 / The Truman Show 8.2 (0.2) ·
         COMEDY Deadpool 8.0 / The Grand Budapest Hotel 8.1 (0.1) · WAR The Imitation Game 8.0 / 300 7.6 (0.4).
         Rules from README: 10 base + bonus 10 dropping 2 every 2 s; 200 max; one run per mode per day; 21 challenges; 00:00 UTC.
         Phone shot: round 1 of the Play Along lineup (Inglourious Basterds 8.4 vs Forrest Gump 8.8).

LOOK:    Hard colour planes that swap on the bar: ink #211c18, paper #e9dfcb, yellow #f9e458 (yellow is a ground here, and
         the one accent on ink/paper grounds is the stamped gap). Barlow Condensed 800 uppercase at 120-930 px, tracking -0.03em.
         Category words in the app's teal #205b57 on light grounds, yellow on ink. Posters are the only images, on cream cards
         with ink borders 3 px and hard 10 px offset shadows (cream shadows on the ink ground).
OBJECTS: the "vs" square of the app (ink, rotated -8 deg) carrying the gap number; poster cards; a speed-bonus bar
         (1400 x 120, yellow, ink border); the phone (as in Play Along) for the one calm shot.
MOTION:  slams: expo.out 0.3 s from off-frame; stamps: scale 1.35 -> 1 in 0.12 s power4.out; ground swaps are hard cuts on
         the downbeat; number rolls 0.1 s a step; bar chops 0.08 s power4.out. The phone shot is the only slow camera.
SHOTS (all on the 0.5 s beat grid):
  1  0.0-2.0    "Every matchup is within / 0.5 / IMDb points" on ink at frame 0 (held 1.5 s); at 1.5 the 0.5 shrinks into
                the vs square while paper wipes up.
  2  2.0-10.0   Six real pairs. Pairs 1-2 a bar each: posters slam in (beat 1), ratings stamp (beat 2), the gap rolls down
                from 0.5 into the square (beat 3). Pairs 3-6 a half bar each (stamps at +0.3 s). Grounds cut on the downbeat:
                paper, ink, yellow, paper, yellow, ink. The headline is the app's own: "Which <category> movie ranks higher?"
  3  10.0-14.0  "10 seconds" on ink; the speed-bonus bar is chopped every beat from +10 to +0; "Minus 2 points every 2 seconds.
                Faster picks score more."
  4  14.0-16.0  "200" stamped in yellow: "Points for a perfect run".
  5  16.0-21.0  Paper: "One run per challenge, per day", then "21 challenges" with the category rolling to "All Movies".
  6  21.0-31.0  The calm shot: the phone rises in on paper and plays round 1 (timer, tap, green, "0.4 IMDb points higher",
                Next round, the winner stays). Left: "Played right inside the Reddit post", then "Ten rounds. Same lineup for everyone."
  7  31.0-34.0  The game's own line, hard cut on ink: "A new challenge starts at midnight UTC", MIDNIGHT UTC in yellow.
  8  34.0-41.0  End card on paper: mark pressed and filled, wordmark wipes in, Play today pressed, "A daily game on Reddit".
BANNED:  glow, particles, gradients; fade + slide-up; text moving while read; three cards in a row; the logo in a corner;
         numbers that are not in the source (every rating and rule above is real).
QA:      0.0 (thumbnail reads) · 1.7 (0.5 into square) · 3.7 (pair with stamps) · 6.8 (fast pair) · 12.6 (bonus bar) ·
         19.8 (21 challenges) · 25.5 (phone) · 32.2 (midnight line) · 38.0 (end card).
