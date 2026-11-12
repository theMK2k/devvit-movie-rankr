import './styles.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { ApiError, GameView, Guess } from '../shared/game.ts';
import { Action, Brand, Poster } from './ui.tsx';

const dateFormat = new Intl.DateTimeFormat('en', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

async function requestView(path: string, options?: RequestInit): Promise<GameView> {
  const response = await fetch(`/api/${path}`, options);
  if (!response.ok) {
    const problem = await response.json().catch(() => null) as ApiError | null;
    throw Object.assign(new Error(problem?.message ?? 'The challenge couldn’t load. Try again.'), {
      status: response.status,
    });
  }
  return response.json();
}

function Game() {
  const [view, setView] = useState<GameView>();
  const [pending, setPending] = useState(true);
  const [error, setError] = useState('');
  const [signedOut, setSignedOut] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldFocusHeading = useRef(false);

  const load = useCallback(async (focusHeading = false) => {
    setPending(true);
    setError('');
    try {
      const challenge = await requestView('challenge');
      shouldFocusHeading.current = focusHeading;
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
    if (!pending && shouldFocusHeading.current) {
      shouldFocusHeading.current = false;
      heading.current?.focus();
    }
  }, [pending, view]);

  useEffect(() => {
    if (!view || pending) return;
    const onFocus = () => {
      if (new Date().toISOString().slice(0, 10) > view.day) void load();
    };
    const midnight = Date.parse(view.day) + 86_400_000;
    const timer = midnight > Date.now() ? window.setTimeout(onFocus, midnight - Date.now() + 250) : undefined;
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
      shouldFocusHeading.current = true;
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
  const finished = revealed?.phase === 'won' || revealed?.phase === 'lost';
  const title = revealed?.phase === 'won' ? 'Perfect run.'
    : revealed?.phase === 'lost' ? 'Run over.'
    : revealed?.phase === 'correct' ? 'That’s right.'
    : 'Which movie ranks higher?';

  return (
    <div className="shell">
      <header className="topbar">
        <Brand />
        {view && <time dateTime={view.day}>{date}</time>}
      </header>
      <main className="game" aria-busy={pending}>
        <div className="prompt">
          <h1 ref={heading} tabIndex={-1}>{title}</h1>
          {view && <p>{finished ? `Final score: ${view.score} of ${view.total} rounds`
            : revealed ? 'The higher-rated movie moves on.'
            : 'Pick the higher IMDb rating.'}</p>}
        </div>
        {view ? (
          <>
            <div className="progress">
              <span>Round {view.round} of {view.total}</span>
              <span className="progress-track" aria-hidden="true">
                {Array.from({ length: view.total }, (_, index) => (
                  <span key={index} data-step={index < view.score ? 'passed'
                    : index + 1 === view.round ? finished ? 'missed' : 'current' : 'upcoming'} />
                ))}
              </span>
              {!finished && <span>Score <b>{view.score}/{view.total}</b></span>}
            </div>
            <div className="matchup" aria-label="Movie matchup">
              {view.movies.map((movie, index) => {
                const winner = revealed?.winner === movie.id;
                const chosen = revealed?.choice === movie.id;
                const caption = (
                  <>
                    <Poster movie={movie} />
                    <span className="movie-info">
                      <span className="movie-title">{movie.title}</span>
                      <span className="movie-year">{movie.year}</span>
                    </span>
                    {revealed && (
                      <span className="rating">
                        <span><strong>{revealed.ratings[index]!.toFixed(1)}</strong> / 10</span>
                        {winner ? <span>Higher rating</span> : chosen && <span>Your pick</span>}
                      </span>
                    )}
                  </>
                );

                return revealed
                  ? <div key={movie.id} className={winner ? 'movie movie-winner' : 'movie'}>{caption}</div>
                  : <button key={movie.id} className="movie movie-choice" type="button"
                      disabled={pending} onClick={() => void choose(movie.id)}>{caption}</button>;
              })}
              <span className="versus" aria-hidden="true">vs</span>
            </div>
            {revealed?.phase === 'correct' && (
              <div className="result">
                <Action onClick={() => void load(true)} disabled={pending}>Next round</Action>
              </div>
            )}
            {finished && <p className="result">A new challenge starts at midnight UTC.</p>}
          </>
        ) : pending && <p className="notice" role="status">Loading today’s matchup…</p>}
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
        <details>
          <summary>Credits</summary>
          <p>Ratings sourced from IMDb’s non-commercial dataset.</p>
          <p>Poster images sourced from TMDB.</p>
        </details>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Game />);
