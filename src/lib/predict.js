import { addDays, diffDays, formatLong, formatShort, todayKey } from './dates.js';

const LUTEAL_DAYS = 14;
const MERGE_GAP_DAYS = 3;

const average = (list) => list.reduce((sum, n) => sum + n, 0) / list.length;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function getPeriods(periodDays) {
  const sorted = [...periodDays].sort();
  const periods = [];
  for (const day of sorted) {
    const last = periods[periods.length - 1];
    if (last && diffDays(day, last.end) <= MERGE_GAP_DAYS) last.end = day;
    else periods.push({ start: day, end: day });
  }
  return periods.map((p) => ({ ...p, length: diffDays(p.end, p.start) + 1 }));
}

export function getCycleLengths(periods) {
  const lengths = [];
  for (let i = 1; i < periods.length; i++) {
    const len = diffDays(periods[i].start, periods[i - 1].start);
    if (len >= 15 && len <= 60) lengths.push(len);
  }
  return lengths;
}

export function buildStats(data, today = todayKey()) {
  const periods = getPeriods(data.periodDays);
  const lengths = getCycleLengths(periods);
  const recent = lengths.slice(-6);
  const cycleLength = recent.length ? Math.round(average(recent)) : data.settings.cycleLength;

  const finished = periods.slice(0, -1).slice(-6);
  const periodLength = finished.length
    ? clamp(Math.round(average(finished.map((p) => p.length))), 2, 10)
    : data.settings.periodLength;

  const last = periods[periods.length - 1];
  const projected = [];
  if (last) {
    for (let k = 1; k <= 6; k++) projected.push(addDays(last.start, cycleLength * k));
  }

  const predictedPeriod = new Set();
  const ovulation = new Set();
  const fertile = new Set();

  const allStarts = [...periods.map((p) => p.start), ...projected];
  allStarts.forEach((start, i) => {
    if (i === 0) return;
    if (diffDays(start, allStarts[i - 1]) < 15) return;
    const ov = addDays(start, -LUTEAL_DAYS);
    ovulation.add(ov);
    for (let n = -5; n <= 1; n++) fertile.add(addDays(ov, n));
  });

  projected.forEach((start) => {
    for (let n = 0; n < periodLength; n++) predictedPeriod.add(addDays(start, n));
  });

  const stale = Boolean(last) && diffDays(today, last.start) > cycleLength + 14;
  if (last) {
    const limit = addDays(last.start, cycleLength);
    for (const key of [...predictedPeriod]) if (key < today) predictedPeriod.delete(key);
    if (stale) {
      predictedPeriod.clear();
      for (const key of [...ovulation]) if (key > limit) ovulation.delete(key);
      for (const key of [...fertile]) if (key > addDays(limit, 1)) fertile.delete(key);
    }
  }

  return {
    stale,
    lastStart: last ? last.start : null,
    periods,
    cycleLengths: lengths,
    cycleLength,
    periodLength,
    nextStart: projected[0] || null,
    predictedPeriod,
    ovulation,
    fertile,
    hasHistory: lengths.length > 0
  };
}

export function describeToday(stats, periodSet, today) {
  if (stats.periods.length === 0) {
    return {
      title: 'Log your first period',
      sub: 'Tap a day on the calendar, or drag across several days.',
      fertile: ''
    };
  }

  let title = '';
  let sub = '';

  const current = periodSet.has(today)
    ? stats.periods.find((p) => today >= p.start && today <= p.end)
    : null;

  if (current) {
    title = `Period day ${diffDays(today, current.start) + 1}`;
    sub = `Started ${formatShort(current.start)}.`;
  } else {
    const d = diffDays(stats.nextStart, today);
    if (d > 1) {
      title = `Next period in ${d} days`;
      sub = `Expected ${formatLong(stats.nextStart)}.`;
    } else if (d === 1) {
      title = 'Next period tomorrow';
      sub = `Expected ${formatLong(stats.nextStart)}.`;
    } else if (d === 0) {
      title = 'Period expected today';
      sub = 'Mark it on the calendar once it starts.';
    } else if (d >= -14) {
      title = `Period is ${-d} day${d === -1 ? '' : 's'} late`;
      sub = `Expected ${formatShort(stats.nextStart)}. Mark it on the calendar when it starts.`;
    } else {
      title = 'Update your latest period';
      sub = 'Nothing logged for a while, so these predictions may be off.';
    }
  }

  let fertile = '';
  if (stats.ovulation.has(today)) {
    fertile = 'Estimated ovulation day today.';
  } else if (stats.fertile.has(today)) {
    fertile = 'In your estimated fertile window.';
  } else {
    const nextOv = [...stats.ovulation].sort().find((key) => key > today);
    if (nextOv) fertile = `Ovulation expected around ${formatShort(nextOv)}.`;
  }

  return { title, sub, fertile };
}
