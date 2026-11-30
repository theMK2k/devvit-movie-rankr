# movie-rankr demo film: storylines

**Status:** all three are built as HyperFrames projects in this folder: `play-along/`, `comment-fight/` and `half-a-point/`. Each has its own `SPEC.md` (as built) and `REVIEW.md`. Play Along follows the game's second-chance rule: a first miss in round 3 (Forrest Gump vs The Matrix), then a second miss at half points in round 4 (American Beauty).

**Real data:** the lineups come from the game's own `pickMovies()` in `src/server/game.ts`, run over the real catalog with a seeded random index (mulberry32). Seed 2554 gives the All Movies lineup: Inglourious Basterds, Forrest Gump, Saving Private Ryan, The Matrix, American Beauty, Fellowship of the Ring, The Usual Suspects, The Dark Knight, The Godfather, The Shawshank Redemption, The Godfather Part II. Half a Point uses the first matchup of the lineups for six other modes.

**Brief:** the optional Devpost demo video for the Reddit Game of the Day hackathon. It must run under 1 minute and show the game on its intended device (`docs/reddit-game-of-the-day-hackathon.md`).
**Assumed:** 1920×1080, 30 fps, 40–50 s. Music and sound effects, no voice. Game screens come from the local playtest at phone size.

- **What it is:** a daily Reddit game. Pick the movie with the higher IMDb rating. The winner stays for the next round, and every player in a subreddit gets the same lineup that day.
- **What the viewer should remember:** "It's a daily movie-rating duel I play right inside the Reddit post."
- **The spine:** one player's daily run, from the first matchup to the result. The real data running through it is today's lineup, for example *Mulholland Drive* (2001, 7.9) vs *The Godfather Part III* (1990, 7.5).

---

## A. Play Along (recommended)

**Device:** the game itself is the hook, and the viewer plays along. **Form:** one frame keeps rebuilding, then the camera pulls back.

The film opens as the game at full size and asks the viewer to choose before the clock runs out. The winner stays while a new challenger slams in, round after round. After a few rounds the camera pulls back to show that all of it was happening inside a Reddit post on a phone, with today's numbered thread underneath.

**First 2 s:** frame 0 shows two real posters at full height, *Mulholland Drive* on the left and *The Godfather Part III* on the right, under "WHICH MOVIE RANKS HIGHER?" in Barlow Condensed 800. The round timer starts at 0:10 and the speed bonus beside it drops from +10 to +8.

**Beats:** the matchup asks → the viewer gets a moment to guess while the timer drains → the reveal: "0.4 IMDb points higher", and the winning card stays put → a challenger slams in; rounds 2–5 play at speed as the progress dashes fill → the miss in round 6: both ratings flip up, then "RUN OVER · 98 of 200" → pull back to the phone, the Reddit post and the daily thread with its comments → claim: "A new lineup every midnight UTC" → end card: the mark lands, then "Play today" gets pressed.

**Look:** the game's own world: paper `#e9dfcb` ground, cream `#f8f1e4` cards, ink `#211c18` with hard offset ink shadows scaled up to 10 px. Barlow Condensed 800 caps for titles and Newsreader for small copy. Yellow `#f9e458` appears only on the bonus and the Play today button.

**Sound:** a light plucked pulse around 100 bpm, with a real clock tick under it while the timer runs. A pop on each rating and a whoosh when a challenger enters. The music cuts out at the miss and comes back in full at the pull-back.

---

## B. The Comment Fight

**Device:** a moment in someone's day, with two Redditors arguing. **Form:** a chain from object to object.

The film opens on a Reddit comment thread where two people argue over which film is better. A title lifts out of a comment, becomes its poster and drops into movie-rankr on a phone, where the game settles the argument. The result goes back into the daily thread as a reply, and the thread fills with other players' scores on the same lineup.

**First 2 s:** one large Reddit comment fills the frame: "Godfather III is underrated and I'll die on this hill". An upvote ticks up, and the words "Godfather III" highlight in yellow.

**Beats:** the argument in the comments → the title lifts off as a poster → the poster drops into the game on the phone, against *Mulholland Drive* → a tap, then the reveal → the reply posts back into the thread → the thread scrolls through other players' scores on the shared lineup → claim: "Settle it daily, in your subreddit" → end card.

**Look:** two worlds. One is Reddit's own thread UI. The other is the game's paper, ink and Barlow. The poster card with its hard ink shadow carries the eye from one world to the other.

**Sound:** near silence with soft key ticks while the comment is typed. A warm, mid-tempo bed at about 90 bpm comes in when the poster lands in the game. A pop on the reveal and one riser into the end card.

**Needs from you:** a screen recording of the thread in your playtest subreddit. The comments would be staged there by you.

---

## C. Half a Point (the bold one)

**Device:** a number lands: 0.5. **Form:** cuts on the beat, joined by match cuts.

Giant type and blocks of colour cut on the music. Every matchup is within half an IMDb point, and the film shows it by flashing real pairs from the decade and genre challenges (Horror, 1980s, Animation…). Through all of it, "0.5" holds still in the centre as the shape that carries each match cut. The speed bonus becomes a physical yellow bar that the beat chops down from +10 to 0.

**First 2 s:** solid ink fills the frame, with "0.5" in Barlow 800 at 60% of the frame height. On the first downbeat it splits apart, and two real posters slam in from either side with 7.9 and 7.5 stamped under them.

**Beats:** 0.5 → real pairs from the 21 challenges, cut on the beat → "10 seconds": the bar loses 2 points every 2 seconds → "One run a day" → "200 points max" → the phone appears with a real run playing, the film's one calm shot → "New lineup at midnight UTC" → end card.

**Look:** hard blocks of ink `#211c18`, paper `#e9dfcb` and yellow `#f9e458` that swap every half bar. Barlow Condensed 800 at 300–500 px. The posters are the only images.

**Sound:** a driving beat at about 124 bpm. Hard cuts on the downbeat, a pop on each stamped rating, and one riser into the phone shot.
