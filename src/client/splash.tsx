import './styles.css';
import { context, requestExpandedMode } from '@devvit/web/client';
import { lazy, Suspense, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ALL_MOVIES, challengeTitle, findChallengeMode } from '../shared/challenges.ts';
import { launchPosters } from './launch-posters.ts';
import { Brand, ChallengeHeadline, Poster } from './ui.tsx';

declare const __LOCAL_PLAYTEST__: boolean;

const PlaytestTools = __LOCAL_PLAYTEST__ ? lazy(() => import('./playtest-tools.tsx').then((module) => ({ default: module.PlaytestTools }))) : null;

function Splash() {
  const previewMode = __LOCAL_PLAYTEST__ ? new URLSearchParams(window.location.search).get('mode') : null;
  const mode = findChallengeMode(context?.postData?.challengeMode ?? previewMode) ?? ALL_MOVIES;
  const title = challengeTitle(mode);
  const rules = useRef<HTMLDialogElement>(null);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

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
        <button className="action" type="button" disabled={resetting} onClick={(event) => {
          if (context) {
            requestExpandedMode(event.nativeEvent, 'game', { title });
          } else {
            const gameUrl = __LOCAL_PLAYTEST__ && previewMode
              ? `./game.html?mode=${encodeURIComponent(mode.id)}`
              : './game.html';
            window.location.assign(gameUrl);
          }
        }}>Play today</button>
        <button className="splash-rules-trigger" type="button" aria-haspopup="dialog"
          onClick={() => rules.current?.showModal()}>
          How to play
        </button>
        <dialog className="splash-rules" ref={rules} aria-labelledby="rules-title">
          <h2 id="rules-title">How to play</h2>
          <p>Survive 10 rounds by picking the movie with the higher IMDb rating. Earn 10 points per correct pick, plus up to 10 bonus points for answering quickly.</p>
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
