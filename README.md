# movie-rankr

A Devvit Web game for Reddit. Pick the poster for the movie with the higher IMDb rating. A correct pick earns a point, reveals the rating gap, and carries the winner into the next matchup. A miss or a perfect run ends the challenge and reveals both IMDb ratings for the last matchup.

All Movies draws from the full catalog. Decade and genre challenges draw from their own pools. Each mode has a shared daily lineup of eleven movies with distinct ratings in each subreddit. Each matchup is within half an IMDb point, and the highest-rated movie appears in one of the final three rounds. A returning winner can hold off at most three challengers in a row.

Each Reddit account gets one run per mode per day. Progress follows the account across posts for the same mode within the subreddit. Daily challenges change at 00:00 UTC.

Each correct pick earns 10 base points. The 10-second countdown starts with a 10-point bonus and drops by 2 points every 2 seconds, reaching zero when time runs out. Players can still answer after zero. A perfect run earns up to 200 points. Wrong picks earn zero for that round. The server starts the timer when it first serves the matchup. Reloading keeps that timer running, and reading a reveal before opening the next round costs no time.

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

In the playtest subreddit, a moderator can choose **Create movie-rankr challenge** from the subreddit menu, select a mode, and create its post. Creating a category’s first post publishes challenge #1 and enables daily posting for that category in the subreddit. The scheduler publishes the next numbered thread at 00:00 UTC. The moderator menu opens the existing thread if today’s post already exists. Numbered threads keep their original date and comments. Scored play closes at midnight UTC. Older unnumbered posts continue to serve the current daily challenge. Pass an existing Devvit test subreddit with `npm run dev -- r/your-test-subreddit`.

## Catalog

The [catalog](src/server/movies.ts) contains 1,000 feature films. It ranks candidates by vote count from the November 11, 2026 [IMDb ratings dataset](https://developer.imdb.com/non-commercial-datasets/). To approximate popularity with Western audiences, it includes English-language films produced in North America, Western Europe, Australia, or New Zealand, plus international films with at least 3,500 TMDB votes. IMDb vote totals are global. The selection uses them as a popularity proxy and does not measure regional viewership directly.

Each catalog entry includes a numeric release decade derived from its release year. Use `decade === 1980` to select films released from 1980 through 1989. Films can belong to multiple genres. Use `genres.includes("Horror")` to select Horror films.

Titles, release years, genres, production countries, and poster paths were matched by IMDb ID using Asaniczka’s [Full TMDB Movies Dataset 2024](https://www.kaggle.com/datasets/asaniczka/tmdb-movies-dataset-2023-930k-movies), published under [ODC Attribution](https://opendatacommons.org/licenses/by/1-0/). Each selected film has a TMDB poster bundled as WebP. Poster artwork has its own terms. See [TMDB’s usage and attribution FAQ](https://developer.themoviedb.org/docs/faq).

IMDb ratings come from its personal, non-commercial dataset. Confirm that the [IMDb terms or a license](https://help.imdb.com/article/imdb/general-information/can-i-use-imdb-data-in-my-software/G5JTRESSHJBBHTGX) cover the intended public distribution before publishing.

The server preserves the current day’s lineup and ratings in Redis.
