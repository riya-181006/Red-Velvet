import { diffDays, formatShort } from '../lib/dates.js';
import { symptomStrip, moodTally } from '../lib/trends.js';
import { Cherry, MOODS } from './Cherry.jsx';

function Empty({ title, children }) {
  return (
    <div className="empty">
      <h3 className="serif">{title}</h3>
      <p className="muted">{children}</p>
    </div>
  );
}

function CycleDots({ lengths, avg }) {
  const list = lengths.slice(-12);
  const lo = Math.min(...list, avg) - 2;
  const hi = Math.max(...list, avg) + 2;
  const W = 320;
  const H = 150;
  const pad = { l: 30, r: 10, t: 12, b: 22 };
  const x = (i) => pad.l + (list.length === 1 ? (W - pad.l - pad.r) / 2 : (i * (W - pad.l - pad.r)) / (list.length - 1));
  const y = (v) => pad.t + ((hi - v) / (hi - lo)) * (H - pad.t - pad.b);
  const ticks = [Math.ceil(lo), Math.round(avg), Math.floor(hi)].filter((v, i, a) => a.indexOf(v) === i);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={`Cycle lengths in days: ${list.join(', ')}. Average ${avg}.`}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="grid-line" />
          <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="axis">{t}</text>
        </g>
      ))}
      <line x1={pad.l} x2={W - pad.r} y1={y(avg)} y2={y(avg)} className="avg-line" />
      <polyline points={list.map((v, i) => `${x(i)},${y(v)}`).join(' ')} className="dot-line" />
      {list.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r={i === list.length - 1 ? 6 : 4.5} className="dot" />
      ))}
      <text x={pad.l} y={H - 5} className="axis">older</text>
      <text x={W - pad.r} y={H - 5} textAnchor="end" className="axis">latest</text>
    </svg>
  );
}

export default function Trends({ stats, logs, insights, onGoCalendar }) {
  const { periods } = stats;

  if (periods.length === 0) {
    return (
      <div className="stack">
        <h2 className="display">Your trends</h2>
        <section className="card">
          <Empty title="Nothing to chart yet">
            Mark your period days on the calendar and your cycles will appear here as a timeline. Charts only show what
            you have actually logged.
          </Empty>
          <button type="button" className="btn primary wide" onClick={onGoCalendar}>Open the calendar</button>
        </section>
      </div>
    );
  }

  const rows = periods
    .map((p, i) => ({ ...p, cycle: periods[i + 1] ? diffDays(periods[i + 1].start, p.start) : null }))
    .reverse();
  const maxCycle = Math.max(35, ...rows.map((r) => r.cycle || 0));
  const strip = symptomStrip(logs, stats);
  const tally = moodTally(logs);
  const moodTotal = Object.values(tally).reduce((a, b) => a + b, 0);
  const { patterns, flow } = insights;
  const lengths = stats.cycleLengths;
  const stripDays = Math.min(35, Math.max(stats.cycleLength, 28));

  return (
    <div className="stack">
      <h2 className="display">Your trends</h2>

      <section className="card">
        <h3 className="serif">At a glance</h3>
        <dl className="summary">
          <div><dt>Average cycle</dt><dd>{stats.hasHistory ? `${stats.cycleLength} days` : 'Not yet'}</dd></div>
          <div><dt>Average period</dt><dd>{periods.length > 1 ? `${stats.periodLength} days` : 'Not yet'}</dd></div>
          <div><dt>Periods logged</dt><dd>{periods.length}</dd></div>
        </dl>
        {!stats.hasHistory && <p className="muted">Averages appear once you have logged two periods. Until then, your default lengths are used.</p>}
      </section>

      <section className="card">
        <h3 className="serif">Timeline</h3>
        <ul className="timeline">
          {rows.map((row) => (
            <li key={row.start}>
              <div className="tl-top">
                <span>{row.start === row.end ? formatShort(row.start) : `${formatShort(row.start)} to ${formatShort(row.end)}`}</span>
                <span className="muted">{row.cycle ? `${row.cycle}-day cycle` : 'Current cycle'}</span>
              </div>
              <div className="tl-bar" aria-hidden="true" style={{ width: `${((row.cycle || stats.cycleLength) / maxCycle) * 100}%` }}>
                <i className="tl-period" style={{ width: `${(row.length / (row.cycle || stats.cycleLength)) * 100}%` }} />
              </div>
              <span className="small">{row.length} day{row.length === 1 ? '' : 's'} of period</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3 className="serif">Cycle length</h3>
        {lengths.length >= 2 ? (
          <>
            <CycleDots lengths={lengths} avg={stats.cycleLength} />
            <p className="small">Each dot is one cycle. The dashed line is your average.</p>
          </>
        ) : (
          <Empty title="One more cycle to go">A chart needs at least three logged periods. Yours will draw itself once they are in.</Empty>
        )}
      </section>

      <section className="card">
        <h3 className="serif">Symptoms by cycle day</h3>
        {strip.length ? (
          <>
            <div className="strip-scroll">
              {strip.map((row) => (
                <div key={row.name} className="strip-row">
                  <span className="strip-name">{row.name}</span>
                  <div className="strip-cells" style={{ gridTemplateColumns: `repeat(${stripDays}, 1fr)` }} role="img"
                    aria-label={`${row.name} logged on ${Object.keys(row.counts).length} different cycle days`}>
                    {Array.from({ length: stripDays }, (_, i) => {
                      const c = row.counts[i + 1] || 0;
                      return <i key={i} className={c ? 'on' : ''} style={c ? { opacity: 0.35 + 0.65 * (c / row.max) } : undefined} />;
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="strip-axis small"><span>Day 1</span><span>Day {stripDays}</span></div>
            <p className="small">Darker means you logged it on that cycle day in more cycles.</p>
          </>
        ) : (
          <Empty title="No symptoms logged">Log symptoms on your diary pages and they will line up here by day of cycle.</Empty>
        )}
      </section>

      <section className="card">
        <h3 className="serif">How you have felt</h3>
        {moodTotal ? (
          <ul className="mood-tally">
            {MOODS.filter((m) => tally[m]).map((m) => (
              <li key={m}><Cherry mood={m} size={34} /><strong>{tally[m]}</strong><span className="small">{m}</span></li>
            ))}
          </ul>
        ) : (
          <Empty title="No moods yet">Tap a cherry on the Today screen to start. Hard days count too.</Empty>
        )}
      </section>

      <section className="card">
        <h3 className="serif">Patterns</h3>
        {patterns.length === 0 ? (
          <Empty title="Still learning you">Patterns need a symptom or mood on at least 3 days across 2 cycles. Keep logging and they will show up here.</Empty>
        ) : (
          <ul className="pattern-list">
            {patterns.map((p) => (
              <li key={p.name}>
                <p><strong>{p.name}</strong> mostly shows up {p.text}.</p>
                <p className="small">Logged on {p.count} days across {p.cycles} cycles</p>
              </li>
            ))}
          </ul>
        )}
        {flow && (
          <div className="flow-note">
            <h4 className="serif">Flow</h4>
            <p className="muted">
              Most of your period days are {flow.common}. You logged {flow.counts.light} light, {flow.counts.medium} medium and {flow.counts.heavy} heavy days.
              {flow.heavyDay ? ` Heavy flow is most often on day ${flow.heavyDay}.` : ''}
            </p>
          </div>
        )}
        <p className="small">These patterns come only from what you log here. They are not medical advice. If you have severe pain, very heavy bleeding or anything that worries you, talk to a doctor.</p>
      </section>
    </div>
  );
}
