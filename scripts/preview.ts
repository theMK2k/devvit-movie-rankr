import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { ALL_MOVIES, findChallengeMode } from '../src/shared/challenges.ts';
import { gameRoutes } from '../src/server/routes.ts';

type PreviewData = Map<string, string>;

function createPreviewGame(lineups: PreviewData = new Map()) {
  const progress: PreviewData = new Map();
  const standings = new Map<string, { member: string; score: number }>();
  const storeFor = (key: string) => key.startsWith('movie-rankr:imdb:archive:lineup:') ? lineups : progress;

  const routes = gameRoutes({
    async mGet(keys) { return keys.map((key) => storeFor(key).get(key) ?? null); },
    async set(key, value) {
      const store = storeFor(key);
      if (!store.has(key)) store.set(key, value);
    },
    // The preview has one local player.
    async zAdd(key, ...[player]) {
      const added = standings.has(key) ? 0 : 1;
      if (player) standings.set(key, player);
      return added;
    },
    async zCard(key) { return standings.has(key) ? 1 : 0; },
    async zRange(key, min, max) {
      const player = standings.get(key);
      return player && player.score >= Number(min) && player.score <= Number(max) ? [player] : [];
    },
    async zRank(key, member) { return standings.get(key)?.member === member ? 0 : undefined; },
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
