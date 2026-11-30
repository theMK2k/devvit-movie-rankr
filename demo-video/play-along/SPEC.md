# Play Along: spec

GOAL:    A stranger understands the rules by guessing round 1 themselves, watches a run end, and learns the game lives in a Reddit post with a new lineup every day.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps. Devpost demo video (YouTube), under 60 s.
TIME:    44.6 s x 30 = 1338 frames. Music: "Third Eye Sight" (Pete Cannon remix instrumental, the same track as Comment Fight), 90 bpm, from 63.46 s.

DATA:    One lineup produced by the game's own `pickMovies()` over the real catalog (seed 2554, see ../STORYLINES.md):
         R1 Inglourious Basterds 8.4 vs Forrest Gump 8.8 · R2 Forrest Gump vs Saving Private Ryan 8.6 ·
         R3 Forrest Gump 8.8 vs The Matrix 8.7, first miss = the game's second chance ·
         R4 Forrest Gump 8.8 vs American Beauty 8.3 at half points, second miss = run over (round 5 would bring the
         49-character Fellowship of the Ring title, which breaks the layout).
         Rules as the game has them since commit 8c60eab: the first miss scores zero and uses the second chance, later
         correct picks earn half points, the second miss ends the run.
         Points from the game's own rule (10 + 2 x ceil(remaining s / 2)): taps at 5.6 and 1.8 s elapsed = 16 + 20 = 36 of 200.

LOOK:    The game's own paste-up: ground paper #e9dfcb, cards cream #f8f1e4, ink #211c18, muted #5d5146, rule #8c7d6b, line #baac96.
         Accent yellow #f9e458 only on: the current progress dash, the Next round / Play today buttons, the end-card fill.
         State colours exactly as the app: correct #b9dd9c, incorrect #f4b5af, miss dash #953d28.
         Display Barlow Condensed 800 uppercase, tracking -0.028em; body Newsreader 500. The UI is the app's real CSS at its
         mobile values, scaled with CSS zoom: stage 1.75x, phone 1.1x. Film type (outside the UI): Barlow 800 76-300 px.
         Medium: printed cards on kraft paper. Borders 1 px app = 1.75 px on stage; hard offset ink shadows 3 px app = 5.25 px, no blur.
         No grain, no vignette, no gradients.
OBJECTS: Movie cards (poster, title, year, rating strip) exactly as the app renders them; the ink "vs" square rotated -8 deg;
         the progress row (Round n of 10, ten dashes, pts, timer); a generic phone: ink body, 14 px bezel, 52 px screen radius,
         camera hole, two side keys, shadow 18 px offset in #baac96. A touch contact: 70 px ink disc at 22% opacity, no ring.
MOTION:  enter expo.out 0.45 s (cards slam in from off-frame, 120 px overshoot none); move power3.inOut 0.45 s;
         exit power3.in 0.3 s; press = translate 3 app-px + shadow to 0 in 0.08 s, release 0.14 s (the app's own :active);
         titles per word blur 6 px -> 0 in 0.13 s, 0.067 s apart, no translate; state colour changes 0.15 s linear.
SHOTS:
  1  0.0-5.6    Round 1 at full frame, thumbnail at frame 0: "Play along" left, the real UI centre, "10 seconds to pick" right.
                Real timer 0:10 -> 0:05; the film echo 10..5 at 300 px.
  2  5.6-7.75   Tap Forrest Gump -> green, "0.4 IMDb points higher", "That's right.", 16 pts; Next round tapped at 7.6.
  3  7.75-11.05 The app's own Next round slide (440 ms ease-in-out, clipped by the matchup): Inglourious Basterds slides out
                left, Forrest Gump moves to the left slot, Saving Private Ryan enters from the right. Round 2 answered fast
                (+20 = 36 pts). "The winner stays" left, 8.5-12.6.
  4  11.05-19.15 Round 3, slow: the winner stays on top while Saving Private Ryan slides out under it; The Matrix enters.
                The count returns; "Every pair within half a point" left. Tap The Matrix (16.1): the real "Second chance!" box,
                "Correct picks now earn half points.", Matrix pink, Forrest Gump shows "0.1 IMDb points higher", the miss dash.
  5  19.15-25.6 Round 4 at half points: "Pick the higher-rated movie for half points."; "Miss once, keep playing" left.
                Tap American Beauty (21.9): second miss, both ratings, RUN OVER 36 of 200, the midnight UTC line. Held 3.4 s.
  6  25.6-36.3  Hand-off: the phone fades in with its matchup exactly over the stage's (scale 1.59), then pulls back to 1x.
                Left: "Played right in the Reddit post"; the game slides down to the real r/movie_rankr_dev feed (your
                three phone screenshots, stitched), which flicks from Science Fiction to Horror, then 1990s and 1980s, with
                "Pick a genre or a decade"; the game slides back for the claim "A new lineup every midnight UTC".
  7  35.9-44.6  End card on paper: the film mark is pressed on and a yellow fill rises through it, the wordmark wipes in,
                Play today lands and is pressed, "A daily game on Reddit", held.
BANNED:  a dark void; glow or particles; fades with slide-up; pills, numbered labels, mono caps labels; three cards in a row;
         the logo docked in a corner; titles moving after they land; invented UI (no bonus meter inside the game, the timer only);
         Reddit's own interface drawn by hand (real screenshots or recordings only).
QA:      0.0 (thumbnail) · 6.2 (correct state) · 7.97 (slide) · 11.27 (stays-left slide) · 16.8 (second chance) ·
         20.2 (half points) · 22.6 (run over) · 25.7-26.4 (hand-off) · 30.5-32.8 (feed scroll) · 40.0 (end card).
