import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_MOVIES } from '../shared/challenges.ts';
import { publishDailyPost } from './daily-posts.ts';

test('daily posts number successful days once and bind each thread to its date', async () => {
  const data = new Map<string, string>();
  const store = {
    async get(key: string) { return data.get(key); },
    async set(key: string, value: string, options?: { nx: true }) {
      if (options?.nx && data.has(key)) return '';
      data.set(key, value);
      return 'OK';
    },
  };
  const posts: unknown[] = [];
  const submit = async (post: unknown) => {
    posts.push(post);
    return { permalink: `/comments/${posts.length}` };
  };
  const first = () => publishDailyPost(store, ALL_MOVIES, '2026-11-13', submit);
  await Promise.all([first(), first()]);
  assert.equal((await first())?.number, 1);
  assert.equal((await publishDailyPost(store, ALL_MOVIES, '2026-11-14', submit))?.number, 2);
  assert.deepEqual(posts, [
    { title: '#1 | All Movies - Which movie ranks higher?', postData: { challengeMode: 'all', challengeDay: '2026-11-13', challengeNumber: 1 } },
    { title: '#2 | All Movies - Which movie ranks higher?', postData: { challengeMode: 'all', challengeDay: '2026-11-14', challengeNumber: 2 } },
  ]);
});
