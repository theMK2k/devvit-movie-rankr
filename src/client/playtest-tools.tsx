import './playtest.css';
import { challengeModes } from '../shared/challenges.ts';

export function PlaytestTools({ mode, pending, onReset }: {
  mode: string;
  pending: boolean;
  onReset: () => void;
}) {
  return (
    <div className="playtest-tools">
      <label>
        Challenge
        <select value={mode} disabled={pending} onChange={(event) => {
          const url = new URL(window.location.href);
          url.searchParams.set('mode', event.currentTarget.value);
          window.location.assign(url.href);
        }}>
          {challengeModes.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <button className="playtest-reset" type="button" disabled={pending} onClick={onReset}>Reset playtest</button>
    </div>
  );
}
