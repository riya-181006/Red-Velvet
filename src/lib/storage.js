import { todayKey, isRealKey } from './dates.js';

export const STORAGE_KEY = 'red-velvet-data';
const CORRUPT_KEY = 'red-velvet-data-unreadable';
const FLOWS = ['light', 'medium', 'heavy'];
export const THEMES = ['velvet', 'cherry', 'raspberry', 'blush'];

const clamp = (value, lo, hi, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : fallback;
};

export function normalize(input) {
  const empty = {
    version: 1,
    periodDays: [],
    logs: {},
    settings: { cycleLength: 28, periodLength: 5, theme: 'velvet' }
  };
  if (!input || typeof input !== 'object') return empty;

  const periodDays = Array.isArray(input.periodDays)
    ? [...new Set(input.periodDays.filter(isRealKey))].sort()
    : [];

  const logs = {};
  if (input.logs && typeof input.logs === 'object') {
    for (const [key, value] of Object.entries(input.logs)) {
      if (!isRealKey(key) || !value || typeof value !== 'object') continue;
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
      periodLength: clamp(settings.periodLength, 2, 10, 5),
      theme: THEMES.includes(settings.theme) ? settings.theme : 'velvet'
    }
  };
}

export function loadData() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    return { data: normalize(null), issue: 'blocked' };
  }
  if (!raw) return { data: normalize(null), issue: '' };
  try {
    return { data: normalize(JSON.parse(raw)), issue: '' };
  } catch (err) {
    try {
      localStorage.setItem(CORRUPT_KEY, raw);
    } catch (e) {
      /* nothing more to do */
    }
    return { data: normalize(null), issue: 'unreadable' };
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    return false;
  }
}

export function parseBackup(text) {
  if (typeof text !== 'string' || text.length > 5_000_000) return { ok: false };
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.periodDays)) return { ok: false };
    const data = normalize(parsed);
    const dropped =
      (parsed.periodDays.length - data.periodDays.length > 0) ||
      (parsed.logs && Object.keys(parsed.logs).length - Object.keys(data.logs).length > 0);
    return { ok: true, data, dropped: Boolean(dropped) };
  } catch (err) {
    return { ok: false };
  }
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
