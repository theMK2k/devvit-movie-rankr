# The Comment Fight: spec

GOAL:    The viewer sees a familiar Reddit argument ("X is better than Y") get settled by one round of movie-rankr, and leaves knowing the whole subreddit plays the same lineup and talks about it in the daily thread.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps. Devpost demo video, under 60 s.
TIME:    36 s x 30 = 1080 frames. Music: "Third Eye Sight" (Pete Cannon remix instrumental), 90 bpm, from 5.86 s of the track.

DATA:    Round 3 of the same generated lineup as Play Along: Forrest Gump 8.8 vs The Matrix 8.7, gap 0.1.
         Before round 3 the run stands at 2 correct, 36 pts (16 + 20). The tap at 4.5 s elapsed adds 16 -> 52 pts.
COPY:    Comments are staged by us and shown as film typography (no usernames, no Reddit interface):
         "No way Forrest Gump rates higher than The Matrix." / "It's round 3 of today's lineup. Go play it." /
         after the game: "Forrest Gump. By 0.1. Sorry." · "Got that one. Lost on round 6." · "Same lineup for all of us. Rematch tomorrow."

LOOK:    Two worlds. THREAD: ground ink #211c18, comments in Newsreader 500 cream #f8f1e4 at 88 px, replies 60 px, a 4 px
         thread rule in #5d5146 left of each reply, one yellow #f9e458 highlighter stroke per film title (the only accent).
         GAME: the app's paste-up exactly as in Play Along (paper #e9dfcb, cream cards, ink borders, hard 3 px shadows,
         Barlow Condensed 800 + Newsreader), shown on the phone at 1.5x, cropped by the bottom of the frame.
         The carrier between worlds: the film title. A highlighted title becomes its poster card and back again.
OBJECTS: comment blocks (text, thread rule, reply indent 96 px); the phone (ink body, 20 px bezel, screen at 1.5x, camera hole);
         movie cards and the progress row as the app renders them; a touch contact disc (ink 22%, no ring).
MOTION:  comment lines per word grey -> cream, 0.08 s apart; highlighter scaleX 0 -> 1 in 0.3 s power2.inOut;
         title -> card morph 0.55 s power3.inOut with blur 10 -> 0; ground flood 0.4 s power2.inOut; phone rise 0.6 s expo.out;
         punch-in 0.5 s power2.inOut to 2.3x on the rating strip; carry back = card shrinks 1 -> 0.7 with blur peak 6 px;
         ground changes are paper-cut wipes (clip-path, 0.45 s power3.inOut), never cross-fades.
SHOTS:
  1  0.0-3.9    Thread at frame 0: label + the comment already there; both titles highlighted (0.4, 0.75); the reply arrives (1.45).
  2  3.9-4.95   The two highlighted titles lift off (cream offset shadow), everything else blurs away, the ink wipes up to paper,
                each title grows into its poster card (from 0.4x at the title) and lands in the matchup slot.
  3  4.95-15.6  The phone builds around the cards: round 3 of 10, 36 pts, timer 0:10 -> 0:06; "Who's right?" left.
                Tap Forrest Gump (9.85): green, "0.1 IMDb points higher", 52 pts. Punch-in 2.3x on the strip (10.75-12.85),
                pull back, "Settled by a tenth of a point" left.
  4  15.6-25.3  Ink wipes back up from below while the green card carries into the thread at 0.7x as the reply's attachment:
                "Forrest Gump. By 0.1. Sorry." Two more replies (17.8, 18.8). Then the claim on ink: "Settle it daily, in your subreddit".
  5  25.3-36.0  End card: paper wipes up over the claim (the claim has no exit of its own); mark pressed and filled, wordmark wipes in, Play today pressed,
                "A daily game on Reddit", held (data-hold).
BANNED:  Reddit's own interface or logo drawn by hand; usernames, avatars or vote counts invented; a dark void with small
         floating items (the thread type fills 70% of the width); glow; fade + slide-up; titles drifting after they land;
         three cards in a row; the logo docked in a corner.
QA:      0.0 (thumbnail: the comment reads) · 4.35 (morph) · 8.0 (phone with matchup) · 11.6 (punch-in strip) ·
         15.85 (carry + wipe) · 20.5 (thread with card) · 23.5 (claim) · 31.0 (end card).
