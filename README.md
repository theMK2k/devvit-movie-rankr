# movie-rankr

A Devvit Web game for Reddit. Pick the poster for the movie with the higher IMDb rating. Each pick reveals both ratings. A correct pick earns a point and carries the winner into the next matchup. A miss ends the run.

Each subreddit installation gets a shared random lineup of eleven movies with distinct ratings. Each Reddit account gets one run per day, and progress follows the account across posts within the installation. A perfect run is ten points. The daily challenge changes at 00:00 UTC.

## Run locally

Use Node.js 24.18 or later.

```sh
npm ci
npm run preview
```

Open [localhost:4173](http://localhost:4173). The preview uses the real game routes with an in-memory store and one local player. Restart it to clear the run.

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

In the playtest subreddit, a moderator can choose **Create movie-rankr post** from the subreddit menu. The post serves a new challenge each day. Pass an existing Devvit test subreddit with `npm run dev -- r/your-test-subreddit`.

## Catalog

The [catalog](src/server/movies.ts) contains 1,000 feature films. It ranks candidates by vote count from the November 11, 2026 [IMDb ratings dataset](https://developer.imdb.com/non-commercial-datasets/). To approximate popularity with Western audiences, it includes English-language films produced in North America, Western Europe, Australia, or New Zealand, plus international films with at least 3,500 TMDB votes. IMDb vote totals are global. The selection uses them as a popularity proxy and does not measure regional viewership directly.

Titles, release years, production countries, and poster paths were matched by IMDb ID using Asaniczka’s [Full TMDB Movies Dataset 2024](https://www.kaggle.com/datasets/asaniczka/tmdb-movies-dataset-2023-930k-movies), published under [ODC Attribution](https://opendatacommons.org/licenses/by/1-0/). Each selected film has a TMDB poster bundled as WebP. Poster artwork has its own terms. See [TMDB’s usage and attribution FAQ](https://developer.themoviedb.org/docs/faq).

IMDb ratings come from its personal, non-commercial dataset. Confirm that the [IMDb terms or a license](https://help.imdb.com/article/imdb/general-information/can-i-use-imdb-data-in-my-software/G5JTRESSHJBBHTGX) cover the intended public distribution before publishing.

The server preserves the current day’s lineup and ratings in Redis. To change the lineup size, update `MOVIES_PER_DAY` in [src/server/game.ts](src/server/game.ts).
