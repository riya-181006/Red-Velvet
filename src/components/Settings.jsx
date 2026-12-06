import { useRef, useState } from 'react';
import { downloadBackup } from '../lib/storage.js';

function Stepper({ id, label, hint, value, min, max, onChange }) {
  return (
    <div className="row">
      <div>
        <label htmlFor={id}>{label}</label>
        {hint && <p className="footnote">{hint}</p>}
      </div>
      <div className="stepper">
        <button type="button" aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(min, value - 1))}>
          −
        </button>
        <output id={id}>{value}</output>
        <button type="button" aria-label={`Increase ${label}`} onClick={() => onChange(Math.min(max, value + 1))}>
          +
        </button>
      </div>
    </div>
  );
}

export default function Settings({ data, stats, onSettings, onReplace, onClear }) {
  const [message, setMessage] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileRef = useRef(null);

  const handleImport = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.periodDays)) throw new Error('Not a backup');
      onReplace(parsed);
      setMessage('Backup restored.');
    } catch (err) {
      setMessage('That file is not a Red Velvet backup.');
    }
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClear();
    setConfirmClear(false);
    setMessage('All data deleted.');
  };

  const logCount = Object.keys(data.logs).length;

  return (
    <>
      <section className="card">
        <h2>Defaults</h2>
        <p className="muted">Used for predictions until you have logged two periods.</p>
        <Stepper
          id="cycle-length"
          label="Cycle length"
          hint="Days from one period start to the next"
          value={data.settings.cycleLength}
          min={21}
          max={45}
          onChange={(n) => onSettings({ cycleLength: n })}
        />
        <Stepper
          id="period-length"
          label="Period length"
          hint="Days of bleeding"
          value={data.settings.periodLength}
          min={2}
          max={10}
          onChange={(n) => onSettings({ periodLength: n })}
        />
      </section>

      <section className="card">
        <h2>Backup</h2>
        <p className="muted">
          Everything is saved on this phone only. Clearing browser data or switching phones deletes it, so export a
          backup now and then.
        </p>
        <p className="footnote">
          Saved now: {stats.periods.length} period{stats.periods.length === 1 ? '' : 's'} and {logCount} daily log
          {logCount === 1 ? '' : 's'}.
        </p>
        <div className="btn-row">
          <button type="button" className="btn primary" onClick={() => downloadBackup(data)}>
            Export backup
          </button>
          <button type="button" className="btn" onClick={() => fileRef.current && fileRef.current.click()}>
            Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={handleImport}
          />
        </div>
        {message && (
          <p className="notice" role="status">
            {message}
          </p>
        )}
      </section>

      <section className="card">
        <h2>Delete everything</h2>
        <p className="muted">Removes all period days, logs and settings from this phone.</p>
        <div className="btn-row">
          <button type="button" className="btn danger" onClick={handleClear}>
            {confirmClear ? 'Tap again to delete' : 'Delete all data'}
          </button>
          {confirmClear && (
            <button type="button" className="btn" onClick={() => setConfirmClear(false)}>
              Cancel
            </button>
          )}
        </div>
      </section>

      <section className="card">
        <h2>About Red Velvet</h2>
        <p className="muted">
          No account and no server. Your logs never leave this phone. To install, use Add to Home Screen in your
          browser menu.
        </p>
        <p className="muted">
          Predictions are estimates from your own logs: the next period comes from your average cycle, ovulation is
          about 14 days before it, and the fertile window runs from 5 days before to 1 day after. This is not medical
          advice and it is not birth control. See a doctor if anything worries you.
        </p>
      </section>
    </>
  );
}
