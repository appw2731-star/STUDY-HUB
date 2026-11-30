import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useStudyHub } from './StudyHubContext';

export type FocusTimerMode = 'focus' | 'short-break' | 'long-break' | 'stopwatch';

export interface TimerPreferences {
  focusMins: number;
  shortBreakMins: number;
  longBreakMins: number;
}

const TIMER_PREFS_STORAGE_KEY = 'studyhub_timer_prefs_v1';

const DEFAULT_PREFS: TimerPreferences = {
  focusMins: 25,
  shortBreakMins: 5,
  longBreakMins: 15,
};

function readStoredPrefs(): TimerPreferences {
  try {
    const raw = window.localStorage.getItem(TIMER_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<TimerPreferences>;
    return {
      focusMins: Math.min(90, Math.max(5, Number(parsed.focusMins) || 25)),
      shortBreakMins: Math.min(30, Math.max(1, Number(parsed.shortBreakMins) || 5)),
      longBreakMins: Math.min(60, Math.max(5, Number(parsed.longBreakMins) || 15)),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function getDurationSecondsForMode(mode: FocusTimerMode, prefs: TimerPreferences): number {
  if (mode === 'focus') return prefs.focusMins * 60;
  if (mode === 'short-break') return prefs.shortBreakMins * 60;
  if (mode === 'long-break') return prefs.longBreakMins * 60;
  return 0;
}

interface FocusTimerContextValue {
  mode: FocusTimerMode;
  prefs: TimerPreferences;
  seconds: number;
  running: boolean;
  subject: string;
  formattedTime: string;
  progressPct: number;
  lastLoggedMsg: string | null;
  setSubject: (subject: string) => void;
  setRunning: (running: boolean) => void;
  toggleRunning: () => void;
  switchMode: (mode: FocusTimerMode) => void;
  resetTimer: () => void;
  updatePrefs: (patch: Partial<TimerPreferences>) => void;
  logCurrentSession: () => Promise<void>;
}

const FocusTimerContext = createContext<FocusTimerContextValue | null>(null);

export const FocusTimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, recordFocusSession } = useStudyHub();
  const [prefs, setPrefs] = useState<TimerPreferences>(() => readStoredPrefs());
  const [mode, setMode] = useState<FocusTimerMode>('focus');
  const [seconds, setSeconds] = useState<number>(() => readStoredPrefs().focusMins * 60);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState<string>(() => profile?.subjects?.[0] ?? 'Mathematics');
  const [lastLoggedMsg, setLastLoggedMsg] = useState<string | null>(null);

  // Sync default subject when profile hydrates
  useEffect(() => {
    if (profile?.subjects?.[0]) {
      setSubject((prev) => prev || profile.subjects[0]);
    }
  }, [profile?.subjects]);

  // Live countdown / stopwatch interval
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (mode === 'stopwatch') return prev + 1;
        if (prev <= 1) {
          setRunning(false);
          if (mode === 'focus') {
            void recordFocusSession({
              mode: 'pomodoro',
              durationMin: prefs.focusMins,
              subject,
            });
            setLastLoggedMsg(`Completed ${prefs.focusMins} min focus block (+XP)!`);
          } else {
            setLastLoggedMsg(
              mode === 'short-break'
                ? 'Short break complete — ready for another focus sprint!'
                : 'Long break complete — refreshed and ready!'
            );
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, prefs.focusMins, recordFocusSession, subject]);

  const switchMode = useCallback(
    (nextMode: FocusTimerMode) => {
      setRunning(false);
      setMode(nextMode);
      setLastLoggedMsg(null);
      setSeconds(getDurationSecondsForMode(nextMode, prefs));
    },
    [prefs]
  );

  const resetTimer = useCallback(() => {
    setRunning(false);
    setSeconds(getDurationSecondsForMode(mode, prefs));
  }, [mode, prefs]);

  const updatePrefs = useCallback(
    (patch: Partial<TimerPreferences>) => {
      setPrefs((prev) => {
        const next: TimerPreferences = {
          focusMins: Math.min(90, Math.max(5, patch.focusMins ?? prev.focusMins)),
          shortBreakMins: Math.min(30, Math.max(1, patch.shortBreakMins ?? prev.shortBreakMins)),
          longBreakMins: Math.min(60, Math.max(5, patch.longBreakMins ?? prev.longBreakMins)),
        };
        try {
          window.localStorage.setItem(TIMER_PREFS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage restrictions
        }
        if (!running && mode !== 'stopwatch') {
          setSeconds(getDurationSecondsForMode(mode, next));
        }
        return next;
      });
    },
    [mode, running]
  );

  const toggleRunning = useCallback(() => {
    setRunning((r) => !r);
  }, []);

  const logCurrentSession = useCallback(async () => {
    const mins =
      mode === 'stopwatch'
        ? Math.max(1, Math.round(seconds / 60))
        : Math.max(
            1,
            Math.round((getDurationSecondsForMode(mode, prefs) - seconds) / 60) || prefs.focusMins
          );
    await recordFocusSession({
      mode: mode === 'stopwatch' ? 'stopwatch' : 'pomodoro',
      durationMin: mins,
      subject,
    });
    setLastLoggedMsg(`Logged ${mins} min study session for ${subject}!`);
  }, [mode, prefs, recordFocusSession, seconds, subject]);

  const formattedTime = useMemo(() => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [seconds]);

  const progressPct = useMemo(() => {
    if (mode === 'stopwatch') {
      return Math.min(100, ((seconds % 3600) / 3600) * 100);
    }
    const total = Math.max(1, getDurationSecondsForMode(mode, prefs));
    return Math.min(100, Math.max(0, ((total - seconds) / total) * 100));
  }, [mode, prefs, seconds]);

  const value = useMemo<FocusTimerContextValue>(
    () => ({
      mode,
      prefs,
      seconds,
      running,
      subject,
      formattedTime,
      progressPct,
      lastLoggedMsg,
      setSubject,
      setRunning,
      toggleRunning,
      switchMode,
      resetTimer,
      updatePrefs,
      logCurrentSession,
    }),
    [
      mode,
      prefs,
      seconds,
      running,
      subject,
      formattedTime,
      progressPct,
      lastLoggedMsg,
      toggleRunning,
      switchMode,
      resetTimer,
      updatePrefs,
      logCurrentSession,
    ]
  );

  return <FocusTimerContext.Provider value={value}>{children}</FocusTimerContext.Provider>;
};

export function useFocusTimer(): FocusTimerContextValue {
  const ctx = useContext(FocusTimerContext);
  if (!ctx) {
    throw new Error('useFocusTimer must be used within FocusTimerProvider');
  }
  return ctx;
}
