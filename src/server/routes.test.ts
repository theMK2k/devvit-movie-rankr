import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import { challengeModes } from '../shared/challenges.ts';
import type { GameView, Guess } from '../shared/game.ts';
import { pickMovies } from './game.ts';
import { movies } from './movies.ts';
import { gameRoutes } from './routes.ts';

function fixture(initialData: Record<string, string> = {}, legacyExpiresAt?: Date) {
  let userId: string | undefined = 't2_player';
  let postMode: unknown;
  let postDay: unknown;
  let time = new Date('2026-11-13T23:59:59Z');
  const data = new Map(Object.entries(initialData));
  const standings = new Map<string, Map<string, number>>();
  function sortedStandings(key: string) {
    return Array.from(standings.get(key) ?? [], ([member, score]) => ({ member, score }))
      .sort((a, b) => a.score - b.score || a.member.localeCompare(b.member));
  }
  function get(key: string) {
    return legacyExpiresAt && legacyExpiresAt <= time && Object.hasOwn(initialData, key)
      ? undefined : data.get(key);
  }
  const app = gameRoutes({
    async mGet(keys) { return keys.map((key) => get(key) ?? null); },
    async set(key, value) {
      if (get(key) !== undefined) return;
      data.set(key, value);
    },
    async zAdd(key, ...players) {
      const scores = standings.get(key) ?? new Map<string, number>();
      const previousSize = scores.size;
      for (const { member, score } of players) scores.set(member, score);
      standings.set(key, scores);
      return scores.size - previousSize;
    },
    async zCard(key) { return standings.get(key)?.size ?? 0; },
    async zRange(key, min, max, options) {
      assert.equal(options?.by, 'score');
      const matches = sortedStandings(key).filter(({ score }) => score >= Number(min) && score <= Number(max));
      const { offset = 0, count = matches.length } = options.limit ?? {};
      return matches.slice(offset, offset + count);
    },
    async zRank(key, member) {
      const rank = sortedStandings(key).findIndex((player) => player.member === member);
      return rank < 0 ? undefined : rank;
    },
  }, () => userId, () => time, () => postMode, () => postDay);

  return {
    app,
    setPostDay(day: unknown) { postDay = day; },
    setPostMode(mode: unknown) { postMode = mode; },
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

test('every offered mode plays a full lineup from its own pool', async () => {
  const game = fixture();
  for (const mode of challengeModes) {
    game.setPostMode(mode.id);
    let view = await game.load();
    assert.equal(view.mode, mode.id);
    assert.equal(view.score, 0);
    assert.equal(view.total, 10);

    for (let round = 1; round <= view.total; round++) {
      for (const { id } of view.movies) {
        const movie = movies.find((candidate) => candidate.id === id)!;
        if (mode.kind === 'decade') assert.equal(movie.decade, mode.decade);
        if (mode.kind === 'genre') assert.ok(movie.genres.includes(mode.genre));
      }
      const response = await game.submit(options(view).winner);
      assert.equal(response.status, 200);
      view = await game.load();
    }
    assert.equal(view.phase, 'won');
    assert.equal(view.score, 10);
  }
});

test('legacy and explicit All Movies posts share saved progress while themed posts keep their own', async () => {
  const legacyLineup = movies.slice(0, 2);
  const game = fixture({
    'movie-rankr:imdb:lineup:2026-11-13': JSON.stringify(legacyLineup),
    'movie-rankr:imdb:answer:2026-11-13:t2_player:1': JSON.stringify({
      movieId: legacyLineup[1]!.id, elapsedMs: 0,
    }),
  });
  const loss = await game.load();
  assert.equal(loss.mode, 'all');
  assert.deepEqual(loss.movies.map(({ id }) => id), legacyLineup.map(({ id }) => id));
  assert.equal(loss.phase, 'lost');

  game.setPostMode('genre-horror');
  const horror = await game.load();
  assert.equal(horror.phase, 'choose');
  game.setUser('t2_other');
  assert.deepEqual(await game.load(), horror);

  game.setUser('t2_player');
  game.setPostMode('all');
  assert.deepEqual(await game.load(), loss);
  game.setPostMode('invalid');
  assert.equal((await game.app.request('/challenge')).status, 400);
});

test('daily lineups keep matchups close and save the highest rating for the final three rounds', () => {
  const highestRounds = new Set<number>();
  for (let seed = 1; seed <= 50; seed++) {
    let state = seed;
    const lineup = pickMovies(movies, (max) => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return Math.floor(state / 2 ** 32 * max);
    });
    const ratings = lineup.map(({ rating }) => Math.round(rating * 10));
    assert.equal(ratings.length, 11);
    assert.equal(new Set(ratings).size, 11);

    const highestRound = ratings.indexOf(Math.max(...ratings));
    assert.ok(highestRound >= 8);
    highestRounds.add(highestRound);

    let incumbent = ratings[0]!;
    let defenses = 0;
    for (const [index, challenger] of ratings.slice(1).entries()) {
      assert.ok(Math.abs(challenger - incumbent) <= 5);
      defenses = index > 0 && challenger < incumbent ? defenses + 1 : 0;
      assert.ok(defenses <= 3);
      incumbent = Math.max(incumbent, challenger);
    }
  }
  assert.deepEqual(highestRounds, new Set([8, 9, 10]));
});

test('correct picks retain the winner and earn base and bonus points through the final round', async () => {
  const game = fixture();
  let view = await game.load();
  assert.equal(view.total, 10);
  let points = 0;

  for (let round = 1; round <= view.total; round++) {
    assert.equal(view.phase, 'choose');
    assert.equal(view.round, round);
    assert.equal(view.score, round - 1);
    assert.equal(view.points, points);
    assert.equal('ratings' in view, false);
    assert.ok(view.movies.every((movie) => !('rating' in movie)));

    const { winner } = options(view);
    const response = await game.submit(winner);
    assert.equal(response.status, 200);
    const result: GameView = await response.json();
    assert.equal(result.phase, round === view.total ? 'won' : 'correct');
    const [left, right] = view.movies.map((movie) => rating(movie.id));
    if (result.phase === 'correct') {
      assert.equal('ratings' in result, false);
      assert.equal(result.gap, Number(Math.abs(left! - right!).toFixed(1)));
    } else if (result.phase === 'won') {
      assert.deepEqual(result.ratings, [left, right]);
    }
    assert.equal(result.score, round);
    points += 20;
    assert.equal(result.points, points);

    view = await game.load();
    if (round < view.total) assert.equal(view.movies[0].id, winner.movieId);
  }

  assert.equal(view.phase, 'won');
  assert.equal(view.score, 10);
  assert.equal(view.points, 200);
  assert.equal(view.points, view.maxPoints);
});

test('speed points use elapsed server time and survive reloads and retries', async () => {
  const game = fixture();
  game.setTime('2026-11-13T12:00:00Z');
  const first = await game.load();
  game.setTime('2026-11-13T12:00:02Z');
  const reloaded = await game.load();
  assert.equal(reloaded.phase, 'choose');
  assert.equal(reloaded.elapsedMs, 2000);
  game.setTime('2026-11-13T12:00:03Z');
  const { winner } = options(first);
  const reveal: GameView = await (await game.submit(winner)).json();
  assert.equal(reveal.points, 18);

  game.setTime('2026-11-13T12:01:00Z');
  assert.deepEqual(await (await game.submit(winner)).json(), reveal);
  const second = await game.load();
  assert.equal(second.phase, 'choose');
  assert.equal(second.elapsedMs, 0);
  game.setTime('2026-11-13T12:01:15Z');
  const slow: GameView = await (await game.submit(options(second).winner)).json();
  assert.equal(slow.points, 28);
});

test('countdown bonuses drop at each two-second boundary', async () => {
  for (const [elapsed, expected] of [[0, 20], [1999, 20], [2000, 18], [4000, 16],
    [6000, 14], [8000, 12], [9999, 12], [10000, 10], [15000, 10]] as const) {
    const game = fixture();
    const start = Date.parse('2026-11-13T12:00:00Z');
    game.setTime(new Date(start).toISOString());
    const view = await game.load();
    game.setTime(new Date(start + elapsed).toISOString());
    const result: GameView = await (await game.submit(options(view).winner)).json();
    assert.equal(result.points, expected, `elapsed: ${elapsed}ms`);
  }
});

test('saved picks from before the timer still earn base points', async () => {
  const lineup = movies.slice(0, 2);
  const game = fixture({
    'movie-rankr:imdb:lineup:2026-11-13': JSON.stringify(lineup),
    'movie-rankr:imdb:answer:2026-11-13:t2_player:1': lineup[0]!.id,
  });
  const view = await game.load();
  assert.equal(view.phase, 'won');
  assert.equal(view.points, 10);
  assert.equal(view.maxPoints, 20);
});

test('the first saved answer wins across tabs and the second chance survives reloads', async () => {
  const game = fixture();
  const start = await game.load();
  const { loser, winner } = options(start);
  assert.equal((await game.submit({ ...loser, round: 2 })).status, 200);
  assert.deepEqual(await game.load(), start);
  assert.equal((await game.submit({ ...loser, movieId: 'tt_unknown' })).status, 400);

  const responses = await Promise.all([game.submit(loser), game.submit(winner)]);
  const first: GameView = await responses[0].json();
  const second: GameView = await responses[1].json();
  assert.equal(first.phase, 'second-chance');
  assert.equal(first.secondChanceRound, 1);
  assert.equal('ratings' in first, false);
  assert.equal(first.score, 0);
  assert.equal(first.points, 0);
  assert.deepEqual(second, first);
  assert.deepEqual(await (await game.submit(winner)).json(), first);

  const next = await game.load();
  assert.equal(next.phase, 'choose');
  assert.equal(next.round, 2);
  assert.equal(next.secondChanceRound, 1);
  assert.equal(next.movies[0].id, winner.movieId);
  const loss: GameView = await (await game.submit(options(next).loser)).json();
  assert.equal(loss.phase, 'lost');
  assert.deepEqual(await game.load(), loss);
  assert.deepEqual(await (await game.submit(options(next).winner)).json(), loss);
});

test('only later correct guesses earn half points, including half the speed bonus', async () => {
  const game = fixture();
  const start = Date.parse('2026-11-13T12:00:00Z');
  game.setTime(new Date(start).toISOString());
  let view = await game.load();
  await game.submit(options(view).winner);
  view = await game.load();
  const miss: GameView = await (await game.submit(options(view).loser)).json();
  assert.equal(miss.phase, 'second-chance');
  assert.equal(miss.points, 20);
  assert.equal(miss.score, 1);

  view = await game.load();
  game.setTime(new Date(start + 4000).toISOString());
  const quick: GameView = await (await game.submit(options(view).winner)).json();
  assert.equal(quick.points, 28);
  assert.equal(quick.score, 2);
  view = await game.load();
  game.setTime(new Date(start + 14000).toISOString());
  const slow: GameView = await (await game.submit(options(view).winner)).json();
  assert.equal(slow.points, 33);
  assert.equal(slow.score, 3);
});

test('a first miss on the last round completes the challenge at its earned score', async () => {
  const game = fixture();
  let view = await game.load();
  for (let round = 1; round < view.total; round++) {
    await game.submit(options(view).winner);
    view = await game.load();
  }
  const result: GameView = await (await game.submit(options(view).loser)).json();
  assert.equal(result.phase, 'won');
  assert.equal(result.secondChanceRound, 10);
  assert.equal(result.score, 9);
  assert.equal(result.points, 180);
  assert.deepEqual(await game.load(), result);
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

test('numbered posts keep their lineup and progress long after publication', async () => {
  const game = fixture();
  game.setPostDay('2026-11-13');
  const view = await game.load();
  assert.equal((await game.submit(options(view).winner)).status, 200);
  game.setTime('2027-05-14T00:00:00Z');
  const resumed = await game.load();
  assert.equal(resumed.day, view.day);
  assert.equal(resumed.round, 2);
  assert.equal(resumed.points, 20);

  game.setUser('t2_other');
  const lateStart = await game.load();
  assert.deepEqual(lateStart, view);
  assert.equal((await game.submit({ ...options(lateStart).winner, day: '2026-11-14' })).status, 409);
  assert.equal((await game.submit(options(lateStart).winner)).status, 200);

  game.setPostDay('2027-05-14');
  const today = await game.load();
  assert.equal(today.day, '2027-05-14');
  assert.equal(today.score, 0);
});

test('an unopened numbered post can get its first lineup long after publication', async () => {
  const game = fixture();
  game.setPostDay('2026-11-14');
  assert.equal((await game.app.request('/challenge')).status, 400);
  game.setPostDay('2026-11-13T00:00:00Z');
  assert.equal((await game.app.request('/challenge')).status, 400);

  game.setPostDay('2026-11-13');
  game.setTime('2027-05-14T23:59:59Z');
  const view = await game.load();
  assert.equal(view.day, '2026-11-13');
  assert.equal((await game.submit(options(view).winner)).status, 200);
});

test('opening a post preserves live legacy picks and timing past their old expiration', async () => {
  const day = '2026-11-13';
  const lineup = [movies[0]!, movies[1]!, movies[2]!];
  const firstPick = lineup[0]!.rating > lineup[1]!.rating ? lineup[0]! : lineup[1]!;
  const game = fixture({
    [`movie-rankr:imdb:lineup:${day}`]: JSON.stringify(lineup),
    [`movie-rankr:imdb:answer:${day}:t2_player:1`]: firstPick.id,
    [`movie-rankr:imdb:answer:${day}:t2_player:2:started`]: String(Date.parse('2026-11-13T12:00:00Z')),
  }, new Date('2026-11-15T00:00:00Z'));
  game.setPostDay(day);
  assert.equal((await game.app.request('/progress')).status, 200);
  game.setTime('2027-05-14T00:00:00Z');

  const view = await game.load();
  assert.equal(view.phase, 'choose');
  assert.equal(view.round, 2);
  assert.equal(view.points, 10);
  assert.equal(view.elapsedMs, Date.parse('2027-05-14T00:00:00Z') - Date.parse('2026-11-13T12:00:00Z'));
  assert.deepEqual(view.movies.map(({ id }) => id), [firstPick.id, lineup[2]!.id]);
  const result: GameView = await (await game.submit(options(view).winner)).json();
  assert.equal(result.phase, 'won');
  assert.equal(result.points, 20);
});

test('standings rank finishers by points, share tied ranks, and stay scoped to the challenge', async () => {
  const day = '2026-11-13';
  const nextDay = '2026-11-14';
  const lineup = movies.slice(0, 2);
  const winner = lineup[0]!.rating > lineup[1]!.rating ? lineup[0]! : lineup[1]!;
  const game = fixture({
    [`movie-rankr:imdb:archive:lineup:${day}`]: JSON.stringify(lineup),
    [`movie-rankr:imdb:archive:lineup:${day}:genre-horror`]: JSON.stringify(lineup),
    [`movie-rankr:imdb:archive:lineup:${nextDay}`]: JSON.stringify(lineup),
    [`movie-rankr:imdb:archive:answer:${day}:t2_returning:1`]: winner.id,
  });
  game.setPostDay(day);

  async function finish(rank: number, finishers: number) {
    const view = await game.load();
    const guess = options(view).winner;
    const response = await game.submit(guess);
    assert.equal(response.status, 200);
    const result: GameView = await response.json();
    assert.equal(result.phase, 'won');
    assert.deepEqual(result.standing, { rank, finishers });
  }

  await finish(1, 1);
  game.setUser('t2_tied');
  await finish(1, 2);
  game.setUser('t2_unfinished');
  assert.equal((await game.load()).phase, 'choose');

  game.setUser('t2_returning');
  const progress = await (await game.app.request('/progress')).json();
  assert.deepEqual(progress.result, { points: 10, maxPoints: 20, standing: { rank: 3, finishers: 3 } });
  const returning = await game.load();
  assert.equal(returning.phase, 'won');
  assert.deepEqual(returning.standing, { rank: 3, finishers: 3 });

  game.setUser('t2_player');
  await finish(1, 3);
  game.setPostMode('genre-horror');
  await finish(1, 1);

  game.setTime(`${nextDay}T00:00:00Z`);
  game.setPostDay(nextDay);
  game.setPostMode('all');
  await finish(1, 1);
});

test('launch progress uses the current player and post without starting the timer', async () => {
  const day = '2026-11-13';
  const mode = 'genre-horror';
  const lineup = pickMovies(movies.filter((movie) => movie.genres.includes('Horror')));
  const game = fixture({
    [`movie-rankr:imdb:lineup:${day}:${mode}`]: JSON.stringify(lineup),
  });
  game.setPostDay(day);
  game.setPostMode(mode);
  const progress = async () => {
    const response = await game.app.request('/progress');
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    return response.json();
  };

  const empty = { signedIn: true, unavailable: false, isPast: false, result: null };
  assert.deepEqual(await progress(), empty);
  assert.equal((await game.submit({ day, round: 1, movieId: lineup[0]!.id })).status, 409);
  let view = await game.load();
  for (let round = 1; round <= 2; round++) {
    assert.equal((await game.submit(options(view).winner)).status, 200);
    assert.deepEqual(await progress(), empty);
    view = await game.load();
  }
  assert.equal((await game.submit(options(view).loser)).status, 200);
  assert.deepEqual(await progress(), empty);
  view = await game.load();
  assert.equal((await game.submit(options(view).loser)).status, 200);
  const result = { points: 40, maxPoints: 200, standing: { rank: 1, finishers: 1 } };
  assert.deepEqual(await progress(), { ...empty, result });
  game.setUser('t2_other');
  assert.deepEqual(await progress(), empty);
  game.setUser(undefined);
  assert.deepEqual(await progress(), { ...empty, signedIn: false });
  game.setUser('t2_player');
  game.setPostMode('all');
  assert.deepEqual(await progress(), empty);
  game.setPostMode(mode);
  game.setTime('2026-11-14T00:00:00Z');
  assert.deepEqual(await progress(), { ...empty, isPast: true, result });
  assert.equal((await game.load()).phase, 'lost');
  game.setTime('2027-05-14T00:00:00Z');
  assert.deepEqual(await progress(), { ...empty, isPast: true, result });
});
