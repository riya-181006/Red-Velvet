import { diffDays, formatShort } from '../lib/dates.js';

export default function History({ stats, logs }) {
  const { periods } = stats;

  if (periods.length === 0) {
    return (
      <section className="card">
        <h2>Nothing here yet</h2>
        <p className="muted">Mark your period days on the calendar and your past cycles will show up here.</p>
      </section>
    );
  }

  const rows = periods
    .map((p, i) => {
      const next = periods[i + 1];
      return { ...p, cycle: next ? diffDays(next.start, p.start) : null };
    })
    .reverse();

  const maxCycle = Math.max(45, ...rows.map((r) => r.cycle || 0));

  const counts = {};
  Object.values(logs).forEach((log) => {
    log.symptoms.forEach((name) => {
      counts[name] = (counts[name] || 0) + 1;
    });
  });
  const topSymptoms = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <>
      <section className="card">
        <h2>Summary</h2>
        <dl className="summary">
          <div>
            <dt>Average cycle</dt>
            <dd>{stats.hasHistory ? `${stats.cycleLength} days` : 'Not enough data'}</dd>
          </div>
          <div>
            <dt>Average period</dt>
            <dd>{periods.length > 1 ? `${stats.periodLength} days` : 'Not enough data'}</dd>
          </div>
          <div>
            <dt>Periods logged</dt>
            <dd>{periods.length}</dd>
          </div>
        </dl>
      </section>

      <section className="card">
        <h2>Past cycles</h2>
        <ul className="cycle-list">
          {rows.map((row) => (
            <li key={row.start}>
              <div className="cycle-top">
                <span>
                  {row.start === row.end ? formatShort(row.start) : `${formatShort(row.start)} to ${formatShort(row.end)}`}
                </span>
                <span className="muted">
                  {row.length} day{row.length === 1 ? '' : 's'} of period
                </span>
              </div>
              <div className="bar" aria-hidden="true">
                <div className="bar-fill" style={{ width: `${row.cycle ? (row.cycle / maxCycle) * 100 : 0}%` }} />
              </div>
              <p className="footnote">{row.cycle ? `Cycle length ${row.cycle} days` : 'Current cycle'}</p>
            </li>
          ))}
        </ul>
      </section>

      {topSymptoms.length > 0 && (
        <section className="card">
          <h2>Most logged symptoms</h2>
          <ul className="symptom-list">
            {topSymptoms.map(([name, count]) => (
              <li key={name}>
                <span>{name}</span>
                <span className="muted">
                  {count} day{count === 1 ? '' : 's'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
