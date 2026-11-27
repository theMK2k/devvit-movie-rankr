# movie-rankr

Movie Rankr is a daily game for movie fans on Reddit. Pick the movie with the higher IMDb rating. The higher-rated movie carries into the next matchup, and you have one second chance to finish the ten-round run.

## How to play

1. Sign in to Reddit and open a Movie Rankr post. Choose **Play today** or **Play challenge**.
2. Pick the poster for the movie you think has the higher IMDb rating. A correct pick earns points and reveals the rating gap. Choose **Next round** to face the next challenger.
3. Your first miss earns zero points for the round and uses your second chance. Subsequent correct picks earn half the usual points, including half the speed bonus. Your second miss or the end of round ten finishes the run and reveals both ratings for the final matchup.

Before you use your second chance, each correct pick earns 10 base points plus up to 10 speed points. During the 10-second countdown, the bonus drops by 2 points every 2 seconds. You can still answer after the countdown reaches zero. A perfect run can earn up to 200 points. Reloading keeps the current timer running. The next round's timer starts when its matchup loads.

Each Reddit account gets one run per mode per day in each subreddit. Progress follows your account across posts for the same mode within that subreddit. Choose **View result** to revisit a completed run while it is available. Daily challenges change at 00:00 UTC.

All Movies draws from the full catalog. Decade and genre challenges draw from their own pools. Players in the same subreddit get the same daily lineup for a given mode. Each lineup has eleven movies with distinct ratings, and each matchup is within half an IMDb point. The highest-rated movie appears in one of the final three rounds. A returning winner can hold off at most three challengers in a row.

## Run locally

Use Node.js 24.18 or later.

```sh
npm ci
npm start
```

Open [localhost:4173](http://localhost:4173). The preview uses the real game routes with an in-memory store and one local player. Use the **Challenge** picker on the launch or game screen to try another mode. **Reset playtest** clears progress and timers for the selected mode while keeping today’s lineup. The preview builds into `dist/playtest`. The Devvit build excludes the preview controls and reset endpoint.

```sh
npm test
npm run typecheck
npm run build
```

## Playtest on Reddit

```sh
npm run login
npm run dev
```

`npm run dev` builds and installs the playtest version in r/movie_rankr_dev. Open the subreddit when the CLI reports **Playtest ready**. Saved code changes update the playtest version while the command is running. For another test subreddit you moderate, run `npx devvit playtest r/YOUR_TEST_SUBREDDIT`. Use `npx devvit upload` to create a private installable version, then `npx devvit install r/YOUR_TEST_SUBREDDIT` to install it. [Devvit playtest guide](https://developers.reddit.com/docs/guides/tools/playtest)

### Create a challenge as a moderator

1. Open the subreddit's **⋯** menu next to **Mod Tools**.
2. Select **Create movie-rankr challenge**, choose a mode, and select **Create post**.
3. Creating the first post for a mode starts daily posting for that mode in the subreddit. The app posts the next numbered challenge at 00:00 UTC. Run the menu action again to open today's existing thread for that mode.

Each numbered post stays playable and serves the challenge for its original date. Older unnumbered posts serve the current daily challenge.

## Player data and support

Movie Rankr uses your Reddit account ID to look up your progress and enforce one run per mode per challenge date. The app saves picks, round timing, and shared lineups in Devvit Redis for the subreddit where you played, so you can resume an older challenge or view your result. If a lineup already expired under the previous retention policy, the app generates a new one the first time someone plays that challenge again.

To report a playtest issue, send the moderators the game post link and describe what happened. [Message the r/movie_rankr_dev moderators](https://www.reddit.com/message/compose?to=%2Fr%2Fmovie_rankr_dev)

## Catalog

The [catalog](src/server/movies.ts) contains 1,000 feature films. It ranks candidates by vote count from the November 11, 2026 [IMDb ratings dataset](https://developer.imdb.com/non-commercial-datasets/). To approximate popularity with Western audiences, it includes English-language films produced in North America, Western Europe, Australia, or New Zealand, plus international films with at least 3,500 TMDB votes. IMDb vote totals are global. The selection uses them as a popularity proxy and does not measure regional viewership directly.

Each catalog entry includes a numeric release decade derived from its release year. Use `decade === 1980` to select films released from 1980 through 1989. Films can belong to multiple genres. Use `genres.includes("Horror")` to select Horror films.

Titles, release years, genres, production countries, and poster paths were matched by IMDb ID using Asaniczka’s [Full TMDB Movies Dataset 2024](https://www.kaggle.com/datasets/asaniczka/tmdb-movies-dataset-2023-930k-movies), published under [ODC Attribution](https://opendatacommons.org/licenses/by/1-0/). Each selected film has a TMDB poster bundled as WebP. Poster artwork has its own terms. See [TMDB’s usage and attribution FAQ](https://developer.themoviedb.org/docs/faq).

IMDb ratings come from its personal, non-commercial dataset. Before public distribution or submission of demo footage, verify permission for the ratings and the bundled artwork, apply the relevant credits, and review the posters against Reddit's content rules. [IMDb usage terms](https://help.imdb.com/article/imdb/general-information/can-i-use-imdb-data-in-my-software/G5JTRESSHJBBHTGX) · [Devvit Rules](https://developers.reddit.com/docs/devvit_rules)
