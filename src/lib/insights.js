import { addDays, diffDays } from './dates.js';

const BEFORE_WINDOW = 7;
const AFTER_WINDOW = 7;
const MIN_DAYS = 3;
const MIN_CYCLES = 2;
const MIN_SHARE = 0.6;

export const PHASE_TEXT = {
  period: 'during your period',
  before: 'in the week before your period',
  after: 'in the week after your period',
  mid: 'in the middle of your cycle'
};

const PHASE_LEAD = {
  period: 'During your period',
  before: 'In the week before your period',
  after: 'In the week after your period',
  mid: 'In the middle of your cycle'
};

export function phaseFor(key, stats) {
  let idx = -1;
  for (let i = 0; i < stats.periods.length; i++) {
    if (stats.periods[i].start <= key) idx = i;
  }
  if (idx < 0) return null;

  const period = stats.periods[idx];
  const next = stats.periods[idx + 1];
  const nextStart = next ? next.start : addDays(period.start, stats.cycleLength);

  let phase = 'mid';
  if (key <= period.end) phase = 'period';
  else if (diffDays(nextStart, key) <= BEFORE_WINDOW) phase = 'before';
  else if (diffDays(key, period.end) <= AFTER_WINDOW) phase = 'after';

  return { phase, period };
}

function collectItems(logs, stats) {
  const map = new Map();

  const add = (name, ph) => {
    if (!map.has(name)) {
      map.set(name, { name, count: 0, cycles: new Set(), phases: { period: 0, before: 0, after: 0, mid: 0 } });
    }
    const item = map.get(name);
    item.count += 1;
    item.cycles.add(ph.period.start);
    item.phases[ph.phase] += 1;
  };

  for (const [key, log] of Object.entries(logs)) {
    const ph = phaseFor(key, stats);
    if (!ph) continue;
    log.symptoms.forEach((name) => add(name, ph));
    if (log.mood) add(`${log.mood} mood`, ph);
  }

  return [...map.values()];
}

function buildFlow(logs, stats) {
  const counts = { light: 0, medium: 0, heavy: 0 };
  const heavyByDay = {};
  let total = 0;

  for (const [key, log] of Object.entries(logs)) {
    if (!log.flow) continue;
    const ph = phaseFor(key, stats);
    if (!ph || ph.phase !== 'period') continue;
    counts[log.flow] += 1;
    total += 1;
    if (log.flow === 'heavy') {
      const day = diffDays(key, ph.period.start) + 1;
      heavyByDay[day] = (heavyByDay[day] || 0) + 1;
    }
  }

  if (total < 3) return null;

  const common = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  const heavyDay = Object.entries(heavyByDay).sort((a, b) => b[1] - a[1])[0];

  return {
    total,
    counts,
    common,
    heavyDay: heavyDay && heavyDay[1] >= 2 ? Number(heavyDay[0]) : null
  };
}

export function buildInsights(data, stats) {
  const empty = { patterns: [], flow: null, tracked: 0 };
  if (stats.periods.length === 0) return empty;

  const items = collectItems(data.logs, stats);
  const patterns = [];

  for (const item of items) {
    if (item.count < MIN_DAYS || item.cycles.size < MIN_CYCLES) continue;
    const [top, topCount] = Object.entries(item.phases).sort((a, b) => b[1] - a[1])[0];
    const share = topCount / item.count;
    if (share < MIN_SHARE) continue;
    patterns.push({
      name: item.name,
      count: item.count,
      cycles: item.cycles.size,
      phase: top,
      text: PHASE_TEXT[top],
      share
    });
  }

  patterns.sort((a, b) => b.count - a.count);

  return {
    patterns: patterns.slice(0, 6),
    flow: buildFlow(data.logs, stats),
    tracked: items.length
  };
}

export function headsUp(insights, stats, logs, today) {
  const ph = phaseFor(today, stats);
  if (!ph) return '';

  const loggedToday = new Set();
  const todayLog = logs[today];
  if (todayLog) {
    todayLog.symptoms.forEach((s) => loggedToday.add(s));
    if (todayLog.mood) loggedToday.add(`${todayLog.mood} mood`);
  }

  const names = insights.patterns
    .filter((p) => p.phase === ph.phase && !loggedToday.has(p.name))
    .slice(0, 3)
    .map((p) => p.name.toLowerCase());

  if (names.length === 0) return '';
  const list =
    names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return `${PHASE_LEAD[ph.phase]} you often log ${list}.`;
}
