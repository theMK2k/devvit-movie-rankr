import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { ALL_MOVIES, findChallengeMode } from '../src/shared/challenges.ts';
import { gameRoutes } from '../src/server/routes.ts';

type PreviewData = Map<string, { value: string; expiration: Date }>;

function createPreviewGame(lineups: PreviewData = new Map()) {
  const progress: PreviewData = new Map();
  const storeFor = (key: string) => key.startsWith('movie-rankr:imdb:lineup:') ? lineups : progress;

  function get(key: string) {
    const entry = storeFor(key).get(key);
    return entry && entry.expiration.getTime() > Date.now() ? entry.value : undefined;
  }

  const routes = gameRoutes({
    async get(key) { return get(key); },
    async mGet(keys) { return keys.map((key) => get(key) ?? null); },
    async set(key, value, { expiration }) {
      if (get(key) === undefined) storeFor(key).set(key, { value, expiration });
    },
  }, () => 'local-preview', undefined, (c) => c.req.query('mode'));
  return { lineups, app: new Hono().route('/api', routes) };
}

const app = new Hono();
const previewGames = new Map<string, ReturnType<typeof createPreviewGame>>();
app.post('/api/playtest/reset', (c) => {
  if (c.req.header('Content-Type') !== 'application/json') {
    return c.json({ message: 'Send the reset request as JSON.' }, 415);
  }

  const mode = findChallengeMode(c.req.query('mode') ?? ALL_MOVIES.id);
  if (!mode) return c.json({ message: 'This challenge mode is unavailable.' }, 400);

  const previewGame = createPreviewGame(previewGames.get(mode.id)?.lineups);
  previewGames.set(mode.id, previewGame);
  if (c.req.query('defer') === '1') return c.body(null, 204);
  return previewGame.app.request(`/api/challenge?mode=${mode.id}`);
});
app.all('/api/*', (c) => {
  const mode = findChallengeMode(c.req.query('mode') ?? ALL_MOVIES.id);
  if (!mode) return c.json({ message: 'This challenge mode is unavailable.' }, 400);

  const previewGame = previewGames.get(mode.id) ?? createPreviewGame();
  previewGames.set(mode.id, previewGame);
  return previewGame.app.fetch(c.req.raw);
});
app.use('*', serveStatic({ root: './dist/playtest/client' }));

serve({ fetch: app.fetch, hostname: '127.0.0.1', port: 4173 }, ({ port }) => {
  console.log(`movie-rankr preview: http://127.0.0.1:${port}`);
});
