import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import type { UiResponse } from '@devvit/web/shared';
import { Hono } from 'hono';
import { ALL_MOVIES, challengeModes, findChallengeMode } from '../shared/challenges.ts';
import { publishDailyPost } from './daily-posts.ts';
import { utcDay } from './game.ts';
import { gameRoutes } from './routes.ts';

const app = new Hono();
const enabledSeriesKey = 'movie-rankr:daily-series';

app.route('/api', gameRoutes(redis, () => context.userId, undefined, () => context.postData?.challengeMode, () => context.postData?.challengeDay));

app.post('/internal/menu/post-create', (c) => c.json<UiResponse>({
  showForm: {
    name: 'challengeMode',
    form: {
      title: 'Create movie-rankr challenge',
      acceptLabel: 'Create post',
      fields: [{
        type: 'select',
        name: 'mode',
        label: 'Challenge',
        required: true,
        defaultValue: [ALL_MOVIES.id],
        options: challengeModes.map(({ id, label }) => ({ label, value: id })),
      }],
    },
  },
}));

app.post('/internal/form/post-create', async (c) => {
  const values = await c.req.json<{ mode?: unknown } | null>().catch(() => null);
  const selection = values?.mode;
  const mode = Array.isArray(selection) && selection.length === 1 ? findChallengeMode(selection[0]) : undefined;
  if (!mode) return c.json<UiResponse>({ showToast: 'Choose a challenge mode.' });

  try {
    await redis.hSet(enabledSeriesKey, { [mode.id]: '1' });
    const post = await publishDailyPost(redis, mode, utcDay(new Date()), (options) => reddit.submitCustomPost(options));
    if (!post) return c.json<UiResponse>({ showToast: 'Today’s post has already been attempted.' });
    return c.json<UiResponse>({ navigateTo: `https://www.reddit.com${post.permalink}` });
  } catch (error) {
    console.error('Creating the movie-rankr post failed', error);
    return c.json<UiResponse>({ showToast: 'Could not create the movie-rankr post.' }, 400);
  }
});

app.post('/internal/scheduler/daily-posts', async (c) => {
  const day = utcDay(new Date());
  const enabled = await redis.hGetAll(enabledSeriesKey);
  let failed = false;
  for (const mode of challengeModes) {
    if (enabled[mode.id] !== '1') continue;
    try {
      await publishDailyPost(redis, mode, day, (options) => reddit.submitCustomPost(options));
    } catch (error) {
      failed = true;
      console.error(`Could not publish ${mode.label} for ${day}`, error);
    }
  }
  return failed ? c.json({ status: 'error' }, 500) : c.json({ status: 'ok' });
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
