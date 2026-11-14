import { randomUUID } from 'node:crypto';
import { challengeTitle, type ChallengeMode } from '../shared/challenges.ts';
import { expiresAfterChallenge } from './game.ts';

type DailyPost = { day: string; number: number; permalink: string };

type DailyPostStore = {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string, options?: { nx: true; expiration: Date }): Promise<string>;
};

export async function publishDailyPost(
  store: DailyPostStore,
  mode: ChallengeMode,
  day: string,
  submit: (post: {
    title: string;
    postData: { challengeMode: string; challengeDay: string; challengeNumber: number };
  }) => Promise<{ permalink: string }>,
) {
  const key = `movie-rankr:daily-post:${mode.id}`;
  const saved = await store.get(key);
  const latest: DailyPost | undefined = saved ? JSON.parse(saved) : undefined;
  if (latest?.day === day) return latest;
  if (latest && latest.day > day) return undefined;

  // Keep the claim through the day even if the API response is ambiguous.
  const claimKey = `${key}:claim:${day}`;
  const claim = randomUUID();
  await store.set(claimKey, claim, {
    nx: true,
    expiration: expiresAfterChallenge(day),
  });
  if (await store.get(claimKey) !== claim) return undefined;

  const number = (latest?.number ?? 0) + 1;
  const post = await submit({
    title: `#${number} | ${challengeTitle(mode)}`,
    postData: { challengeMode: mode.id, challengeDay: day, challengeNumber: number },
  });
  const published = { day, number, permalink: post.permalink };
  await store.set(key, JSON.stringify(published));
  return published;
}
