import { useEffect, useRef } from 'react';
import { formatFull } from '../lib/dates.js';
import { Cherry, Drop, Ribbon, MOODS } from './Cherry.jsx';

const FLOWS = [['light', 'Light', 14], ['medium', 'Medium', 18], ['heavy', 'Heavy', 24]];
const SYMPTOMS = ['Cramps', 'Headache', 'Bloating', 'Fatigue', 'Backache', 'Acne', 'Cravings', 'Nausea', 'Tender breasts', 'Trouble sleeping'];
const EMPTY = { flow: '', symptoms: [], mood: '', note: '' };

export default function Diary({ dayKey, today, isPeriod, periodDay, log, onTogglePeriod, onChangeLog, onClose }) {
  const current = log || EMPTY;
  const closeRef = useRef(null);
  const sheetRef = useRef(null);

  useEffect(() => {
    const prev = document.activeElement;
    closeRef.current && closeRef.current.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && sheetRef.current) {
        const items = sheetRef.current.querySelectorAll('button, textarea, [href]');
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (prev && prev.focus) prev.focus();
    };
  }, [onClose]);

  const toggleSymptom = (name) => {
    const has = current.symptoms.includes(name);
    onChangeLog(dayKey, { symptoms: has ? current.symptoms.filter((s) => s !== name) : [...current.symptoms, name] });
  };

  return (
    <div className="scrim" onClick={onClose}>
      <section
        ref={sheetRef}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`Diary page for ${formatFull(dayKey)}`}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="ribbon-mark"><Ribbon height={52} /></span>
        <header className="sheet-head">
          <div>
            <h2 className="serif">{formatFull(dayKey)}</h2>
            <p className="small">{isPeriod && periodDay ? `Period day ${periodDay}` : dayKey === today ? 'Today' : 'Dear diary'}</p>
          </div>
          <button ref={closeRef} type="button" className="round-btn paper" aria-label="Close diary page" onClick={onClose}>×</button>
        </header>

        <button type="button" role="switch" aria-checked={isPeriod} className={`switch${isPeriod ? ' on' : ''}`} onClick={() => onTogglePeriod(dayKey)}>
          <span>Period day</span>
          <span className="track"><span className="knob" /></span>
        </button>

        {isPeriod && (
          <fieldset>
            <legend>Flow</legend>
            <div className="drops">
              {FLOWS.map(([value, label, size]) => (
                <button key={value} type="button" className="drop-btn" aria-pressed={current.flow === value} onClick={() => onChangeLog(dayKey, { flow: current.flow === value ? '' : value })}>
                  <Drop size={size + 8} fill="var(--period)" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend>How are you feeling?</legend>
          <div className="mood-grid">
            {MOODS.map((m) => (
              <button key={m} type="button" className="mood-btn" aria-pressed={current.mood === m} onClick={() => onChangeLog(dayKey, { mood: current.mood === m ? '' : m })}>
                <Cherry mood={m} size={40} />
                <span>{m}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Symptoms</legend>
          <div className="stickers">
            {SYMPTOMS.map((name) => (
              <button key={name} type="button" className="sticker" aria-pressed={current.symptoms.includes(name)} onClick={() => toggleSymptom(name)}>
                {current.symptoms.includes(name) && <span className="tick" aria-hidden="true">✓</span>}
                {name}
              </button>
            ))}
          </div>
        </fieldset>

        <label htmlFor="day-note" className="legend-like">Dear diary</label>
        <textarea id="day-note" rows={4} maxLength={500} value={current.note} placeholder="Anything worth remembering" onChange={(e) => onChangeLog(dayKey, { note: e.target.value })} />

        <p className="small saved">Saved on this phone only.</p>
      </section>
    </div>
  );
}
