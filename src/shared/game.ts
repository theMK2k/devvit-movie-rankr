export const ROUND_TIMER_MS = 10_000;

export type ChallengeStanding = { rank: number; finishers: number };

export type ChallengeProgress = {
  signedIn: boolean;
  unavailable: boolean;
  isPast: boolean;
  result: { points: number; maxPoints: number; standing?: ChallengeStanding } | null;
};

export type Movie = {
  id: string;
  title: string;
  year: number;
};

export type GameView = {
  day: string;
  mode: string;
  round: number;
  total: number;
  score: number;
  points: number;
  maxPoints: number;
  secondChanceRound?: number;
  movies: [Movie, Movie];
} & (
  | { phase: 'choose'; elapsedMs?: number }
  | {
      phase: 'correct' | 'second-chance';
      choice: string;
      winner: string;
      gap: number;
    }
  | {
      phase: 'won' | 'lost';
      choice: string;
      winner: string;
      ratings: [number, number];
      standing?: ChallengeStanding;
    }
);

export type Guess = {
  day: string;
  round: number;
  movieId: string;
};

export type ApiError = {
  message: string;
};
