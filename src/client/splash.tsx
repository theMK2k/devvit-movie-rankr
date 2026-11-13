import './styles.css';
import { context, requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';
import { ALL_MOVIES, challengeTitle, findChallengeMode } from '../shared/challenges.ts';
import { Brand, Poster } from './ui.tsx';

function Splash() {
  const mode = findChallengeMode(context?.postData?.challengeMode) ?? ALL_MOVIES;
  const title = challengeTitle(mode);
  return (
    <main className="splash">
      <div className="splash-copy">
        <Brand />
        <h1>{title}</h1>
        <p>Pick the higher IMDb rating in a new challenge every day.</p>
        <button className="action" type="button" onClick={(event) => {
          if (context) {
            requestExpandedMode(event.nativeEvent, 'game', { title });
          } else {
            window.location.assign('./game.html');
          }
        }}>Play today</button>
      </div>
      <div className="splash-art" aria-hidden="true">
        <Poster movie={{ id: 'tt1375666', title: 'Inception', year: 2010 }} />
        <Poster movie={{ id: 'tt6751668', title: 'Parasite', year: 2019 }} />
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Splash />);
