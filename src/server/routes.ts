import { Hono, type Context } from 'hono';
import type { redis } from '@devvit/web/server';
import { ALL_MOVIES, findChallengeMode, type ChallengeMode } from '../shared/challenges.ts';
import type { ApiError, ChallengeProgress, ChallengeStanding, GameView, Guess } from '../shared/game.ts';
import { expiresAfterChallenge, gameView, pickMovies, utcDay, type Answer } from './game.ts';
import { movies, type RatedMovie } from './movies.ts';

const KEY_PREFIX = 'movie-rankr:imdb';
const ARCHIVE_PREFIX = `${KEY_PREFIX}:archive`;

type Store = Pick<typeof redis, 'mGet' | 'zAdd' | 'zCard' | 'zRange' | 'zRank'> & {
  set(key: string, value: string, options: { nx: true }): Promise<unknown>;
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
    challengeDay: string;
    unavailable: boolean;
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
    const day = typeof postDay === 'string' ? postDay : today;
    const startsAt = new Date(day);
    const unavailable = postDay !== undefined && (typeof postDay !== 'string'
      || !Number.isFinite(startsAt.getTime()) || utcDay(startsAt) !== day
      || startsAt > requestedAt);
    c.set('challengeDay', day);
    c.set('unavailable', unavailable);
    await next();
  });

  function challengeKey(day: string, modeId: string) {
    // Keep the original challenge identifier for existing All Movies posts and runs.
    return modeId === ALL_MOVIES.id ? day : `${day}:${modeId}`;
  }

  async function readValues(day: string, keys: string[]) {
    const archiveKeys = keys.map((key) => `${ARCHIVE_PREFIX}:${key}`);
    const values = await store.mGet(archiveKeys);
    if (expiresAfterChallenge(day) <= now() || values.every((value) => value !== null)) return values;

    const missing = keys.flatMap((key, index) => values[index] === null ? [{ key, index }] : []);
    const legacy = await store.mGet(missing.map(({ key }) => `${KEY_PREFIX}:${key}`));
    // Copy live records from the old store before their original TTL elapses.
    await Promise.all(missing.map(({ index }, offset) => {
      const value = legacy[offset];
      if (value != null) return store.set(archiveKeys[index]!, value, { nx: true });
    }));
    return legacy.some((value) => value !== null) ? store.mGet(archiveKeys) : values;
  }

  async function getSavedLineup(day: string, key: string) {
    const [saved] = await readValues(day, [key]);
    if (saved != null) return JSON.parse(saved) as RatedMovie[];
  }

  async function getLineup(day: string, mode: ChallengeMode): Promise<RatedMovie[]> {
    const key = `lineup:${challengeKey(day, mode.id)}`;
    const existing = await getSavedLineup(day, key);
    if (existing) return existing;

    const pool = mode.kind === 'decade' ? movies.filter((movie) => movie.decade === mode.decade)
      : mode.kind === 'genre' ? movies.filter((movie) => movie.genres.includes(mode.genre))
      : movies;
    await store.set(`${ARCHIVE_PREFIX}:${key}`, JSON.stringify(pickMovies(pool)), { nx: true });

    const saved = await getSavedLineup(day, key);
    if (!saved) throw new Error('The daily lineup could not be saved.');
    return saved;
  }

  function answerKeys(challenge: string, userId: string, count: number) {
    return Array.from({ length: count }, (_, index) => (
      `answer:${challenge}:${userId}:${index + 1}`
    ));
  }

  async function getAnswers(day: string, keys: string[]) {
    const saved = await readValues(day, keys);
    return saved.map(readAnswer);
  }

  async function recordStanding(
    view: Extract<GameView, { phase: 'won' | 'lost' }>, userId: string,
  ): Promise<ChallengeStanding | undefined> {
    const key = `${ARCHIVE_PREFIX}:standings:${challengeKey(view.day, view.mode)}`;
    // Negative scores put the highest point totals first in Redis's ascending order.
    const score = -view.points;
    try {
      await store.zAdd(key, { member: userId, score });
      for (let attempt = 0; attempt < 3; attempt++) {
        const finishers = await store.zCard(key);
        const [firstTied] = await store.zRange(key, score, score, { by: 'score', limit: { offset: 0, count: 1 } });
        if (!firstTied) return;
        const index = await store.zRank(key, firstTied.member);
        // Retry if another finisher joined between the reads.
        if (index !== undefined && finishers === await store.zCard(key)) {
          return { rank: index + 1, finishers };
        }
      }
    } catch (error) {
      console.error('Could not load challenge standing', error);
    }
  }

  async function withStanding(view: GameView, userId: string): Promise<GameView> {
    if (view.phase !== 'won' && view.phase !== 'lost') return view;
    const standing = await recordStanding(view, userId);
    return standing ? { ...view, standing } : view;
  }

  app.get('/progress', async (c) => {
    const unavailable = c.get('unavailable');
    const day = c.get('challengeDay');
    const userId = currentUser();
    const progress: ChallengeProgress = {
      signedIn: Boolean(userId), unavailable, isPast: day < utcDay(c.get('requestedAt')), result: null,
    };
    if (unavailable || !userId) return c.json(progress);

    const mode = c.get('mode');
    const key = challengeKey(day, mode.id);
    const lineup = await getSavedLineup(day, `lineup:${key}`);
    if (!lineup) return c.json(progress);

    const answers = await getAnswers(day, answerKeys(key, userId, lineup.length - 1));
    const view = gameView(day, mode.id, lineup, answers);
    if (view.phase === 'choose' && expiresAfterChallenge(day) > now()) {
      await readValues(day, [`answer:${key}:${userId}:${view.round}:started`]);
    }
    const result = view.phase === 'won' || view.phase === 'lost'
      ? { points: view.points, maxPoints: view.maxPoints, standing: await recordStanding(view, userId) } : null;
    return c.json<ChallengeProgress>({ ...progress, result });
  });

  app.use('*', async (c, next) => {
    if (c.get('unavailable')) {
      return c.json<ApiError>({ message: 'This daily challenge is unavailable.' }, 400);
    }
    await next();
  });

  app.get('/challenge', async (c) => {
    const userId = currentUser();
    if (!userId) return c.json<ApiError>({ message: 'Sign in to Reddit to play.' }, 401);

    const day = c.get('challengeDay');
    const mode = c.get('mode');
    const lineup = await getLineup(day, mode);
    const keys = answerKeys(challengeKey(day, mode.id), userId, lineup.length - 1);
    const answers = await getAnswers(day, keys);
    const view = gameView(day, mode.id, lineup, answers);
    if (view.phase !== 'choose') return c.json(await withStanding(view, userId));

    const timerKey = `${keys[view.round - 1]}:started`;
    let [started] = await readValues(day, [timerKey]);
    if (started == null) {
      await store.set(`${ARCHIVE_PREFIX}:${timerKey}`, String(now().getTime()), { nx: true });
      [started] = await readValues(day, [timerKey]);
      if (started == null) throw new Error('The round timer could not be saved.');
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

    const day = c.get('challengeDay');
    if (guess.day !== day) {
      return c.json<ApiError>({ message: 'A new daily challenge is ready.' }, 409);
    }

    const mode = c.get('mode');
    const lineup = await getLineup(day, mode);
    const keys = answerKeys(challengeKey(day, mode.id), userId, lineup.length - 1);
    const answers = await getAnswers(day, keys);
    const view = gameView(day, mode.id, lineup, answers, guess.round);
    if (view.round !== guess.round || view.phase !== 'choose') return c.json(await withStanding(view, userId));

    if (!view.movies.some((movie) => movie.id === guess.movieId)) {
      return c.json<ApiError>({ message: 'Choose a movie from the current matchup.' }, 400);
    }

    // First choice wins, including when two tabs submit different guesses at once.
    const key = keys[guess.round - 1]!;
    const [started] = await readValues(day, [`${key}:started`]);
    if (started == null) {
      return c.json<ApiError>({ message: 'Reload the matchup to start its timer.' }, 409);
    }
    const answer: Answer = {
      movieId: guess.movieId,
      elapsedMs: Math.max(0, submittedAt.getTime() - Number(started)),
      secondChanceEnabled: true,
    };
    await store.set(`${ARCHIVE_PREFIX}:${key}`, JSON.stringify(answer), { nx: true });
    const [saved] = await readValues(day, [key]);
    if (!saved) throw new Error('The answer could not be saved.');
    answers[guess.round - 1] = readAnswer(saved);
    return c.json(await withStanding(gameView(day, mode.id, lineup, answers, guess.round), userId));
  });

  return app;
}
