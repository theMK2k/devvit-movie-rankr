import type { ReactNode } from 'react';
import type { ChallengeMode } from '../shared/challenges.ts';
import type { ChallengeStanding, Movie } from '../shared/game.ts';

export function StandingText({ standing: { rank, finishers }, isPast }: {
  standing: ChallengeStanding;
  isPast: boolean;
}) {
  return <>Your rank: #{rank.toLocaleString()} ({finishers.toLocaleString()} {finishers === 1 ? 'player' : 'players'} {isPast ? 'that day' : 'today'})</>;
}

export function ChallengeHeadline({ mode }: { mode: ChallengeMode }) {
  return (
    <>
      Which {mode.kind !== 'all' && (
        <><span className="challenge-category">{mode.kind === 'decade' ? mode.label : mode.label.toUpperCase()}</span>{' '}</>
      )}movie ranks higher?
    </>
  );
}

export function FilmMark() {
  return <span className="film-mark" aria-hidden="true"><span /></span>;
}

export function Brand() {
  return <span className="brand"><FilmMark />movie-rankr</span>;
}

export function Poster({ movie }: { movie: Movie }) {
  return (
    <span className="poster">
      <span className="poster-fallback" aria-hidden="true">{movie.title}</span>
      <img src={`/posters/${movie.id}.webp`} alt="" width="342" height="513"
        onError={(event) => { event.currentTarget.hidden = true; }} />
    </span>
  );
}

export function Action({ children, onClick, disabled }: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return <button className="action" type="button" onClick={onClick} disabled={disabled}>{children}</button>;
}
