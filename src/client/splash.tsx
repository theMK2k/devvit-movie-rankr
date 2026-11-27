import './styles.css';
import { context, requestExpandedMode } from '@devvit/web/client';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ALL_MOVIES, challengeTitle, findChallengeMode } from '../shared/challenges.ts';
import type { ChallengeProgress } from '../shared/game.ts';
import { launchPosters } from './launch-posters.ts';
import { Brand, ChallengeHeadline, Poster, StandingText } from './ui.tsx';

declare const __LOCAL_PLAYTEST__: boolean;

const PlaytestTools = __LOCAL_PLAYTEST__ ? lazy(() => import('./playtest-tools.tsx').then((module) => ({ default: module.PlaytestTools }))) : null;

function Splash() {
  const previewMode = __LOCAL_PLAYTEST__ ? new URLSearchParams(window.location.search).get('mode') : null;
  const mode = findChallengeMode(context?.postData?.challengeMode ?? previewMode) ?? ALL_MOVIES;
  const title = challengeTitle(mode);
  const rules = useRef<HTMLDialogElement>(null);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [progress, setProgress] = useState<ChallengeProgress>();
  const result = progress?.result;
  const signedOut = progress?.signedIn === false;

  useEffect(() => {
    if (resetting) return;
    let request: AbortController | undefined;

    async function refreshProgress() {
      if (document.visibilityState === 'hidden') return;
      request?.abort();
      const controller = new AbortController();
      request = controller;
      const url = __LOCAL_PLAYTEST__ ? `/api/progress?mode=${encodeURIComponent(mode.id)}` : '/api/progress';
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) return;
        const saved: ChallengeProgress = await response.json();
        if (!controller.signal.aborted) setProgress(saved);
      } catch {
        // Keep the launch screen usable when the progress request fails.
      }
    }

    void refreshProgress();
    document.addEventListener('visibilitychange', refreshProgress);
    window.addEventListener('focus', refreshProgress);
    window.addEventListener('pageshow', refreshProgress);
    return () => {
      request?.abort();
      document.removeEventListener('visibilitychange', refreshProgress);
      window.removeEventListener('focus', refreshProgress);
      window.removeEventListener('pageshow', refreshProgress);
    };
  }, [mode.id, resetting]);

  async function reset() {
    setResetting(true);
    setResetMessage('');
    try {
      const query = new URLSearchParams({ mode: mode.id, defer: '1' });
      const response = await fetch(`/api/playtest/reset?${query}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Reset failed');
      setProgress(undefined);
      setResetMessage('Playtest reset.');
    } catch {
      setResetMessage('Couldn’t reset the playtest. Try again.');
    } finally {
      setResetting(false);
    }
  }

  return (
    <main className="splash">
      <div className="splash-copy">
        <Brand />
        <h1><ChallengeHeadline mode={mode} /></h1>
        {(signedOut || result || progress?.unavailable) && (
          <p className="splash-progress" role="status">
            {signedOut ? 'Sign in to Reddit to play this game.'
              : result ? `You already played this challenge and scored ${result.points.toLocaleString()} of ${result.maxPoints.toLocaleString()} points.`
              : 'This daily challenge is unavailable.'}
            {result?.standing && <><br /><StandingText standing={result.standing} isPast={progress.isPast} /></>}
          </p>
        )}
        <div className="splash-actions">
          {!signedOut && !progress?.unavailable && <button className="action" type="button" disabled={resetting} onClick={(event) => {
            if (context) {
              requestExpandedMode(event.nativeEvent, 'game', { title });
            } else {
              const gameUrl = __LOCAL_PLAYTEST__ && previewMode
                ? `./game.html?mode=${encodeURIComponent(mode.id)}`
                : './game.html';
              window.location.assign(gameUrl);
            }
          }}>{result ? 'View result' : progress?.isPast ? 'Play challenge' : 'Play today'}</button>}
          <button className="splash-rules-trigger" type="button" aria-haspopup="dialog"
            onClick={() => rules.current?.showModal()}>
            How to play
          </button>
        </div>
        <dialog className="splash-rules" ref={rules} aria-labelledby="rules-title">
          <h2 id="rules-title">How to play</h2>
          <p>Survive 10 rounds by picking the movie with the higher IMDb rating. Earn 10 points per correct pick, plus up to 10 bonus points for answering quickly. Your first miss gives you a second chance. Correct picks after that earn half points, and a second miss ends your run.</p>
          <form method="dialog">
            <button className="action" autoFocus>Close</button>
          </form>
        </dialog>
      </div>
      <div className="splash-art" aria-hidden="true">
        {launchPosters[mode.id]?.map((movie) => <Poster key={movie.id} movie={movie} />)}
      </div>
      {PlaytestTools && (
        <div className="splash-playtest">
          <Suspense>
            <PlaytestTools mode={mode.id} pending={resetting} onReset={() => void reset()} />
          </Suspense>
          {resetMessage && <p role="status">{resetMessage}</p>}
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Splash />);
