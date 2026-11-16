import { randomInt } from 'node:crypto';
import { ROUND_TIMER_MS, type GameView, type Movie } from '../shared/game.ts';
import type { RatedMovie } from './movies.ts';

const DAY_MS = 86_400_000;
const MOVIES_PER_DAY = 11;
const MAX_RATING_GAP_TENTHS = 5;
const MAX_DEFENSES = 3;
const FINAL_ROUNDS = 3;

export type Answer = { movieId: string; elapsedMs?: number; secondChanceEnabled?: true };

function roundPoints(elapsedMs = ROUND_TIMER_MS) {
  const remainingMs = Math.max(0, ROUND_TIMER_MS - elapsedMs);
  const speedBonus = 2 * Math.ceil(remainingMs / 2000);
  return 10 + speedBonus;
}

export function utcDay(now: Date) {
  return now.toISOString().slice(0, 10);
}

export function expiresAfterChallenge(day: string) {
  return new Date(Date.parse(day) + 2 * DAY_MS);
}

export function pickMovies(catalog: readonly RatedMovie[], randomIndex = randomInt) {
  const byScore = new Map<number, RatedMovie[]>();
  for (const movie of catalog) {
    const score = Math.round(movie.rating * 10);
    const group = byScore.get(score) ?? [];
    group.push(movie);
    byScore.set(score, group);
  }

  const bands = [...byScore.keys()].flatMap((start) => {
    const scores = Array.from({ length: MOVIES_PER_DAY }, (_, index) => start + index);
    return scores.every((score) => byScore.has(score)) ? [scores] : [];
  });
  if (bands.length === 0) {
    throw new Error(`The catalog needs a band of ${MOVIES_PER_DAY} consecutive IMDb ratings.`);
  }

  const band = bands[randomIndex(bands.length)]!;
  const highest = band.at(-1)!;
  const choices = band.map((score) => {
    const group = byScore.get(score)!;
    return { score, movie: group[randomIndex(group.length)]! };
  });
  for (let index = choices.length - 1; index > 0; index--) {
    const other = randomIndex(index + 1);
    [choices[index], choices[other]] = [choices[other]!, choices[index]!];
  }

  const lineup: RatedMovie[] = [];
  // Try the randomized order first, backing up when a pick leaves no valid continuation.
  function arrange(remaining: typeof choices, leader: number | undefined, defenses: number): boolean {
    if (remaining.length === 0) return true;

    for (const [index, { score, movie }] of remaining.entries()) {
      if (score === highest && remaining.length > FINAL_ROUNDS) continue;
      if (leader !== undefined && Math.abs(score - leader) > MAX_RATING_GAP_TENTHS) continue;
      const nextDefenses = lineup.length > 1 && leader !== undefined && score < leader ? defenses + 1 : 0;
      if (nextDefenses > MAX_DEFENSES) continue;

      lineup.push(movie);
      const next = remaining.toSpliced(index, 1);
      if (arrange(next, Math.max(leader ?? score, score), nextDefenses)) return true;
      lineup.pop();
    }

    return false;
  }

  if (!arrange(choices, undefined, 0)) throw new Error('Could not balance the daily lineup.');
  return lineup;
}

function publicMovie({ id, title, year }: RatedMovie): Movie {
  return { id, title, year };
}

export function gameView(
  day: string,
  mode: string,
  lineup: readonly RatedMovie[],
  answers: readonly (Answer | null)[],
  revealRound?: number,
): GameView {
  const total = lineup.length - 1;
  const maxPoints = total * roundPoints(0);
  let incumbent = lineup[0]!;
  let points = 0;
  let score = 0;
  let secondChanceRound: number | undefined;

  for (let round = 1; round <= total; round++) {
    const challenger = lineup[round]!;
    const movies: [Movie, Movie] = [publicMovie(incumbent), publicMovie(challenger)];
    const base = { day, mode, round, total, score, points, maxPoints, movies, secondChanceRound };
    const answer = answers[round - 1];

    if (!answer) return { ...base, phase: 'choose' };

    const choice = answer.movieId;
    const winner = incumbent.rating > challenger.rating ? incumbent : challenger;
    const correct = choice === winner.id;

    // Previously saved misses already ended their runs.
    const useSecondChance = !correct && answer.secondChanceEnabled && secondChanceRound === undefined;
    if (correct) {
      score++;
      points += roundPoints(answer.elapsedMs) / (secondChanceRound === undefined ? 1 : 2);
    } else if (useSecondChance) {
      secondChanceRound = round;
    }
    const result = { ...base, score, points, secondChanceRound, choice, winner: winner.id };
    const lost = !correct && !useSecondChance;
    if (lost || round === total) {
      return {
        ...result,
        phase: lost ? 'lost' : 'won',
        ratings: [incumbent.rating, challenger.rating],
      };
    }
    if (round === revealRound) {
      const gap = Math.round(Math.abs(incumbent.rating - challenger.rating) * 10) / 10;
      return { ...result, phase: correct ? 'correct' : 'second-chance', gap };
    }
    incumbent = winner;
  }

  throw new Error('The daily lineup needs at least two movies.');
}
