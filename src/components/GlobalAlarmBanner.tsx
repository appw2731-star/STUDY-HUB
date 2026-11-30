import React, { useEffect, useRef, useState } from 'react';
import { AlarmClock, BellRing, X } from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import {
  checkDueAlarms,
  CLOCK_FORMAT_STORAGE_KEY,
  computeSnoozeTimestamp,
  formatAlarmTime,
  getMinuteKey,
  loadStoredAlarms,
  playAlarmChime,
  saveStoredAlarms,
  type StudyAlarm,
} from '../utils/clockAlarmEngine';

export const GlobalAlarmBanner: React.FC = () => {
  const { profile } = useStudyHub();
  const lang = profile?.language ?? 'bn';
  const [ringingAlarm, setRingingAlarm] = useState<StudyAlarm | null>(null);
  const chimeIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    const checkNow = () => {
      const alarms = loadStoredAlarms();
      if (alarms.length === 0) return;
      const now = new Date();
      const due = checkDueAlarms(alarms, now);
      if (due.length === 0) return;

      const currentMinute = getMinuteKey(now);
      const primary = due[0];
      const updated = alarms.map((a) => {
        if (!due.some((d) => d.id === a.id)) return a;
        return {
          ...a,
          lastTriggeredMinute: currentMinute,
          snoozeUntilMs: undefined,
          enabled: a.repeat === 'once' ? false : a.enabled,
        };
      });
      saveStoredAlarms(updated);
      setRingingAlarm(primary);
      playAlarmChime();
    };

    const timer = window.setInterval(checkNow, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (ringingAlarm) {
      chimeIntervalRef.current = window.setInterval(() => {
        playAlarmChime();
      }, 5000);
    } else if (chimeIntervalRef.current !== null) {
      window.clearInterval(chimeIntervalRef.current);
      chimeIntervalRef.current = null;
    }
    return () => {
      if (chimeIntervalRef.current !== null) {
        window.clearInterval(chimeIntervalRef.current);
        chimeIntervalRef.current = null;
      }
    };
  }, [ringingAlarm]);

  if (!ringingAlarm) return null;

  const use24Hour = (() => {
    try {
      return window.localStorage.getItem(CLOCK_FORMAT_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  })();

  const handleSnooze = () => {
    const alarms = loadStoredAlarms();
    const snoozeUntilMs = computeSnoozeTimestamp(Date.now(), 5);
    const updated = alarms.map((a) =>
      a.id === ringingAlarm.id ? { ...a, enabled: true, snoozeUntilMs } : a
    );
    saveStoredAlarms(updated);
    setRingingAlarm(null);
  };

  const handleStop = () => {
    setRingingAlarm(null);
  };

  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-2xl border border-indigo-400/60 bg-slate-950 text-white shadow-2xl p-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-600/30 text-indigo-300 flex items-center justify-center shrink-0 animate-pulse">
          <BellRing className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wide">
              {lang === 'bn' ? 'অ্যালার্ম বাজছে' : 'Alarm Ringing'}
            </span>
            <button
              type="button"
              onClick={handleStop}
              aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="font-mono-num text-xl font-bold mt-0.5">
            {formatAlarmTime(ringingAlarm.time, lang, use24Hour)}
          </p>
          <p className="text-sm text-slate-300 truncate">{ringingAlarm.label}</p>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleSnooze}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition cursor-pointer"
            >
              <AlarmClock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? '৫ মিনিট স্নুজ' : 'Snooze 5 min'}</span>
            </button>
            <button
              type="button"
              onClick={handleStop}
              className="flex-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition cursor-pointer"
            >
              {lang === 'bn' ? 'বন্ধ করুন' : 'Stop Alarm'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
