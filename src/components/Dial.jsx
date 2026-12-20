import { useState } from 'react';
import { addDays, diffDays, formatFull } from '../lib/dates.js';

const C = 160;
const R = 128;
const GAP = 1.8;

const polar = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

function arc(r, from, to) {
  const [x1, y1] = polar(r, from);
  const [x2, y2] = polar(r, to);
  const large = to - from > 180 ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export function cycleInfo(stats, today) {
  if (!stats.lastStart) return null;
  const n = stats.cycleLength;
  const day = diffDays(today, stats.lastStart) + 1;
  const last = stats.periods[stats.periods.length - 1];
  const ovDay = n - 13;
  return {
    n,
    day,
    start: stats.lastStart,
    loggedPeriod: last.length,
    periodLen: Math.max(stats.periodLength, last.length),
    ovDay,
    fertileFrom: ovDay - 5,
    fertileTo: ovDay + 1
  };
}

function describe(info, key) {
  const d = key;
  const tags = [];
  if (d <= info.loggedPeriod) tags.push('period, logged');
  else if (d <= info.periodLen && info.day <= info.periodLen + 1) tags.push('period, estimated');
  if (d === info.ovDay) tags.push('estimated ovulation');
  else if (d >= info.fertileFrom && d <= info.fertileTo) tags.push('estimated fertile window');
  return tags;
}

export default function Dial({ stats, today, children }) {
  const info = cycleInfo(stats, today);
  const [picked, setPicked] = useState(null);
  const n = info ? info.n : stats.cycleLength;
  const step = 360 / n;
  const shown = info && !stats.stale ? Math.min(info.day, n) : 0;

  const onTap = (e) => {
    if (!info) return;
    const box = e.currentTarget.getBoundingClientRect();
    const scale = 320 / box.width;
    const dx = (e.clientX - box.left) * scale - C;
    const dy = (e.clientY - box.top) * scale - C;
    const dist = Math.hypot(dx, dy);
    if (dist < 86 || dist > 150) return setPicked(null);
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    setPicked(Math.floor(deg / step) + 1);
  };

  const segs = [];
  for (let i = 0; i < n; i++) {
    const d = i + 1;
    let cls = 'seg';
    if (info && !stats.stale) {
      if (d <= info.loggedPeriod) cls += ' seg-period';
      else if (d <= info.periodLen && info.day <= info.periodLen + 1) cls += ' seg-period-est';
      else if (d <= shown) cls += ' seg-elapsed';
    } else if (info && d <= info.loggedPeriod) cls += ' seg-period';
    const a0 = -90 + i * step + GAP / 2;
    const a1 = -90 + (i + 1) * step - GAP / 2;
    segs.push(<path key={i} d={arc(R, a0, a1)} className={cls} style={{ animationDelay: `${i * 16}ms` }} />);
  }

  const showFertile = info && info.ovDay > 6 && info.fertileTo <= n;
  const mid = (day) => -90 + (day - 0.5) * step;
  const [fx, fy] = showFertile ? polar(R, mid(info.ovDay)) : [0, 0];
  const [tx, ty] = shown ? polar(R, mid(shown)) : [0, 0];

  const caption = (() => {
    if (!info || !picked) return '';
    const date = formatFull(addDays(info.start, picked - 1));
    const tags = describe(info, picked);
    return `Day ${picked}, ${date}${tags.length ? `: ${tags.join(', ')}` : ''}`;
  })();

  const summary = info
    ? `Cycle dial. Today is cycle day ${info.day}. Estimated fertile window days ${info.fertileFrom} to ${info.fertileTo}, estimated ovulation day ${info.ovDay}.`
    : 'Cycle dial. No period logged yet.';

  return (
    <div className="dial-wrap">
      <div className="dial">
        <svg viewBox="0 0 320 320" role="img" aria-label={summary} onClick={onTap}>
          {segs}
          {showFertile && (
            <path
              d={arc(R - 20, -90 + (info.fertileFrom - 1) * step, -90 + info.fertileTo * step)}
              className="fertile-arc"
            />
          )}
          {showFertile && (
            <g transform={`translate(${fx} ${fy}) scale(1.25)`}>
              <g fill="#F7CBD6">
                {[0, 72, 144, 216, 288].map((r) => (
                  <ellipse key={r} cx="0" cy="-4.4" rx="2.7" ry="4.2" transform={`rotate(${r})`} />
                ))}
              </g>
              <circle r="2.2" fill="#C8203F" />
            </g>
          )}
          {shown > 0 && (
            <g className="today-marker" style={{ transformOrigin: `${tx}px ${ty}px` }}>
              <circle cx={tx} cy={ty} r="16" fill="none" stroke="var(--paper)" strokeWidth="1.5" opacity=".55" />
              <circle cx={tx} cy={ty} r="10" fill="var(--paper)" />
              <circle cx={tx} cy={ty} r="3.4" fill="var(--period)" />
            </g>
          )}
        </svg>
        <div className="dial-center">{children}</div>
      </div>
      <p className="dial-caption" aria-live="polite">
        {caption || (info ? 'Tap the ring to look at any day.' : '')}
      </p>
    </div>
  );
}
