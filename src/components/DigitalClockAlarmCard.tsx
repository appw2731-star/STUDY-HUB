import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Clock, Plus, Trash2, Volume2 } from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import {
  CLOCK_FORMAT_STORAGE_KEY,
  formatAlarmTime,
  formatDigitalClock,
  loadStoredAlarms,
  playAlarmChime,
  saveStoredAlarms,
  toBengaliDigits,
  type StudyAlarm,
} from '../utils/clockAlarmEngine';

export const DigitalClockAlarmCard: React.FC = () => {
  const { profile } = useStudyHub();
  const lang = profile?.language ?? 'bn';

  const [now, setNow] = useState<Date>(() => new Date());
  const [use24Hour, setUse24Hour] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(CLOCK_FORMAT_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [alarms, setAlarms] = useState<StudyAlarm[]>(() => loadStoredAlarms());
  const [showAddForm, setShowAddForm] = useState(false);
  const [alarmTime, setAlarmTime] = useState('06:30');
  const [alarmLabel, setAlarmLabel] = useState('');
  const [alarmRepeat, setAlarmRepeat] = useState<'daily' | 'once'>('daily');
  const [soundTested, setSoundTested] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const syncAlarms = () => setAlarms(loadStoredAlarms());
    window.addEventListener('studyhub-alarms-updated', syncAlarms);
    window.addEventListener('storage', syncAlarms);
    return () => {
      window.removeEventListener('studyhub-alarms-updated', syncAlarms);
      window.removeEventListener('storage', syncAlarms);
    };
  }, []);

  const toggleFormat = () => {
    const next = !use24Hour;
    setUse24Hour(next);
    try {
      window.localStorage.setItem(CLOCK_FORMAT_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore
    }
  };

  const handleAddAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alarmTime) return;
    const defaultLabel = lang === 'bn' ? 'পড়াশোনার অ্যালার্ম' : 'Study Alarm';
    const nextAlarm: StudyAlarm = {
      id: `alarm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      time: alarmTime,
      label: alarmLabel.trim() || defaultLabel,
      enabled: true,
      repeat: alarmRepeat,
    };
    const updated = [...alarms, nextAlarm].sort((a, b) => a.time.localeCompare(b.time));
    setAlarms(updated);
    saveStoredAlarms(updated);
    setAlarmLabel('');
    setShowAddForm(false);
  };

  const handleToggleAlarm = (id: string) => {
    const updated = alarms.map((a) =>
      a.id === id ? { ...a, enabled: !a.enabled, snoozeUntilMs: undefined } : a
    );
    setAlarms(updated);
    saveStoredAlarms(updated);
  };

  const handleDeleteAlarm = (id: string) => {
    const updated = alarms.filter((a) => a.id !== id);
    setAlarms(updated);
    saveStoredAlarms(updated);
  };

  const handleTestSound = () => {
    playAlarmChime();
    setSoundTested(true);
    window.setTimeout(() => setSoundTested(false), 1800);
  };

  const clock = formatDigitalClock(now, lang, use24Hour);
  const activeCount = alarms.filter((a) => a.enabled).length;

  return (
    <section
      aria-label={lang === 'bn' ? 'ডিজিটাল ঘড়ি ও অ্যালার্ম' : 'Digital Clock and Study Alarms'}
      className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex flex-col justify-between gap-4"
    >
      {/* Header + Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
              {lang === 'bn' ? 'ডিজিটাল ঘড়ি ও অ্যালার্ম' : 'Digital Clock & Alarms'}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {clock.weekdayText}, {clock.dateText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleFormat}
            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            {use24Hour
              ? lang === 'bn'
                ? '২৪ ঘন্টা'
                : '24H'
              : lang === 'bn'
              ? '১২ ঘন্টা'
              : '12H'}
          </button>
          <button
            type="button"
            onClick={handleTestSound}
            title={lang === 'bn' ? 'অ্যালার্মের শব্দ পরীক্ষা করুন' : 'Test alarm sound'}
            aria-label={lang === 'bn' ? 'অ্যালার্মের শব্দ পরীক্ষা করুন' : 'Test alarm sound'}
            className={`p-1.5 rounded-lg border transition cursor-pointer ${
              soundTested
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Live Digital Clock Face */}
      <div className="rounded-xl bg-slate-950 dark:bg-slate-950/90 border border-slate-800 px-4 py-4 flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span
            data-testid="digital-clock-time"
            className="font-mono-num text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            {clock.timeText}
          </span>
          <span className="font-mono-num text-base font-semibold text-indigo-400">
            :{clock.secondsText}
          </span>
          {clock.periodText && (
            <span className="ml-1.5 text-xs font-semibold text-sky-300">
              {clock.periodText}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          data-testid="toggle-add-alarm-btn"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lang === 'bn' ? 'অ্যালার্ম' : 'Alarm'}</span>
        </button>
      </div>

      {/* Add Alarm Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddAlarm}
          className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/70 bg-indigo-50/50 dark:bg-indigo-950/30 p-3 space-y-2.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'সময় নির্ধারণ' : 'Time'}
              </label>
              <input
                type="time"
                required
                value={alarmTime}
                onChange={(e) => setAlarmTime(e.target.value)}
                data-testid="alarm-time-input"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-num text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'পুনরাবৃত্তি' : 'Repeat'}
              </label>
              <select
                value={alarmRepeat}
                onChange={(e) => setAlarmRepeat(e.target.value as 'daily' | 'once')}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="daily">{lang === 'bn' ? 'প্রতিদিন' : 'Every Day'}</option>
                <option value="once">{lang === 'bn' ? 'শুধু একবার' : 'Once'}</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {lang === 'bn' ? 'অ্যালার্মের নাম' : 'Alarm Label'}
            </label>
            <input
              type="text"
              maxLength={60}
              value={alarmLabel}
              onChange={(e) => setAlarmLabel(e.target.value)}
              data-testid="alarm-label-input"
              placeholder={lang === 'bn' ? 'যেমন: ফজরের পর পড়া, কোচিং, রিভিশন' : 'e.g. Morning Study, Revision'}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              data-testid="save-alarm-btn"
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
            >
              {lang === 'bn' ? 'অ্যালার্ম সংরক্ষণ' : 'Save Alarm'}
            </button>
          </div>
        </form>
      )}

      {/* Alarm List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold">
            {lang === 'bn'
              ? `সক্রিয় অ্যালার্ম (${toBengaliDigits(activeCount)})`
              : `Active Alarms (${activeCount})`}
          </span>
          {soundTested && (
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              {lang === 'bn' ? 'শব্দ বাজানো হয়েছে' : 'Chime played'}
            </span>
          )}
        </div>

        {alarms.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-2 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700">
            {lang === 'bn'
              ? 'কোনো অ্যালার্ম সেট করা নেই। পড়ার রুটিনের জন্য অ্যালার্ম যোগ করুন।'
              : 'No alarms set yet. Add an alarm for your daily study routine.'}
          </p>
        ) : (
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
            {alarms.map((alarm) => (
              <div
                key={alarm.id}
                data-testid="study-alarm-item"
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition ${
                  alarm.enabled
                    ? 'border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60'
                    : 'border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 opacity-65'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                      {formatAlarmTime(alarm.time, lang, use24Hour)}
                    </span>
                    <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                      {alarm.repeat === 'daily'
                        ? lang === 'bn'
                          ? 'প্রতিদিন'
                          : 'Daily'
                        : lang === 'bn'
                        ? 'একবার'
                        : 'Once'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {alarm.label}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleAlarm(alarm.id)}
                    aria-label={
                      alarm.enabled
                        ? lang === 'bn'
                          ? 'অ্যালার্ম বন্ধ করুন'
                          : 'Disable alarm'
                        : lang === 'bn'
                        ? 'অ্যালার্ম চালু করুন'
                        : 'Enable alarm'
                    }
                    className={`p-1.5 rounded-lg transition cursor-pointer ${
                      alarm.enabled
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {alarm.enabled ? (
                      <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAlarm(alarm.id)}
                    aria-label={lang === 'bn' ? 'অ্যালার্ম মুছুন' : 'Delete alarm'}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
