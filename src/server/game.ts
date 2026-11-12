import { randomInt } from 'node:crypto';
import type { GameView, Movie } from '../shared/game.ts';
import type { RatedMovie } from './movies.ts';

const DAY_MS = 86_400_000;
export const MOVIES_PER_DAY = 11;

export function utcDay(now: Date) {
  return now.toISOString().slice(0, 10);
}

export function expiresAfterChallenge(day: string) {
  return new Date(Date.parse(day) + 2 * DAY_MS);
}

export function pickMovies(
  catalog: readonly RatedMovie[],
  count = MOVIES_PER_DAY,
  randomIndex = randomInt,
) {
  const shuffled = [...catalog];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = randomIndex(index + 1);
    [shuffled[index], shuffled[other]] = [shuffled[other]!, shuffled[index]!];
  }

  const ratings = new Set<number>();
  const lineup = [];
  for (const movie of shuffled) {
    if (ratings.has(movie.rating)) continue;
    lineup.push(movie);
    ratings.add(movie.rating);
    if (lineup.length === count) return lineup;
  }
  throw new Error(`The catalog needs ${count} distinct IMDb ratings.`);
}

function publicMovie({ id, title, year }: RatedMovie): Movie {
  return { id, title, year };
}

export function gameView(
  day: string,
  lineup: readonly RatedMovie[],
  answers: readonly (string | null)[],
  revealRound?: number,
): GameView {
  const total = lineup.length - 1;
  let incumbent = lineup[0]!;

  for (let round = 1; round <= total; round++) {
    const challenger = lineup[round]!;
    const movies: [Movie, Movie] = [publicMovie(incumbent), publicMovie(challenger)];
    const base = { day, round, total, score: round - 1, movies };
    const choice = answers[round - 1];

    if (!choice) return { ...base, phase: 'choose' };

    const winner = incumbent.rating > challenger.rating ? incumbent : challenger;
    const correct = choice === winner.id;

    if (!correct || round === total || round === revealRound) {
      return {
        ...base,
        phase: !correct ? 'lost' : round === total ? 'won' : 'correct',
        score: correct ? round : base.score,
        choice,
        winner: winner.id,
        ratings: [incumbent.rating, challenger.rating],
      };
    }
    incumbent = winner;
  }

  throw new Error('The daily lineup needs at least two movies.');
}
