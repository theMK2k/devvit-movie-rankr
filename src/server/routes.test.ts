import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import type { GameView, Guess } from '../shared/game.ts';
import { MOVIES_PER_DAY, pickMovies } from './game.ts';
import { movies } from './movies.ts';
import { gameRoutes } from './routes.ts';

function fixture() {
  let userId: string | undefined = 't2_player';
  let time = new Date('2026-11-13T23:59:59Z');
  const data = new Map<string, string>();
  const app = gameRoutes({
    async get(key) { return data.get(key); },
    async mGet(keys) { return keys.map((key) => data.get(key) ?? null); },
    async set(key, value) {
      if (!data.has(key)) data.set(key, value);
    },
  }, () => userId, () => time);

  return {
    app,
    setUser(user: string | undefined) { userId = user; },
    setTime(value: string) { time = new Date(value); },
    async load(): Promise<GameView> {
      const response = await app.request('/challenge');
      assert.equal(response.status, 200);
      return response.json();
    },
    async submit(guess: Guess) {
      return app.request('/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(guess),
      });
    },
  };
}

function rating(id: string) {
  return movies.find((movie) => movie.id === id)!.rating;
}

function options(view: GameView) {
  const [left, right] = view.movies;
  const [winner, loser] = rating(left.id) > rating(right.id) ? [left, right] : [right, left];
  return {
    winner: { day: view.day, round: view.round, movieId: winner.id },
    loser: { day: view.day, round: view.round, movieId: loser.id },
  };
}

test('the movie catalog has a unique bundled poster for each title', () => {
  const expected = movies.map(({ id }) => `${id}.webp`).sort();
  const actual = readdirSync(new URL('../../public/posters/', import.meta.url)).sort();
  assert.equal(movies.length, 1_000);
  assert.equal(new Set(expected).size, movies.length);
  assert.deepEqual(actual, expected);
});

test('daily lineups sample eleven movies with different ratings', () => {
  const lineup = pickMovies(movies, MOVIES_PER_DAY, (max) => max - 1);
  assert.equal(lineup.length, 11);
  assert.equal(new Set(lineup.map((movie) => movie.rating)).size, 11);
  assert.equal(lineup[0], movies[0]);
});

test('correct picks reveal both ratings, retain the winner, and score one point per round', async () => {
  const game = fixture();
  let view = await game.load();
  assert.equal(view.total, 10);

  for (let round = 1; round <= view.total; round++) {
    assert.equal(view.phase, 'choose');
    assert.equal(view.round, round);
    assert.equal(view.score, round - 1);
    assert.equal('ratings' in view, false);
    assert.ok(view.movies.every((movie) => !('rating' in movie)));

    const { winner } = options(view);
    const response = await game.submit(winner);
    assert.equal(response.status, 200);
    const result: GameView = await response.json();
    assert.equal(result.phase, round === view.total ? 'won' : 'correct');
    assert.deepEqual(result.ratings, view.movies.map((movie) => rating(movie.id)));
    assert.equal(result.score, round);

    view = await game.load();
    if (round < view.total) assert.equal(view.movies[0].id, winner.movieId);
  }

  assert.equal(view.phase, 'won');
  assert.equal(view.score, 10);
});

test('the first saved answer wins across tabs and a loss cannot be replayed', async () => {
  const game = fixture();
  const start = await game.load();
  const { loser, winner } = options(start);
  assert.equal((await game.submit({ ...loser, round: 2 })).status, 200);
  assert.deepEqual(await game.load(), start);
  assert.equal((await game.submit({ ...loser, movieId: 'tt_unknown' })).status, 400);

  const responses = await Promise.all([game.submit(loser), game.submit(winner)]);
  const first: GameView = await responses[0].json();
  const second: GameView = await responses[1].json();
  assert.equal(first.phase, 'lost');
  assert.equal(first.score, 0);
  assert.deepEqual(second, first);
  assert.deepEqual(await game.load(), first);
  assert.deepEqual(await (await game.submit(winner)).json(), first);
});

test('players share a lineup, progress is separate, and stale guesses cannot cross UTC midnight', async () => {
  const game = fixture();
  const start = await game.load();
  const { loser } = options(start);
  await game.submit(loser);

  game.setUser('t2_other');
  assert.deepEqual(await game.load(), start);
  game.setUser(undefined);
  assert.equal((await game.app.request('/challenge')).status, 401);

  game.setUser('t2_player');
  game.setTime('2026-11-14T00:00:00Z');
  assert.equal((await game.submit(loser)).status, 409);
  const next = await game.load();
  assert.equal(next.day, '2026-11-14');
  assert.equal(next.phase, 'choose');
  assert.equal(next.score, 0);
});
