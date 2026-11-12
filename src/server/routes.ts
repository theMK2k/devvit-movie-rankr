import { Hono } from 'hono';
import type { ApiError, Guess } from '../shared/game.ts';
import { expiresAfterChallenge, gameView, pickMovies, utcDay } from './game.ts';
import { movies, type RatedMovie } from './movies.ts';

const KEY_PREFIX = 'movie-rankr:imdb';

type Store = {
  get(key: string): Promise<string | undefined>;
  mGet(keys: string[]): Promise<(string | null)[]>;
  set(key: string, value: string, options: { nx: true; expiration: Date }): Promise<unknown>;
};

export function gameRoutes(store: Store, currentUser: () => string | undefined, now = () => new Date()) {
  const app = new Hono();
  app.use('*', async (c, next) => {
    c.header('Cache-Control', 'no-store');
    await next();
  });

  async function getLineup(day: string): Promise<RatedMovie[]> {
    const key = `${KEY_PREFIX}:lineup:${day}`;
    const existing = await store.get(key);
    if (existing) return JSON.parse(existing);

    await store.set(key, JSON.stringify(pickMovies(movies)), {
      nx: true,
      expiration: expiresAfterChallenge(day),
    });

    const saved = await store.get(key);
    if (!saved) throw new Error('The daily lineup could not be saved.');
    return JSON.parse(saved);
  }

  function answerKeys(day: string, userId: string, count: number) {
    return Array.from({ length: count }, (_, index) => (
      `${KEY_PREFIX}:answer:${day}:${userId}:${index + 1}`
    ));
  }

  app.get('/challenge', async (c) => {
    const userId = currentUser();
    if (!userId) return c.json<ApiError>({ message: 'Sign in to Reddit to play.' }, 401);

    const day = utcDay(now());
    const lineup = await getLineup(day);
    const answers = await store.mGet(answerKeys(day, userId, lineup.length - 1));
    return c.json(gameView(day, lineup, answers));
  });

  app.post('/guess', async (c) => {
    const userId = currentUser();
    if (!userId) return c.json<ApiError>({ message: 'Sign in to Reddit to play.' }, 401);

    const guess = await c.req.json<Partial<Guess> | null>().catch(() => null);
    if (typeof guess?.day !== 'string' || typeof guess.movieId !== 'string'
      || typeof guess.round !== 'number' || !Number.isSafeInteger(guess.round) || guess.round < 1) {
      return c.json<ApiError>({ message: 'Choose a movie from the current matchup.' }, 400);
    }

    const day = utcDay(now());
    if (guess.day !== day) {
      return c.json<ApiError>({ message: 'A new daily challenge is ready.' }, 409);
    }

    const lineup = await getLineup(day);
    const keys = answerKeys(day, userId, lineup.length - 1);
    const answers = await store.mGet(keys);
    const view = gameView(day, lineup, answers, guess.round);
    if (view.round !== guess.round || view.phase !== 'choose') return c.json(view);

    if (!view.movies.some((movie) => movie.id === guess.movieId)) {
      return c.json<ApiError>({ message: 'Choose a movie from the current matchup.' }, 400);
    }

    // First choice wins, including when two tabs submit different guesses at once.
    const key = keys[guess.round - 1]!;
    await store.set(key, guess.movieId, { nx: true, expiration: expiresAfterChallenge(day) });
    const saved = await store.get(key);
    if (!saved) throw new Error('The answer could not be saved.');
    answers[guess.round - 1] = saved;
    return c.json(gameView(day, lineup, answers, guess.round));
  });

  return app;
}
