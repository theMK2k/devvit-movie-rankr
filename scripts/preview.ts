import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { gameRoutes } from '../src/server/routes.ts';

const data = new Map<string, { value: string; expiration: Date }>();
function get(key: string) {
  const entry = data.get(key);
  return entry && entry.expiration.getTime() > Date.now() ? entry.value : undefined;
}

const app = new Hono();
app.route('/api', gameRoutes({
  async get(key) { return get(key); },
  async mGet(keys) { return keys.map((key) => get(key) ?? null); },
  async set(key, value, { expiration }) {
    if (get(key) === undefined) data.set(key, { value, expiration });
  },
}, () => 'local-preview'));
app.use('*', serveStatic({ root: './dist/client' }));

serve({ fetch: app.fetch, hostname: '127.0.0.1', port: 4173 }, ({ port }) => {
  console.log(`movie-rankr preview: http://127.0.0.1:${port}`);
});
