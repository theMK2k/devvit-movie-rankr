import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import type { UiResponse } from '@devvit/web/shared';
import { Hono } from 'hono';
import { ALL_MOVIES, challengeModes, challengeTitle, findChallengeMode } from '../shared/challenges.ts';
import { gameRoutes } from './routes.ts';

const app = new Hono();

app.route('/api', gameRoutes(redis, () => context.userId, undefined, () => context.postData?.challengeMode));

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
    const post = await reddit.submitCustomPost({
      title: challengeTitle(mode),
      postData: { challengeMode: mode.id },
    });
    return c.json<UiResponse>({ navigateTo: `https://www.reddit.com${post.permalink}` });
  } catch (error) {
    console.error('Creating the movie-rankr post failed', error);
    return c.json<UiResponse>({ showToast: 'Could not create the movie-rankr post.' }, 400);
  }
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
