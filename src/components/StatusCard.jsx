import { describeToday } from '../lib/predict.js';

export default function StatusCard({ stats, periodSet, today }) {
  const info = describeToday(stats, periodSet, today);

  return (
    <section className="card status" aria-live="polite">
      <p className="eyebrow">Today</p>
      <h2>{info.title}</h2>
      <p className="muted">{info.sub}</p>
      {info.fertile && <p className="fertile-line">{info.fertile}</p>}
      <dl className="stat-row">
        <div>
          <dt>Cycle</dt>
          <dd>{stats.cycleLength} days</dd>
        </div>
        <div>
          <dt>Period</dt>
          <dd>{stats.periodLength} days</dd>
        </div>
      </dl>
      {!stats.hasHistory && (
        <p className="footnote">Using your default lengths until you have logged two periods.</p>
      )}
    </section>
  );
}
