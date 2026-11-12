import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import type { UiResponse } from '@devvit/web/shared';
import { Hono } from 'hono';
import { gameRoutes } from './routes.ts';

const app = new Hono();

app.route('/api', gameRoutes(redis, () => context.userId));

app.post('/internal/menu/post-create', async (c) => {
  try {
    const post = await reddit.submitCustomPost({ title: 'movie-rankr | The daily IMDb challenge' });
    return c.json<UiResponse>({ navigateTo: `https://www.reddit.com${post.permalink}` });
  } catch (error) {
    console.error('Creating the movie-rankr post failed', error);
    return c.json<UiResponse>({ showToast: 'Could not create the movie-rankr post.' }, 400);
  }
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
