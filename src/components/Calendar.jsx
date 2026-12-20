import { useRef, useState } from 'react';
import { MONTHS, WEEKDAYS, formatFull, monthGrid, rangeKeys, diffDays } from '../lib/dates.js';
import { Flower, Petal } from './Cherry.jsx';
import { phaseFor } from '../lib/insights.js';

export default function Calendar({
  view, dir, today, periodSet, stats, logs, selected, burst,
  onShift, onJumpToday, onSelect, onPaint, onOpen
}) {
  const cells = monthGrid(view.year, view.month);
  const drag = useRef(null);
  const [preview, setPreview] = useState(null);

  const effective = (key) => {
    if (preview && preview.keys.has(key)) return preview.mode === 'add';
    return periodSet.has(key);
  };

  const keyAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const cell = el && el.closest ? el.closest('[data-date]') : null;
    return cell ? cell.getAttribute('data-date') : null;
  };

  const handleDown = (e) => {
    const cell = e.target.closest('[data-date]');
    if (!cell) return;
    const key = cell.getAttribute('data-date');
    drag.current = { start: key, current: key, moved: false, mode: periodSet.has(key) ? 'remove' : 'add' };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {
      /* capture is optional */
    }
  };
  const handleMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const key = keyAt(e.clientX, e.clientY);
    if (!key || key === d.current) return;
    d.current = key;
    d.moved = true;
    setPreview({ keys: new Set(rangeKeys(d.start, key)), mode: d.mode });
  };
  const handleUp = () => {
    const d = drag.current;
    drag.current = null;
    setPreview(null);
    if (!d) return;
    if (!d.moved) onSelect(d.start);
    else onPaint(rangeKeys(d.start, d.current), d.mode);
  };
  const handleCancel = () => {
    drag.current = null;
    setPreview(null);
  };

  const sel = selected;
  const selLog = logs[sel];
  const selPhase = phaseFor(sel, stats);
  const selIsPeriod = periodSet.has(sel);
  const selDay = selPhase && selIsPeriod ? diffDays(sel, selPhase.period.start) + 1 : null;
  const pills = [];
  if (selLog) {
    if (selLog.mood) pills.push(`${selLog.mood} mood`);
    selLog.symptoms.forEach((s) => pills.push(s));
    if (selLog.flow) pills.push(`${selLog.flow[0].toUpperCase()}${selLog.flow.slice(1)} flow`);
    if (selLog.note) pills.push('Note');
  }

  return (
    <section className="calendar" aria-label="Calendar">
      <div className="cal-head">
        <button type="button" className="round-btn" aria-label="Previous month" onClick={() => onShift(-1)}>‹</button>
        <div className="cal-title">
          <h2 className="serif">{MONTHS[view.month]}</h2>
          <span>{view.year}</span>
        </div>
        <button type="button" className="round-btn" aria-label="Next month" onClick={() => onShift(1)}>›</button>
      </div>

      <div className="weekdays" aria-hidden="true">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => <span key={w}>{w}</span>)}
      </div>

      <div className="grid-clip">
        <div
          key={`${view.year}-${view.month}`}
          className={`grid slide-${dir}`}
          role="grid"
          aria-label={`${MONTHS[view.month]} ${view.year}`}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleCancel}
        >
          {cells.map((key, i) => {
            if (!key) return <div key={`b${i}`} className="cell empty" aria-hidden="true" />;
            const col = i % 7;
            const isPeriod = effective(key);
            const prev = col > 0 && cells[i - 1] ? effective(cells[i - 1]) : false;
            const nextP = col < 6 && cells[i + 1] ? effective(cells[i + 1]) : false;
            const predicted = !isPeriod && stats.predictedPeriod.has(key);
            const pPrev = col > 0 && cells[i - 1] && !effective(cells[i - 1]) && stats.predictedPeriod.has(cells[i - 1]);
            const pNext = col < 6 && cells[i + 1] && !effective(cells[i + 1]) && stats.predictedPeriod.has(cells[i + 1]);
            const fertile = stats.fertile.has(key);
            const ovulation = stats.ovulation.has(key);
            const log = logs[key];
            const hasSym = Boolean(log && (log.symptoms.length || log.flow || log.note));
            const hasMood = Boolean(log && log.mood);

            const label = [
              formatFull(key),
              isPeriod && 'period day',
              predicted && 'estimated period',
              ovulation && 'estimated ovulation',
              fertile && !ovulation && 'estimated fertile window',
              log && 'has a log'
            ].filter(Boolean).join(', ');

            return (
              <button
                key={key}
                type="button"
                role="gridcell"
                data-date={key}
                className={`cell${key === today ? ' is-today' : ''}${key === sel ? ' is-sel' : ''}`}
                aria-label={label}
                aria-pressed={isPeriod}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(key);
                  }
                }}
              >
                {isPeriod && <i className={`rb${prev ? '' : ' s'}${nextP ? '' : ' e'}`} />}
                {predicted && <i className={`pd${pPrev ? ' nl' : ' s'}${pNext ? ' nr' : ' e'}`} />}
                {fertile && !isPeriod && <i className="fd" />}
                {ovulation && <span className="ov"><Flower size={14} /></span>}
                <span className="num">{Number(key.slice(8))}</span>
                {(hasSym || hasMood) && (
                  <span className="gl">
                    {hasSym && <i className="dt" />}
                    {hasMood && <i className="dt big" />}
                  </span>
                )}
                {burst && burst.keys.includes(key) && (
                  <span className="burst" key={burst.id} aria-hidden="true">
                    {[0, 1, 2, 3, 4, 5].map((n) => <Petal key={n} size={10} fill="var(--soft)" style={{ '--a': `${n * 60}deg` }} />)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <p className="hintline">Tap a day to look at it. Drag across days to mark or unmark a range.</p>

      <ul className="legend-grid">
        <li><i className="lg-pill" /> Period, logged</li>
        <li><i className="lg-pill est" /> Period, estimated</li>
        <li><i className="lg-dots" /> Fertile window, est.</li>
        <li><Flower size={16} /> Ovulation, est.</li>
        <li><i className="dt" /><i className="dt big" /> Symptom, mood</li>
        <li><i className="lg-today" /> Today</li>
      </ul>

      <div className="peek">
        <button type="button" className="peek-card" onClick={() => onOpen(sel)} aria-label={`Open diary page for ${formatFull(sel)}`}>
          <span className="peek-top">
            <span className="serif">{formatFull(sel)}</span>
            <span className="small">{selDay ? `Period day ${selDay}` : sel === today ? 'Today' : ''}</span>
          </span>
          <span className="pills">
            {pills.length ? pills.slice(0, 6).map((p) => <span key={p} className="pill">{p}</span>) : <span className="small">Nothing logged yet. Open the page.</span>}
          </span>
        </button>
        <button type="button" className="link-btn" onClick={onJumpToday}>Back to today</button>
      </div>
    </section>
  );
}
