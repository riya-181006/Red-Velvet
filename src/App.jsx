import { useEffect, useMemo, useState } from 'react';
import Calendar from './components/Calendar.jsx';
import DayPanel from './components/DayPanel.jsx';
import StatusCard from './components/StatusCard.jsx';
import History from './components/History.jsx';
import Settings from './components/Settings.jsx';
import { loadData, saveData, normalize } from './lib/storage.js';
import { buildStats } from './lib/predict.js';
import { todayKey } from './lib/dates.js';

const TABS = [
  {
    id: 'calendar',
    label: 'Calendar',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
    )
  },
  {
    id: 'history',
    label: 'History',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 20V11M12 20V4M19 20v-6" />
      </svg>
    )
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
      </svg>
    )
  }
];

function isEmptyLog(log) {
  return !log.flow && !log.mood && !log.note.trim() && log.symptoms.length === 0;
}

function currentMonth() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

export default function App() {
  const [data, setData] = useState(loadData);
  const [tab, setTab] = useState('calendar');
  const today = todayKey();
  const [selected, setSelected] = useState(today);
  const [view, setView] = useState(currentMonth);

  useEffect(() => {
    saveData(data);
  }, [data]);

  const stats = useMemo(() => buildStats(data), [data]);
  const periodSet = useMemo(() => new Set(data.periodDays), [data.periodDays]);

  const paint = (keys, mode) => {
    if (!keys.length) return;
    setData((prev) => {
      const set = new Set(prev.periodDays);
      keys.forEach((key) => (mode === 'add' ? set.add(key) : set.delete(key)));
      return { ...prev, periodDays: [...set].sort() };
    });
    setSelected(keys[keys.length - 1]);
  };

  const togglePeriod = (key) => paint([key], periodSet.has(key) ? 'remove' : 'add');

  const changeLog = (key, patch) => {
    setData((prev) => {
      const current = prev.logs[key] || { flow: '', symptoms: [], mood: '', note: '' };
      const next = { ...current, ...patch };
      const logs = { ...prev.logs };
      if (isEmptyLog(next)) delete logs[key];
      else logs[key] = next;
      return { ...prev, logs };
    });
  };

  const changeSettings = (patch) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const shiftMonth = (delta) => {
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const jumpToday = () => {
    setView(currentMonth());
    setSelected(todayKey());
  };

  return (
    <div className="app">
      <header className="app-head">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <path d="M16 3 C16 3 6 14 6 20 a10 10 0 0 0 20 0 C26 14 16 3 16 3 Z" fill="var(--period)" />
          <ellipse cx="12.5" cy="20" rx="2" ry="3.4" fill="#ffffff" opacity="0.35" />
        </svg>
        <h1>Red Velvet</h1>
      </header>

      <main>
        {tab === 'calendar' && (
          <>
            <StatusCard stats={stats} periodSet={periodSet} today={today} />
            <Calendar
              view={view}
              today={today}
              periodSet={periodSet}
              stats={stats}
              logs={data.logs}
              selected={selected}
              onShift={shiftMonth}
              onJumpToday={jumpToday}
              onSelect={setSelected}
              onPaint={paint}
            />
            <DayPanel
              dayKey={selected}
              today={today}
              isPeriod={periodSet.has(selected)}
              log={data.logs[selected]}
              onTogglePeriod={togglePeriod}
              onChangeLog={changeLog}
            />
          </>
        )}
        {tab === 'history' && <History stats={stats} logs={data.logs} />}
        {tab === 'settings' && (
          <Settings
            data={data}
            stats={stats}
            onSettings={changeSettings}
            onReplace={(next) => setData(normalize(next))}
            onClear={() => setData(normalize(null))}
          />
        )}
      </main>

      <nav className="tabbar" aria-label="Main">
        <div className="tabbar-inner">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className="tab"
              aria-current={tab === t.id ? 'page' : undefined}
              onClick={() => setTab(t.id)}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
