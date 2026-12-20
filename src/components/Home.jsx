import { describeToday } from '../lib/predict.js';
import { headsUp } from '../lib/insights.js';
import { diffDays, formatFull, formatShort, fromKey, DAY_NAMES, MONTHS } from '../lib/dates.js';
import Dial, { cycleInfo } from './Dial.jsx';
import { Cherry, Drop, Flower, Petal, MOODS } from './Cherry.jsx';

function centerText(stats, today, info) {
  if (!info) return { label: 'Hello', big: '', sub: 'Log your last period to start' };
  if (stats.stale) return { label: 'Last logged', big: '', sub: formatShort(stats.lastStart) };
  const inPeriod = stats.periods.some((p) => today >= p.start && today <= p.end);
  const d = stats.nextStart ? diffDays(stats.nextStart, today) : null;
  let sub = '';
  if (inPeriod) sub = `Period day ${diffDays(today, stats.lastStart) + 1}`;
  else if (d === null) sub = '';
  else if (d > 1) sub = `Next period in about ${d} days`;
  else if (d === 1) sub = 'Next period expected tomorrow';
  else if (d === 0) sub = 'Period expected today';
  else sub = `Period is ${-d} day${d === -1 ? '' : 's'} late`;
  return { label: 'Cycle day', big: String(info.day), sub };
}

const GREETING = {
  none: 'Welcome. Start with your last period.',
  period: 'Take it easy today.',
  late: 'Running late happens. Log it when it starts.',
  stale: 'It has been a while. Update your latest period.'
};

export default function Home({ stats, today, logs, insights, periodSet, onMood, onOpenDay, onGoCalendar }) {
  const info = cycleInfo(stats, today);
  const text = centerText(stats, today, info);
  const hint = headsUp(insights, stats, logs, today);
  const d = fromKey(today);
  const dateLine = `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  const todayMood = logs[today] ? logs[today].mood : '';
  const fertileNote = describeToday(stats, periodSet, today).fertile;

  let greet = '';
  if (!info) greet = GREETING.none;
  else if (stats.stale) greet = GREETING.stale;
  else if (periodSet.has(today)) greet = GREETING.period;
  else if (stats.nextStart && diffDays(stats.nextStart, today) < 0) greet = GREETING.late;

  return (
    <div className="home">
      <span className="drift d1"><Petal size={22} fill="var(--soft)" /></span>
      <span className="drift d2"><Petal size={18} fill="var(--accent)" /></span>

      <div className="home-head">
        <span className="lab">{dateLine}</span>
        <h2 className="display">A little check‑in with yourself.</h2>
        {greet && <p className="muted">{greet}</p>}
      </div>

      <Dial stats={stats} today={today}>
        <span className="lab">{text.label}</span>
        {text.big && <span className="big-num">{text.big}</span>}
        <span className="dial-sub">{text.sub}</span>
      </Dial>

      <ul className="legend-row">
        <li><i className="lg-pill" /> Period</li>
        <li><i className="lg-dots" /> Fertile window, est.</li>
        <li><Flower size={13} /> Ovulation, est.</li>
        <li><i className="lg-today" /> Today</li>
      </ul>

      {stats.stale && (
        <p className="notice" role="status">
          Your last logged period was a while ago, so predictions are paused until you log a new one.
        </p>
      )}

      {info && !stats.stale && stats.nextStart && (
        <div className="next-card">
          <div>
            <span className="small">Next period, estimated</span>
            <strong className="serif">{formatFull(stats.nextStart)}</strong>
          </div>
          <Drop size={26} fill="var(--pred)" dashed />
        </div>
      )}
      {!info && (
        <button type="button" className="btn primary wide" onClick={onGoCalendar}>
          Open the calendar
        </button>
      )}

      {fertileNote && info && !stats.stale && (
        <p className="muted center">
          {fertileNote} This is an estimate and not a way to avoid pregnancy.
        </p>
      )}
      {hint && <p className="hint-line">{hint}</p>}

      <section className="paper-card" aria-label="How does today feel">
        <div className="paper-row">
          <h3 className="serif">How does today feel?</h3>
          <button type="button" className="link-btn dark" onClick={() => onOpenDay(today)}>
            Open today's page
          </button>
        </div>
        <div className="cherry-row" role="group" aria-label="Mood">
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              className="mc"
              aria-label={m}
              aria-pressed={todayMood === m}
              onClick={() => onMood(todayMood === m ? '' : m)}
            >
              <Cherry mood={m} size={36} />
            </button>
          ))}
        </div>
        <p className="mood-name" aria-live="polite">{todayMood || 'Tap a cherry'}</p>
      </section>
    </div>
  );
}
