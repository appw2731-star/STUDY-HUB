import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Flame, Loader2, AlertCircle } from 'lucide-react';
import {
  collection,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStudyHub } from '../context/StudyHubContext';
import { calculateStudyStreak } from '../utils/studyEngine';
import type { ActivityLogEntry } from '../types/study';

function tsToIso(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

export interface StreakCounterProps {
  /** Optional className to customize outer spacing */
  className?: string;
}

/**
 * StreakCounter fetches the authenticated user's daily login & study activity logs
 * directly from Firestore (`users/{uid}/activityLogs`), computes the consecutive
 * daily study streak, and renders an animated fire icon whenever an active streak exists.
 */
export const StreakCounter: React.FC<StreakCounterProps> = ({ className = '' }) => {
  const {
    authReady,
    firebaseUser,
    profile,
    activityLogs: contextActivityLogs,
    logStudyActivity,
    awardXP,
  } = useStudyHub();

  const [firestoreLogs, setFirestoreLogs] = useState<ActivityLogEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [loggingCheckIn, setLoggingCheckIn] = useState(false);

  const lang = profile?.language ?? 'en';
  const reducedMotion = Boolean(profile?.reducedMotion);

  // Live Firestore query for the signed-in user's login & study activity logs
  useEffect(() => {
    if (!authReady || !firebaseUser) {
      setFirestoreLogs(null);
      setLoading(false);
      setFetchError(null);
      return;
    }

    const uid = firebaseUser.uid;
    setLoading(true);
    setFetchError(null);

    const activityQuery = query(
      collection(db, 'users', uid, 'activityLogs'),
      where('ownerId', '==', uid)
    );

    const unsubscribe = onSnapshot(
      activityQuery,
      (snapshot) => {
        const entries: ActivityLogEntry[] = snapshot.docs.map((docSnap) => {
          const raw = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: typeof raw.ownerId === 'string' ? raw.ownerId : uid,
            dateKey: typeof raw.dateKey === 'string' ? raw.dateKey : docSnap.id,
            minutesStudied: typeof raw.minutesStudied === 'number' ? raw.minutesStudied : 0,
            actionsCount: typeof raw.actionsCount === 'number' ? raw.actionsCount : 1,
            sources: Array.isArray(raw.sources) ? raw.sources : ['login'],
            createdAt: tsToIso(raw.createdAt),
            updatedAt: tsToIso(raw.updatedAt),
          };
        });
        entries.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
        setFirestoreLogs(entries);
        setLoading(false);
        setFetchError(null);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/activityLogs`);
        setFetchError('Unable to sync cloud streak right now. Showing local activity.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [authReady, firebaseUser]);

  // Prefer live Firestore snapshot when signed in; fall back to offline/context logs seamlessly
  const effectiveLogs = useMemo(() => {
    if (firebaseUser && firestoreLogs !== null) {
      return firestoreLogs;
    }
    return contextActivityLogs;
  }, [firebaseUser, firestoreLogs, contextActivityLogs]);

  const streakSummary = useMemo(() => calculateStudyStreak(effectiveLogs), [effectiveLogs]);
  const hasCurrentStreak = streakSummary.currentStreak > 0;
  const shouldAnimateFlame = hasCurrentStreak && !reducedMotion;

  const handleLogTodayCheckIn = async () => {
    if (loggingCheckIn) return;
    setLoggingCheckIn(true);
    try {
      await Promise.all([logStudyActivity('checkin', 10), awardXP(15, 10)]);
    } finally {
      setLoggingCheckIn(false);
    }
  };

  return (
    <section
      aria-label={lang === 'bn' ? 'দৈনিক স্টাডি স্ট্রিক কাউন্টার' : 'Daily Study Streak Counter'}
      data-testid="streak-counter"
      className={`card-3d rounded-3xl border border-amber-200/80 dark:border-amber-900/50 bg-gradient-to-br from-amber-50/75 via-white to-orange-50/50 dark:from-amber-950/30 dark:via-slate-900 dark:to-orange-950/20 p-5 sm:p-6 ${className}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Fire Icon Medallion + Consecutive Streak Count */}
        <div className="flex items-center gap-4 min-w-0">
          <div
            data-testid="streak-flame-icon"
            data-has-streak={hasCurrentStreak ? 'true' : 'false'}
            data-animated={shouldAnimateFlame ? 'true' : 'false'}
            className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center"
          >
            {/* Warm breathing glow halo when user has an active streak */}
            {hasCurrentStreak && (
              <span
                aria-hidden="true"
                className={`absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-400/55 via-orange-500/45 to-rose-500/45 blur-md ${
                  shouldAnimateFlame ? 'animate-flame-glow' : ''
                }`}
              />
            )}

            {/* Rising ember sparks when user has an active streak */}
            {shouldAnimateFlame && (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 left-3 w-1.5 h-1.5 rounded-full bg-amber-400 animate-ember-rise"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-0.5 right-3 w-1 h-1 rounded-full bg-orange-500 animate-ember-rise-delayed"
                />
              </>
            )}

            <div
              className={`relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-md transition-all ${
                hasCurrentStreak
                  ? streakSummary.studiedToday
                    ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white shadow-orange-500/25'
                    : 'bg-gradient-to-br from-amber-400/90 via-orange-500/90 to-amber-600 text-white shadow-amber-500/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
              ) : (
                <Flame
                  className={`w-7 h-7 sm:w-8 sm:h-8 ${
                    shouldAnimateFlame ? 'animate-flame-flicker' : ''
                  } ${hasCurrentStreak ? 'fill-amber-200/35' : ''}`}
                  aria-hidden="true"
                />
              )}
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              {lang === 'bn' ? 'দৈনিক স্টাডি স্ট্রিক' : 'Daily Study Streak'}
            </p>
            <div className="mt-0.5 flex items-baseline gap-2.5 flex-wrap">
              <span
                data-testid="streak-days-count"
                className="font-display font-mono-num text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-none"
              >
                {loading ? '—' : streakSummary.currentStreak}
              </span>
              <span className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                {lang === 'bn'
                  ? 'টানা দিন'
                  : streakSummary.currentStreak === 1
                    ? 'Consecutive Day'
                    : 'Consecutive Days'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 font-mono-num">
              {lang === 'bn'
                ? `সর্বোচ্চ: ${streakSummary.longestStreak} দিন · মোট সক্রিয়: ${streakSummary.totalActiveDays} দিন`
                : `Best: ${streakSummary.longestStreak}d · ${streakSummary.totalActiveDays} active days`}
            </p>
            {fetchError && (
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-300">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{fetchError}</span>
              </p>
            )}
          </div>
        </div>

        {/* 7-Day Visual Activity Strip */}
        <div className="flex items-center justify-between sm:justify-start gap-2 sm:gap-3 overflow-x-auto pb-1 sm:pb-0">
          {streakSummary.last7Days.map((day) => (
            <div
              key={day.dateKey}
              title={`${day.dateKey}: ${
                day.active
                  ? `${day.minutesStudied} min (${day.actionsCount} ${day.actionsCount === 1 ? 'activity' : 'activities'})`
                  : 'No activity logged'
              }`}
              className="flex flex-col items-center gap-1.5 min-w-[40px]"
            >
              <span
                className={`text-[11px] font-semibold ${
                  day.isToday
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {day.dayLabel}
              </span>
              <div
                data-testid={day.isToday ? 'streak-day-today' : `streak-day-${day.dateKey}`}
                data-active={day.active ? 'true' : 'false'}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition ${
                  day.active
                    ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm'
                    : day.isToday
                      ? 'border-2 border-dashed border-amber-400 dark:border-amber-500 bg-white/80 dark:bg-slate-800/80 text-amber-600 dark:text-amber-400'
                      : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-400 dark:text-slate-600 border border-slate-200/70 dark:border-slate-700/60'
                }`}
              >
                {day.active ? (
                  <Flame
                    className={`w-4 h-4 ${
                      day.isToday && shouldAnimateFlame ? 'animate-flame-flicker' : ''
                    }`}
                    aria-hidden="true"
                  />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-current opacity-60" />
                )}
              </div>
              <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                {day.active
                  ? day.minutesStudied > 0
                    ? `${day.minutesStudied}m`
                    : lang === 'bn'
                      ? 'লগইন'
                      : 'Active'
                  : day.isToday
                    ? lang === 'bn'
                      ? 'আজ'
                      : 'Today'
                    : '—'}
              </span>
            </div>
          ))}
        </div>

        {/* Live Check-In / Status Action */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-2 shrink-0">
          {streakSummary.studiedToday ? (
            <>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'bn'
                    ? streakSummary.todayMinutesLogged > 0
                      ? `আজ লগ হয়েছে · ${streakSummary.todayMinutesLogged} মি.`
                      : 'আজ সক্রিয় আছে'
                    : streakSummary.todayMinutesLogged > 0
                      ? `Logged today · ${streakSummary.todayMinutesLogged} min`
                      : 'Active today'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleLogTodayCheckIn()}
                disabled={loggingCheckIn}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'bn' ? '+১০ মি. স্টাডি যোগ করুন' : '+10m Quick Study Log'}
              </button>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-600 dark:text-slate-300 lg:text-right">
                {hasCurrentStreak
                  ? lang === 'bn'
                    ? 'স্ট্রিক ধরে রাখতে আজকের পড়া লগ করুন'
                    : 'Log today’s session to keep your streak'
                  : lang === 'bn'
                    ? 'আপনার প্রথম স্ট্রিক শুরু করতে আজকের পড়া লগ করুন'
                    : 'Log today’s study to start your streak'}
              </p>
              <button
                type="button"
                onClick={() => void handleLogTodayCheckIn()}
                disabled={loggingCheckIn}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:brightness-110 transition whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <Flame className="w-4 h-4" aria-hidden="true" />
                {loggingCheckIn
                  ? 'Logging...'
                  : lang === 'bn'
                    ? 'আজকের স্টাডি লগ করুন'
                    : "Log Today's Study"}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
