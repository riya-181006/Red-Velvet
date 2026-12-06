import { todayKey } from './dates.js';

const STORAGE_KEY = 'red-velvet-data';
const KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const FLOWS = ['light', 'medium', 'heavy'];

const clamp = (value, lo, hi, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : fallback;
};

export function normalize(input) {
  const empty = {
    version: 1,
    periodDays: [],
    logs: {},
    settings: { cycleLength: 28, periodLength: 5 }
  };
  if (!input || typeof input !== 'object') return empty;

  const periodDays = Array.isArray(input.periodDays)
    ? [...new Set(input.periodDays.filter((k) => typeof k === 'string' && KEY_PATTERN.test(k)))].sort()
    : [];

  const logs = {};
  if (input.logs && typeof input.logs === 'object') {
    for (const [key, value] of Object.entries(input.logs)) {
      if (!KEY_PATTERN.test(key) || !value || typeof value !== 'object') continue;
      logs[key] = {
        flow: FLOWS.includes(value.flow) ? value.flow : '',
        symptoms: Array.isArray(value.symptoms)
          ? value.symptoms.filter((s) => typeof s === 'string').slice(0, 20)
          : [],
        mood: typeof value.mood === 'string' ? value.mood.slice(0, 20) : '',
        note: typeof value.note === 'string' ? value.note.slice(0, 500) : ''
      };
    }
  }

  const settings = input.settings && typeof input.settings === 'object' ? input.settings : {};
  return {
    version: 1,
    periodDays,
    logs,
    settings: {
      cycleLength: clamp(settings.cycleLength, 21, 45, 28),
      periodLength: clamp(settings.periodLength, 2, 10, 5)
    }
  };
}

export function loadData() {
  try {
    return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch (err) {
    return normalize(null);
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    return false;
  }
  return true;
}

export function downloadBackup(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `red-velvet-backup-${todayKey()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
