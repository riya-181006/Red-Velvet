import { useRef, useState } from 'react';
import { downloadBackup, parseBackup, THEMES } from '../lib/storage.js';
import { Cherry } from './Cherry.jsx';

const THEME_INFO = {
  velvet: ['Plum velvet', '#1B0E24', '#E8477F'],
  cherry: ['Cherry', '#1F0A10', '#FF5A73'],
  raspberry: ['Raspberry', '#230F1E', '#F266A0'],
  blush: ['Blush', '#2B1822', '#F2A0B5']
};

function Stepper({ id, label, hint, value, min, max, onChange }) {
  return (
    <div className="row">
      <div>
        <label htmlFor={id}>{label}</label>
        <p className="small">{hint}</p>
      </div>
      <div className="stepper">
        <button type="button" aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(min, value - 1))}>−</button>
        <output id={id}>{value}</output>
        <button type="button" aria-label={`Increase ${label}`} onClick={() => onChange(Math.min(max, value + 1))}>+</button>
      </div>
    </div>
  );
}

export default function You({ data, stats, onSettings, onReplace, onClear, onEgg }) {
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const taps = useRef(0);
  const fileRef = useRef(null);
  const logCount = Object.keys(data.logs).length;

  const pick = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const result = parseBackup(await file.text().catch(() => ''));
    if (!result.ok) {
      setPending(null);
      return setMessage('That file is not a Red Velvet backup.');
    }
    setMessage('');
    setPending(result);
  };

  const restore = () => {
    onReplace(pending.data);
    setPending(null);
    setMessage('Backup restored.');
  };

  const egg = () => {
    taps.current += 1;
    if (taps.current >= 5) {
      taps.current = 0;
      onEgg();
    }
  };

  return (
    <div className="stack">
      <h2 className="display">You</h2>

      <section className="card">
        <h3 className="serif">Colours</h3>
        <div className="themes" role="radiogroup" aria-label="Theme">
          {THEMES.map((t) => (
            <button key={t} type="button" role="radio" aria-checked={data.settings.theme === t} className="theme-btn" onClick={() => onSettings({ theme: t })}>
              <span className="swatch" style={{ background: THEME_INFO[t][1] }}><i style={{ background: THEME_INFO[t][2] }} /></span>
              <span>{THEME_INFO[t][0]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h3 className="serif">Defaults</h3>
        <p className="muted">Used for predictions until you have logged two periods.</p>
        <Stepper id="cycle-length" label="Cycle length" hint="Days from one period start to the next" value={data.settings.cycleLength} min={21} max={45} onChange={(n) => onSettings({ cycleLength: n })} />
        <Stepper id="period-length" label="Period length" hint="Days of bleeding" value={data.settings.periodLength} min={2} max={10} onChange={(n) => onSettings({ periodLength: n })} />
      </section>

      <section className="card">
        <h3 className="serif">Backup</h3>
        <p className="muted">Everything lives on this phone only. Clearing browser data or changing phones erases it, so export a backup now and then.</p>
        <p className="small">Saved now: {stats.periods.length} period{stats.periods.length === 1 ? '' : 's'} and {logCount} daily log{logCount === 1 ? '' : 's'}.</p>
        <div className="btn-row">
          <button type="button" className="btn primary" onClick={() => downloadBackup(data)}>Export backup</button>
          <button type="button" className="btn" onClick={() => fileRef.current && fileRef.current.click()}>Import backup</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={pick} />
        </div>
        {pending && (
          <div className="confirm" role="alertdialog" aria-label="Restore this backup">
            <p>
              This backup has {pending.data.periodDays.length} period day{pending.data.periodDays.length === 1 ? '' : 's'} and {Object.keys(pending.data.logs).length} daily log{Object.keys(pending.data.logs).length === 1 ? '' : 's'}.
              Restoring replaces everything on this phone.
              {pending.dropped ? ' Some entries had invalid dates and were skipped.' : ''}
            </p>
            <div className="btn-row">
              <button type="button" className="btn primary" onClick={restore}>Replace my data</button>
              <button type="button" className="btn" onClick={() => setPending(null)}>Cancel</button>
            </div>
          </div>
        )}
        {message && <p className="notice" role="status">{message}</p>}
      </section>

      <section className="card">
        <h3 className="serif">Delete everything</h3>
        <p className="muted">Removes all period days, logs and settings from this phone.</p>
        <div className="btn-row">
          <button type="button" className="btn danger" onClick={() => { if (!confirmClear) return setConfirmClear(true); onClear(); setConfirmClear(false); setMessage('All data deleted.'); }}>
            {confirmClear ? 'Tap again to delete' : 'Delete all data'}
          </button>
          {confirmClear && <button type="button" className="btn" onClick={() => setConfirmClear(false)}>Cancel</button>}
        </div>
      </section>

      <section className="card">
        <h3 className="serif">About Red Velvet</h3>
        <button type="button" className="egg" onClick={egg} aria-label="Red Velvet cherry"><Cherry mood="Happy" size={44} /></button>
        <p className="muted">No account, no server, no tracking. Your logs never leave this phone. To install, use Add to Home Screen in your browser menu.</p>
        <p className="muted">Predictions are estimates from your own logs: the next period comes from your average cycle, ovulation is about 14 days before it, and the fertile window runs from 5 days before to 1 day after. This is not medical advice and it is not birth control. See a doctor if anything worries you.</p>
      </section>
    </div>
  );
}
