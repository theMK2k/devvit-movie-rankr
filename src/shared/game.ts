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
  movies: [Movie, Movie];
} & (
  | { phase: 'choose' }
  | {
      phase: 'correct';
      choice: string;
      winner: string;
      gap: number;
    }
  | {
      phase: 'won' | 'lost';
      choice: string;
      winner: string;
      ratings: [number, number];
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
