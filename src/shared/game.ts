export type Movie = {
  id: string;
  title: string;
  year: number;
};

export type GameView = {
  day: string;
  round: number;
  total: number;
  score: number;
  movies: [Movie, Movie];
} & (
  | { phase: 'choose' }
  | {
      phase: 'correct' | 'won' | 'lost';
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
