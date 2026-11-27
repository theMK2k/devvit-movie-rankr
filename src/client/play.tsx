import './styles.css';
import { context } from '@devvit/web/client';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ALL_MOVIES, findChallengeMode } from '../shared/challenges.ts';
import { ROUND_TIMER_MS, type ApiError, type GameView, type Guess, type Movie } from '../shared/game.ts';
import { Action, Brand, ChallengeHeadline, Poster, StandingText } from './ui.tsx';

declare const __LOCAL_PLAYTEST__: boolean;

const PlaytestTools = __LOCAL_PLAYTEST__ ? lazy(() => import('./playtest-tools.tsx').then((module) => ({ default: module.PlaytestTools }))) : null;

const previewMode = __LOCAL_PLAYTEST__ ? new URLSearchParams(window.location.search).get('mode') : null;

const dateFormat = new Intl.DateTimeFormat('en', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

async function requestView(path: string, options?: RequestInit): Promise<GameView> {
  const url = new URL(`/api/${path}`, window.location.origin);
  if (__LOCAL_PLAYTEST__ && previewMode) url.searchParams.set('mode', previewMode);
  const response = await fetch(url, options);
  if (!response.ok) {
    const problem = await response.json().catch(() => null) as ApiError | null;
    throw Object.assign(new Error(problem?.message ?? 'The challenge couldn’t load. Try again.'), {
      status: response.status,
    });
  }
  return response.json();
}

function secondsRemaining(elapsedMs: number) {
  return Math.max(0, Math.ceil((ROUND_TIMER_MS - elapsedMs) / 1000));
}

function RoundTimer({ elapsedMs }: { elapsedMs: number }) {
  const [seconds, setSeconds] = useState(() => secondsRemaining(elapsedMs));

  useEffect(() => {
    const displayedAt = performance.now();
    const update = () => setSeconds(secondsRemaining(elapsedMs + performance.now() - displayedAt));
    update();
    const timer = window.setInterval(update, 100);
    return () => window.clearInterval(timer);
  }, [elapsedMs]);

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return <span role="timer" aria-label="Round time">{time}</span>;
}

function Game() {
  const [view, setView] = useState<GameView>();
  const [pending, setPending] = useState(true);
  const [error, setError] = useState('');
  const [signedOut, setSignedOut] = useState(false);
  const [transition, setTransition] = useState<{ kind: 'fade' } | { kind: 'slide'; outgoing: Movie; winnerOnRight: boolean }>();
  const matchup = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const roundStatus = useRef<HTMLParagraphElement>(null);
  const shouldRestoreFocus = useRef(false);

  const load = useCallback(async (focusHeading = false, reset = false, previousRound?: Extract<GameView, { gap: number }>) => {
    setPending(true);
    setError('');
    try {
      const challenge = __LOCAL_PLAYTEST__ && reset
        ? await requestView('playtest/reset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
          })
        : await requestView('challenge');
      shouldRestoreFocus.current = focusHeading;
      const advancing = previousRound && challenge.phase === 'choose'
        && challenge.day === previousRound.day && challenge.round === previousRound.round + 1
        && challenge.movies[0].id === previousRound.winner;
      if (advancing) {
        const winnerOnRight = previousRound.winner === previousRound.movies[1].id;
        const outgoing = previousRound.movies[winnerOnRight ? 0 : 1];
        setTransition(window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? { kind: 'fade' } : { kind: 'slide', outgoing, winnerOnRight });
      } else {
        setTransition(undefined);
      }
      setView(challenge);
      setSignedOut(false);
    } catch (error) {
      setError((error as Error).message);
      setSignedOut((error as { status?: number }).status === 401);
    } finally {
      setPending(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (!pending && shouldRestoreFocus.current) {
      shouldRestoreFocus.current = false;
      const target = view?.phase === 'choose' ? heading.current : roundStatus.current;
      target?.focus({ preventScroll: true });
    }
  }, [pending, view]);

  useEffect(() => {
    if (!view || pending || context?.postData?.challengeDay !== undefined) return;
    const deadline = Date.parse(view.day) + 86_400_000;
    const onFocus = () => {
      if (Date.now() >= deadline) void load();
    };
    const timer = deadline > Date.now() ? window.setTimeout(onFocus, deadline - Date.now() + 250) : undefined;
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [view, pending, load]);

  async function choose(movieId: string) {
    if (!view || view.phase !== 'choose' || pending) return;
    setPending(true);
    setError('');
    const guess: Guess = { day: view.day, round: view.round, movieId };
    try {
      const result = await requestView('guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(guess),
      });
      shouldRestoreFocus.current = true;
      setView(result);
    } catch (error) {
      if ((error as { status?: number }).status === 409) {
        await load(true);
      } else {
        setError((error as Error).message);
      }
    } finally {
      setPending(false);
    }
  }

  const revealed = view && view.phase !== 'choose' ? view : undefined;
  const date = view ? dateFormat.format(new Date(view.day)) : '';
  const finished = revealed?.phase === 'won' || revealed?.phase === 'lost' ? revealed : undefined;
  const roundReveal = revealed && 'gap' in revealed ? revealed : undefined;
  const showMatchupMessage = Boolean(finished) || view?.phase === 'second-chance';
  const mode = findChallengeMode(view?.mode) ?? ALL_MOVIES;
  const resultLabel = finished?.phase === 'won'
    ? finished.secondChanceRound === undefined ? 'Perfect run' : 'Run complete'
    : 'Run over';

  async function nextRound() {
    if (!roundReveal || pending) return;
    const row = matchup.current;
    if (!row) {
      await load(true);
      return;
    }

    const [left, right] = row.querySelectorAll<HTMLElement>(':scope > .movie');
    if (!left || !right) {
      await load(true);
      return;
    }

    setPending(true);
    setError('');
    const winnerOnRight = roundReveal.winner === roundReveal.movies[1].id;
    const departing = winnerOnRight ? left : right;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      await load(true, false, roundReveal);
      return;
    }
    const exit = departing.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 180, easing: 'ease-out', fill: 'forwards',
    });

    try {
      await exit.finished.catch(() => undefined);
      await load(true, false, roundReveal);
    } finally {
      exit.cancel();
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <Brand />
        {view && (
          <div className="challenge-meta">
            <time dateTime={view.day}>{date}</time>
          </div>
        )}
      </header>
      <main className="game" aria-busy={pending}>
        <div className="prompt">
          <h1 ref={heading} tabIndex={-1}><ChallengeHeadline mode={mode} /></h1>
        </div>
        {view ? (
          <>
            <div className="progress">
              <span>Round {view.round} of {view.total}</span>
              <span className="progress-track" aria-hidden="true">
                {Array.from({ length: view.total }, (_, index) => (
                  <span key={index} data-step={index + 1 === view.secondChanceRound ? 'missed'
                    : index + 1 < view.round ? 'passed'
                    : index + 1 > view.round ? 'upcoming'
                    : view.phase === 'lost' ? 'missed' : revealed ? 'passed' : 'current'} />
                ))}
              </span>
              <span className="round-metrics">
                <span><b>{view.points.toLocaleString()}</b> pts</span>
                {view.phase === 'choose' && <RoundTimer elapsedMs={view.elapsedMs ?? 0} />}
              </span>
            </div>
            <p className="round-status" ref={showMatchupMessage ? undefined : roundStatus}
              tabIndex={showMatchupMessage ? undefined : -1} aria-hidden={showMatchupMessage || undefined}>
              {view.phase === 'correct' ? 'That’s right.'
                : view.secondChanceRound ? 'Pick the higher-rated movie for half points.'
                : 'Pick the movie with the higher IMDb rating.'}
            </p>
            <div className="matchup" ref={matchup} aria-label="Movie matchup"
              data-transition={view.phase === 'choose' ? transition?.kind : undefined}
              data-stays-left={view.phase === 'choose' && transition?.kind === 'slide' && !transition.winnerOnRight
                ? '' : undefined}>
              {view.movies.map((movie, index) => {
                const winner = revealed?.winner === movie.id;
                const chosen = revealed?.choice === movie.id;
                const highlight = chosen
                  ? winner ? ' movie-winner movie-correct' : ' movie-incorrect'
                  : winner ? ' movie-winner' : '';
                const caption = (
                  <>
                    <Poster movie={movie} />
                    <span className="movie-info">
                      <span className="movie-title">{movie.title}</span>
                      <span className="movie-year">{movie.year}</span>
                    </span>
                    {(finished || (roundReveal && winner)) && (
                      <span className="rating">
                        {finished ? (
                          <>
                            <span><strong>{finished.ratings[index]!.toFixed(1)}</strong> / 10</span>
                            {winner ? <span>Higher rating</span> : chosen && <span>Your pick</span>}
                          </>
                        ) : roundReveal && (
                          <span><strong>{roundReveal.gap.toFixed(1)}</strong> IMDb {roundReveal.gap === 1 ? 'point' : 'points'} higher</span>
                        )}
                      </span>
                    )}
                  </>
                );

                return revealed
                  ? <div key={movie.id} className={`movie${highlight}`}>{caption}</div>
                  : <button key={movie.id} className="movie movie-choice" type="button"
                      disabled={pending} onClick={() => void choose(movie.id)}>{caption}</button>;
              })}
              {view.phase === 'choose' && transition?.kind === 'slide' && (
                <div className="movie movie-outgoing" aria-hidden="true" inert
                  onAnimationEnd={() => setTransition(undefined)}>
                  <Poster movie={transition.outgoing} />
                  <span className="movie-info">
                    <span className="movie-title">{transition.outgoing.title}</span>
                    <span className="movie-year">{transition.outgoing.year}</span>
                  </span>
                </div>
              )}
              {showMatchupMessage ? (
                <p className="matchup-result" ref={roundStatus} tabIndex={-1}>
                  <strong>{finished ? resultLabel : 'Second chance!'}</strong>
                  <span>{finished
                    ? `Your score: ${finished.points.toLocaleString()} of ${finished.maxPoints.toLocaleString()}`
                    : 'Correct picks now earn half points.'}</span>
                  {finished?.standing && <span><StandingText standing={finished.standing}
                    isPast={finished.day < new Date().toISOString().slice(0, 10)} /></span>}
                </p>
              ) : <span className="versus" aria-hidden="true">vs</span>}
            </div>
            {roundReveal && (
              <div className="result">
                <Action onClick={() => void nextRound()} disabled={pending}>Next round</Action>
              </div>
            )}
            {finished && <p className="result">A new challenge starts at midnight UTC.</p>}
          </>
        ) : pending && <p className="notice" role="status">Loading matchup…</p>}
        {error && (
          <div className="notice">
            <p role="alert">{error}</p>
            {!signedOut && (!view || view.phase === 'choose') && (
              <Action onClick={() => void load(true)} disabled={pending}>Reload challenge</Action>
            )}
          </div>
        )}
      </main>
      <footer className="credits">
        {PlaytestTools && (
          <Suspense>
            <PlaytestTools mode={previewMode ?? ALL_MOVIES.id} pending={pending} onReset={() => void load(true, true)} />
          </Suspense>
        )}
        <details>
          <summary>Credits</summary>
          <p>Information courtesy of IMDb (https://www.imdb.com). Used with permission.</p>
          <p>Poster images sourced from TMDB.</p>
        </details>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Game />);
