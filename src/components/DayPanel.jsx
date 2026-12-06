import { formatLong } from '../lib/dates.js';

const FLOWS = [
  ['light', 'Light'],
  ['medium', 'Medium'],
  ['heavy', 'Heavy']
];

const SYMPTOMS = [
  'Cramps',
  'Headache',
  'Bloating',
  'Fatigue',
  'Backache',
  'Acne',
  'Cravings',
  'Nausea',
  'Tender breasts',
  'Trouble sleeping'
];

const MOODS = ['Happy', 'Calm', 'Low', 'Irritable', 'Anxious'];

const EMPTY = { flow: '', symptoms: [], mood: '', note: '' };

export default function DayPanel({ dayKey, today, isPeriod, log, onTogglePeriod, onChangeLog }) {
  const current = log || EMPTY;

  const toggleSymptom = (name) => {
    const has = current.symptoms.includes(name);
    onChangeLog(dayKey, {
      symptoms: has ? current.symptoms.filter((s) => s !== name) : [...current.symptoms, name]
    });
  };

  return (
    <section className="card day-panel" aria-label={`Log for ${formatLong(dayKey)}`}>
      <div className="panel-head">
        <h2>{formatLong(dayKey)}</h2>
        {dayKey === today && <span className="tag">Today</span>}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={isPeriod}
        className={`switch${isPeriod ? ' on' : ''}`}
        onClick={() => onTogglePeriod(dayKey)}
      >
        <span>Period day</span>
        <span className="track">
          <span className="knob" />
        </span>
      </button>

      {isPeriod && !log && <p className="footnote">Period day marked. Add how you feel below.</p>}

      {isPeriod && (
        <fieldset>
          <legend>Flow</legend>
          <div className="chips">
            {FLOWS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                className="chip"
                aria-pressed={current.flow === value}
                onClick={() => onChangeLog(dayKey, { flow: current.flow === value ? '' : value })}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend>Symptoms</legend>
        <div className="chips">
          {SYMPTOMS.map((name) => (
            <button
              key={name}
              type="button"
              className="chip"
              aria-pressed={current.symptoms.includes(name)}
              onClick={() => toggleSymptom(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Mood</legend>
        <div className="chips">
          {MOODS.map((name) => (
            <button
              key={name}
              type="button"
              className="chip"
              aria-pressed={current.mood === name}
              onClick={() => onChangeLog(dayKey, { mood: current.mood === name ? '' : name })}
            >
              {name}
            </button>
          ))}
        </div>
      </fieldset>

      <label htmlFor="day-note" className="field-label">
        Note
      </label>
      <textarea
        id="day-note"
        rows={3}
        maxLength={500}
        value={current.note}
        placeholder="Anything else worth remembering"
        onChange={(e) => onChangeLog(dayKey, { note: e.target.value })}
      />
    </section>
  );
}
