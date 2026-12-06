import { useRef, useState } from 'react';
import { MONTHS, WEEKDAYS, formatLong, monthGrid, rangeKeys } from '../lib/dates.js';

export default function Calendar({
  view,
  today,
  periodSet,
  stats,
  logs,
  selected,
  onShift,
  onJumpToday,
  onSelect,
  onPaint
}) {
  const cells = monthGrid(view.year, view.month);
  const drag = useRef(null);
  const [preview, setPreview] = useState(null);

  const keyAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const cell = el && el.closest ? el.closest('[data-date]') : null;
    return cell ? cell.getAttribute('data-date') : null;
  };

  const handleDown = (e) => {
    const cell = e.target.closest('[data-date]');
    if (!cell) return;
    const key = cell.getAttribute('data-date');
    drag.current = {
      start: key,
      current: key,
      moved: false,
      mode: periodSet.has(key) ? 'remove' : 'add'
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {
      drag.current.captured = false;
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

  return (
    <section className="card calendar" aria-label="Calendar">
      <div className="cal-head">
        <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => onShift(-1)}>
          ‹
        </button>
        <h2>
          {MONTHS[view.month]} {view.year}
        </h2>
        <button type="button" className="icon-btn" aria-label="Next month" onClick={() => onShift(1)}>
          ›
        </button>
      </div>

      <div className="weekdays" aria-hidden="true">
        {WEEKDAYS.map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </div>

      <div
        className="grid"
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleCancel}
      >
        {cells.map((key, i) => {
          if (!key) return <div key={`blank-${i}`} className="cell empty" aria-hidden="true" />;

          const previewing = Boolean(preview && preview.keys.has(key));
          const isPeriod = previewing ? preview.mode === 'add' : periodSet.has(key);
          const predicted = !isPeriod && stats.predictedPeriod.has(key);
          const fertile = stats.fertile.has(key);
          const ovulation = stats.ovulation.has(key);
          const log = logs[key];
          const hasLog = Boolean(log && (log.symptoms.length || log.flow || log.mood || log.note));

          const classes = ['cell'];
          if (isPeriod) classes.push('period');
          if (predicted) classes.push('predicted');
          if (fertile) classes.push('fertile');
          if (ovulation) classes.push('ovulation');
          if (key === today) classes.push('today');
          if (key === selected) classes.push('selected');
          if (previewing) classes.push('previewing');

          const label = [
            formatLong(key),
            isPeriod && 'period day',
            predicted && 'predicted period',
            ovulation && 'estimated ovulation',
            fertile && !ovulation && 'fertile window',
            hasLog && 'has a log'
          ]
            .filter(Boolean)
            .join(', ');

          return (
            <button
              key={key}
              type="button"
              data-date={key}
              className={classes.join(' ')}
              aria-label={label}
              aria-pressed={isPeriod}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(key);
                }
              }}
            >
              <span className="num">{Number(key.slice(8))}</span>
              {hasLog && <span className="dot" />}
            </button>
          );
        })}
      </div>

      <div className="cal-foot">
        <ul className="legend">
          <li>
            <i className="sw sw-period" /> Period
          </li>
          <li>
            <i className="sw sw-predicted" /> Predicted
          </li>
          <li>
            <i className="sw sw-fertile" /> Fertile
          </li>
          <li>
            <i className="sw sw-ovulation" /> Ovulation
          </li>
        </ul>
        <button type="button" className="link-btn" onClick={onJumpToday}>
          Today
        </button>
      </div>
      <p className="footnote">Tap a day to select it. Drag across days to mark or unmark a range.</p>
    </section>
  );
}
