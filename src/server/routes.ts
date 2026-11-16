import { Hono, type Context } from 'hono';
import { ALL_MOVIES, findChallengeMode, type ChallengeMode } from '../shared/challenges.ts';
import type { ApiError, ChallengeProgress, Guess } from '../shared/game.ts';
import { expiresAfterChallenge, gameView, pickMovies, utcDay, type Answer } from './game.ts';
import { movies, type RatedMovie } from './movies.ts';

const KEY_PREFIX = 'movie-rankr:imdb';

type Store = {
  get(key: string): Promise<string | undefined>;
  mGet(keys: string[]): Promise<(string | null)[]>;
  set(key: string, value: string, options: { nx: true; expiration: Date }): Promise<unknown>;
};

function readAnswer(saved: string | null): Answer | null {
  if (saved === null) return null;
  // Existing runs saved the movie ID alone.
  return saved.startsWith('{') ? JSON.parse(saved) : { movieId: saved };
}

export function gameRoutes(
  store: Store,
  currentUser: () => string | undefined,
  now = () => new Date(),
  currentMode: (c: Context) => unknown = () => undefined,
  currentPostDay: () => unknown = () => undefined,
) {
  const app = new Hono<{ Variables: {
    mode: ChallengeMode;
    requestedAt: Date;
    challengeDay: string | undefined;
    closed: boolean;
  } }>();
  app.use('*', async (c, next) => {
    c.header('Cache-Control', 'no-store');
    const modeId = currentMode(c);
    const mode = modeId === undefined ? ALL_MOVIES : findChallengeMode(modeId);
    if (!mode) return c.json<ApiError>({ message: 'This challenge mode is unavailable.' }, 400);

    const requestedAt = now();
    const postDay = currentPostDay();
    const today = utcDay(requestedAt);
    c.set('mode', mode);
    c.set('requestedAt', requestedAt);
    c.set('challengeDay', postDay === undefined ? today : typeof postDay === 'string' ? postDay : undefined);
    c.set('closed', postDay !== undefined && postDay !== today);
    await next();
  });

  function challengeKey(day: string, modeId: string) {
    // Keep the original daily keys for existing All Movies posts and runs.
    return modeId === ALL_MOVIES.id ? day : `${day}:${modeId}`;
  }

  async function getLineup(day: string, mode: ChallengeMode): Promise<RatedMovie[]> {
    const key = `${KEY_PREFIX}:lineup:${challengeKey(day, mode.id)}`;
    const existing = await store.get(key);
    if (existing) return JSON.parse(existing);

    const pool = mode.kind === 'decade' ? movies.filter((movie) => movie.decade === mode.decade)
      : mode.kind === 'genre' ? movies.filter((movie) => movie.genres.includes(mode.genre))
      : movies;
    await store.set(key, JSON.stringify(pickMovies(pool)), {
      nx: true,
      expiration: expiresAfterChallenge(day),
    });

    const saved = await store.get(key);
    if (!saved) throw new Error('The daily lineup could not be saved.');
    return JSON.parse(saved);
  }

  function answerKeys(challenge: string, userId: string, count: number) {
    return Array.from({ length: count }, (_, index) => (
      `${KEY_PREFIX}:answer:${challenge}:${userId}:${index + 1}`
    ));
  }

  app.get('/progress', async (c) => {
    const closed = c.get('closed');
    const day = c.get('challengeDay');
    const userId = currentUser();
    const progress: ChallengeProgress = { signedIn: Boolean(userId), closed, result: null };
    if (!day || !userId) return c.json(progress);

    const mode = c.get('mode');
    const key = challengeKey(day, mode.id);
    const saved = await store.get(`${KEY_PREFIX}:lineup:${key}`);
    if (!saved) return c.json(progress);

    const lineup: RatedMovie[] = JSON.parse(saved);
    const answers = (await store.mGet(answerKeys(key, userId, lineup.length - 1))).map(readAnswer);
    const view = gameView(day, mode.id, lineup, answers);
    const result = view.phase === 'won' || view.phase === 'lost'
      ? { points: view.points, maxPoints: view.maxPoints } : null;
    return c.json<ChallengeProgress>({ ...progress, result });
  });

  app.use('*', async (c, next) => {
    if (c.get('closed')) {
      return c.json<ApiError>({ message: 'This daily challenge has ended. Open today’s post to play.' }, 410);
    }
    await next();
  });

  app.get('/challenge', async (c) => {
    const userId = currentUser();
    if (!userId) return c.json<ApiError>({ message: 'Sign in to Reddit to play.' }, 401);

    const day = utcDay(c.get('requestedAt'));
    const mode = c.get('mode');
    const lineup = await getLineup(day, mode);
    const keys = answerKeys(challengeKey(day, mode.id), userId, lineup.length - 1);
    const answers = (await store.mGet(keys)).map(readAnswer);
    const view = gameView(day, mode.id, lineup, answers);
    if (view.phase !== 'choose') return c.json(view);

    const timerKey = `${keys[view.round - 1]}:started`;
    let started = await store.get(timerKey);
    if (started === undefined) {
      await store.set(timerKey, String(now().getTime()), { nx: true, expiration: expiresAfterChallenge(day) });
      started = await store.get(timerKey);
      if (started === undefined) throw new Error('The round timer could not be saved.');
    }
    return c.json({ ...view, elapsedMs: Math.max(0, now().getTime() - Number(started)) });
  });

  app.post('/guess', async (c) => {
    const submittedAt = c.get('requestedAt');
    const userId = currentUser();
    if (!userId) return c.json<ApiError>({ message: 'Sign in to Reddit to play.' }, 401);

    const guess = await c.req.json<Partial<Guess> | null>().catch(() => null);
    if (typeof guess?.day !== 'string' || typeof guess.movieId !== 'string'
      || typeof guess.round !== 'number' || !Number.isSafeInteger(guess.round) || guess.round < 1) {
      return c.json<ApiError>({ message: 'Choose a movie from the current matchup.' }, 400);
    }

    const day = utcDay(submittedAt);
    if (guess.day !== day) {
      return c.json<ApiError>({ message: 'A new daily challenge is ready.' }, 409);
    }

    const mode = c.get('mode');
    const lineup = await getLineup(day, mode);
    const keys = answerKeys(challengeKey(day, mode.id), userId, lineup.length - 1);
    const answers = (await store.mGet(keys)).map(readAnswer);
    const view = gameView(day, mode.id, lineup, answers, guess.round);
    if (view.round !== guess.round || view.phase !== 'choose') return c.json(view);

    if (!view.movies.some((movie) => movie.id === guess.movieId)) {
      return c.json<ApiError>({ message: 'Choose a movie from the current matchup.' }, 400);
    }

    // First choice wins, including when two tabs submit different guesses at once.
    const key = keys[guess.round - 1]!;
    const started = await store.get(`${key}:started`);
    if (started === undefined) {
      return c.json<ApiError>({ message: 'Reload the matchup to start its timer.' }, 409);
    }
    const answer: Answer = {
      movieId: guess.movieId,
      elapsedMs: Math.max(0, submittedAt.getTime() - Number(started)),
      secondChanceEnabled: true,
    };
    await store.set(key, JSON.stringify(answer), { nx: true, expiration: expiresAfterChallenge(day) });
    const saved = await store.get(key);
    if (!saved) throw new Error('The answer could not be saved.');
    answers[guess.round - 1] = readAnswer(saved);
    return c.json(gameView(day, mode.id, lineup, answers, guess.round));
  });

  return app;
}
