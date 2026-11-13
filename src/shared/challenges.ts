export type ChallengeMode = { id: string; label: string } & (
  | { kind: 'all' }
  | { kind: 'decade'; decade: number }
  | { kind: 'genre'; genre: string }
);

export const ALL_MOVIES = { id: 'all', label: 'All Movies', kind: 'all' } as const;

export const challengeModes: readonly ChallengeMode[] = [
  ALL_MOVIES,
  ...[1980, 1990, 2000, 2010, 2020].map((decade) => ({
    kind: 'decade' as const,
    id: `decade-${decade}`,
    label: `${decade}s`,
    decade,
  })),
  ...[
    'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Drama', 'Family', 'Fantasy',
    'History', 'Horror', 'Mystery', 'Romance', 'Science Fiction', 'Thriller', 'War',
  ].map((genre) => ({
    kind: 'genre' as const,
    id: `genre-${genre.toLowerCase().replaceAll(' ', '-')}`,
    label: genre,
    genre,
  })),
];

export function findChallengeMode(id: unknown) {
  return challengeModes.find((mode) => mode.id === id);
}

export function challengeTitle(mode: ChallengeMode) {
  return `${mode.label} - Which movie ranks higher?`;
}
