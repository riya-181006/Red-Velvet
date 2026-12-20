import { addDays, diffDays } from './dates.js';

// cycle day (1-based) of a date within the cycle it belongs to, or null
export function cycleDayOf(key, stats) {
  let idx = -1;
  for (let i = 0; i < stats.periods.length; i++) if (stats.periods[i].start <= key) idx = i;
  if (idx < 0) return null;
  const start = stats.periods[idx].start;
  const next = stats.periods[idx + 1];
  const day = diffDays(key, start) + 1;
  if (next ? key >= next.start : day > 45) return null;
  return { day, cycle: idx };
}

export function symptomStrip(logs, stats, limit = 5) {
  const rows = {};
  Object.entries(logs).forEach(([key, log]) => {
    const pos = cycleDayOf(key, stats);
    if (!pos || pos.day > 35) return;
    log.symptoms.forEach((name) => {
      const row = (rows[name] = rows[name] || { name, total: 0, days: {} });
      row.total += 1;
      const cell = (row.days[pos.day] = row.days[pos.day] || new Set());
      cell.add(pos.cycle);
    });
  });
  return Object.values(rows)
    .sort((a, b) => b.total - a.total)
    .slice(0, limit)
    .map((row) => {
      const counts = {};
      Object.entries(row.days).forEach(([d, set]) => (counts[d] = set.size));
      return { name: row.name, total: row.total, counts, max: Math.max(...Object.values(counts)) };
    });
}

export function moodTally(logs) {
  const counts = {};
  Object.values(logs).forEach((log) => {
    if (log.mood) counts[log.mood] = (counts[log.mood] || 0) + 1;
  });
  return counts;
}

export { addDays };
