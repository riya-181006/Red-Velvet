import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Home from './components/Home.jsx';
import Calendar from './components/Calendar.jsx';
import Diary from './components/Diary.jsx';
import Trends from './components/Trends.jsx';
import You from './components/You.jsx';
import { Petal } from './components/Cherry.jsx';
import { loadData, saveData, normalize } from './lib/storage.js';
import { buildStats } from './lib/predict.js';
import { buildInsights, phaseFor } from './lib/insights.js';
import { diffDays, todayKey } from './lib/dates.js';

const icon = (d) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const TABS = [
  { id: 'today', label: 'Today', icon: icon(<path d="M12 3.5 C12 3.5 5.5 11 5.5 15 a6.5 6.5 0 0 0 13 0 C18.5 11 12 3.5 12 3.5Z" />) },
  { id: 'calendar', label: 'Calendar', icon: icon(<><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>) },
  { id: 'trends', label: 'Trends', icon: icon(<path d="M4 17 L9 10.5 L13 13.5 L20 6" />) },
  { id: 'you', label: 'You', icon: icon(<><circle cx="12" cy="8" r="4" /><path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5" /></>) }
];
const THEME_COLOR = { velvet: '#1B0E24', cherry: '#1F0A10', raspberry: '#230F1E', blush: '#2B1822' };

const isEmptyLog = (log) => !log.flow && !log.mood && !log.note.trim() && log.symptoms.length === 0;
const currentMonth = () => {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
};

export default function App() {
  const boot = useRef(null);
  if (!boot.current) boot.current = loadData();
  const [data, setData] = useState(boot.current.data);
  const [issue, setIssue] = useState(boot.current.issue);
  const [saveFailed, setSaveFailed] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [tab, setTab] = useState('today');
  const [today, setToday] = useState(todayKey);
  const [selected, setSelected] = useState(today);
  const [view, setView] = useState(currentMonth);
  const [dir, setDir] = useState('none');
  const [diary, setDiary] = useState(null);
  const [burst, setBurst] = useState(null);
  const [rain, setRain] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current && boot.current.issue === 'blocked') {
      first.current = false;
      return;
    }
    first.current = false;
    setSaveFailed(!saveData(data));
  }, [data]);

  useEffect(() => {
    document.documentElement.dataset.theme = data.settings.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLOR[data.settings.theme] || THEME_COLOR.velvet);
  }, [data.settings.theme]);

  useEffect(() => {
    const onUpdate = () => setUpdateReady(true);
    window.addEventListener('rv-update', onUpdate);
    const onVisible = () => document.visibilityState === 'visible' && setToday(todayKey());
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('rv-update', onUpdate);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const stats = useMemo(() => buildStats(data, today), [data, today]);
  const periodSet = useMemo(() => new Set(data.periodDays), [data.periodDays]);
  const insights = useMemo(() => buildInsights(data, stats), [data, stats]);

  const paint = (keys, mode) => {
    if (!keys.length) return;
    setData((prev) => {
      const set = new Set(prev.periodDays);
      keys.forEach((key) => (mode === 'add' ? set.add(key) : set.delete(key)));
      return { ...prev, periodDays: [...set].sort() };
    });
    setSelected(keys[keys.length - 1]);
    if (mode === 'add') {
      setBurst({ id: Date.now(), keys });
      try {
        if (navigator.vibrate) navigator.vibrate(12);
      } catch (err) {
        /* not supported */
      }
    }
  };
  const togglePeriod = (key) => paint([key], periodSet.has(key) ? 'remove' : 'add');

  const changeLog = useCallback((key, patch) => {
    setData((prev) => {
      const current = prev.logs[key] || { flow: '', symptoms: [], mood: '', note: '' };
      const next = { ...current, ...patch };
      const logs = { ...prev.logs };
      if (isEmptyLog(next)) delete logs[key];
      else logs[key] = next;
      return { ...prev, logs };
    });
  }, []);

  const changeSettings = (patch) => setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));

  const shiftMonth = (delta) => {
    setDir(delta > 0 ? 'next' : 'prev');
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };
  const jumpToday = () => {
    setDir('none');
    setView(currentMonth());
    setSelected(todayKey());
  };
  const openDiary = (key) => {
    setSelected(key);
    setDiary(key);
  };
  const closeDiary = useCallback(() => setDiary(null), []);

  const egg = () => {
    setRain(true);
    setTimeout(() => setRain(false), 4500);
  };

  const diaryPhase = diary ? phaseFor(diary, stats) : null;
  const diaryPeriodDay = diary && periodSet.has(diary) && diaryPhase ? diffDays(diary, diaryPhase.period.start) + 1 : null;

  return (
    <div className="app">
      {(issue || saveFailed || updateReady) && (
        <div className="banners">
          {issue === 'unreadable' && (
            <p className="banner" role="alert">
              Saved data could not be read, so you are starting fresh. The old copy is kept in this browser and nothing was deleted.
              <button type="button" onClick={() => setIssue('')}>Dismiss</button>
            </p>
          )}
          {issue === 'blocked' && (
            <p className="banner" role="alert">
              This browser is blocking storage, so nothing you log will be kept. Try a normal window, and export a backup often.
              <button type="button" onClick={() => setIssue('')}>Dismiss</button>
            </p>
          )}
          {saveFailed && issue !== 'blocked' && (
            <p className="banner" role="alert">
              Could not save on this phone. Storage may be full or blocked. Export a backup from the You tab so nothing is lost.
            </p>
          )}
          {updateReady && (
            <p className="banner ok" role="status">
              A new version is ready.
              <button type="button" onClick={() => window.dispatchEvent(new Event('rv-apply-update'))}>Reload</button>
            </p>
          )}
        </div>
      )}

      <header className="app-head">
        <h1 className="serif">Red Velvet</h1>
      </header>

      <main key={tab} className="screen">
        {tab === 'today' && (
          <Home
            stats={stats}
            today={today}
            logs={data.logs}
            insights={insights}
            periodSet={periodSet}
            onMood={(mood) => changeLog(today, { mood })}
            onOpenDay={openDiary}
            onGoCalendar={() => setTab('calendar')}
          />
        )}
        {tab === 'calendar' && (
          <Calendar
            view={view}
            dir={dir}
            today={today}
            periodSet={periodSet}
            stats={stats}
            logs={data.logs}
            selected={selected}
            burst={burst}
            onShift={shiftMonth}
            onJumpToday={jumpToday}
            onSelect={setSelected}
            onPaint={paint}
            onOpen={openDiary}
          />
        )}
        {tab === 'trends' && <Trends stats={stats} logs={data.logs} insights={insights} onGoCalendar={() => setTab('calendar')} />}
        {tab === 'you' && (
          <You
            data={data}
            stats={stats}
            onSettings={changeSettings}
            onReplace={(next) => setData(normalize(next))}
            onClear={() => setData((prev) => ({ ...normalize(null), settings: { ...normalize(null).settings, theme: prev.settings.theme } }))}
            onEgg={egg}
          />
        )}
      </main>

      {diary && (
        <Diary
          dayKey={diary}
          today={today}
          isPeriod={periodSet.has(diary)}
          periodDay={diaryPeriodDay}
          log={data.logs[diary]}
          onTogglePeriod={togglePeriod}
          onChangeLog={changeLog}
          onClose={closeDiary}
        />
      )}

      {rain && (
        <div className="rain" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.35}s` }}>
              <Petal size={16 + (i % 3) * 6} fill={i % 2 ? 'var(--soft)' : 'var(--accent)'} />
            </span>
          ))}
          <p className="rain-note">A cherry on top.</p>
        </div>
      )}

      <nav className="tabbar" aria-label="Main">
        <div className="tabbar-inner">
          {TABS.map((t) => (
            <button key={t.id} type="button" className="tab" aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
