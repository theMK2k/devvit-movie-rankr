# Half a Point: spec

GOAL:    In 40 s of cuts the viewer learns the three rules that make movie-rankr hard (every pair within 0.5, a 10-second speed bonus, one run a day) and sees it played on a phone.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps. Devpost demo video, under 60 s.
TIME:    42.3 s x 30 = 1269 frames. 113.3 bpm, the music's own grid: a beat is 0.5294 s, a bar 2.118 s. Every cut and stamp sits on a beat.
         The cuts scene is authored on a 0.5 s grid and played 5.9% slower (GSAP timeScale 1/1.0588) to land on the music.
         Music: "You Don't Own Me" (Pete Cannon remix instrumental) from 14.142 s, placed one frame late (0.033 s).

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
SHOTS (beat numbers on the 0.5294 s grid; film seconds in brackets):
  1  beats 0-4    [0.0-2.12]   "Every matchup is within / 0.5 / IMDb points" on ink at frame 0. The music stops at 1.44 s while the
                               0.5 shrinks into the vs square and paper wipes up; it slams back on the first posters at 2.12 s.
  2  beats 4-20   [2.12-10.59] Six real pairs. Pairs 1-2 two bars each (slam, ratings on the next beat, gap on the one after).
                               Pairs 3-6 one bar each. The music's second stop falls before pair 5 (8.47 s). Grounds cut on the
                               downbeat: paper, ink, yellow, paper, yellow, ink.
  3  beats 20-28  [10.59-14.82] "10 seconds" on ink; the speed-bonus bar is chopped every beat from +10 to +0.
  4  beats 28-32  [14.82-16.94] "200" stamped in yellow: "Points for a perfect run".
  5  beats 32-42  [16.94-22.24] Paper: "One run per challenge, per day", then "21 challenges" rolling to "All Movies".
  6  beats 42-61  [22.24-32.29] The calm shot: the phone plays round 1 at real-time pace (its timer ticks in real seconds).
                               A short music stop at 24.76-25.44 s falls during its countdown.
  7  beats 61-   [32.29-35.3]  The game's own line on ink: "A new challenge starts at midnight UTC". The music's last stop
                               (34.29-35.33 s) falls under the end of the line.
  8              [35.3-42.3]   End card on paper, starting on the beat that returns after that stop.
BANNED:  glow, particles, gradients; fade + slide-up; text moving while read; three cards in a row; the logo in a corner;
         numbers that are not in the source (every rating and rule above is real).
QA:      0.0 (thumbnail reads) · 1.7 (0.5 into square) · 2.25 (first posters slam) · 8.6 (pair 5) · 13.2 (bonus bar) ·
         19.5 (21 challenges) · 23.5 (phone) · 32.6 (midnight line) · 35.5 (end card).
