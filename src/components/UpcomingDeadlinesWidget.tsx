import React, { useEffect, useMemo, useState } from 'react';
import {
  AlarmClock,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Circle,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  collection,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStudyHub } from '../context/StudyHubContext';
import {
  formatDeadlineCountdown,
  localizeEducationTerm,
  selectUpcomingDeadlineTasks,
  type DeadlineReason,
} from '../utils/studyEngine';
import { localizeDigits } from '../utils/clockAlarmEngine';
import type { StudyTask } from '../types/study';

function tsToIso(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

export interface UpcomingDeadlinesWidgetProps {
  className?: string;
  subjectFilter?: string[] | null;
  curriculumLabel?: string;
}

/**
 * UpcomingDeadlinesWidget fetches the student's Study Planner tasks directly from Firestore
 * (`users/{uid}/planner`), filters for incomplete tasks marked as urgent or due today,
 * and displays each with a live ticking countdown timer and one-click completion toggle.
 */
export const UpcomingDeadlinesWidget: React.FC<UpcomingDeadlinesWidgetProps> = ({
  className = '',
  subjectFilter = null,
  curriculumLabel,
}) => {
  const {
    authReady,
    firebaseUser,
    profile,
    tasks: contextTasks,
    saveTask,
    setActiveSection,
  } = useStudyHub();

  const [firestoreTasks, setFirestoreTasks] = useState<StudyTask[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [completingId, setCompletingId] = useState<string | null>(null);

  const lang = profile?.language ?? 'en';

  // Live 1-second tick for countdown timers
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Direct Firestore subscription to Study Planner tasks when authenticated
  useEffect(() => {
    if (!authReady || !firebaseUser) {
      setFirestoreTasks(null);
      setLoading(false);
      setFetchError(null);
      return;
    }

    const uid = firebaseUser.uid;
    setLoading(true);
    setFetchError(null);

    const plannerQuery = query(
      collection(db, 'users', uid, 'planner'),
      where('ownerId', '==', uid)
    );

    const unsubscribe = onSnapshot(
      plannerQuery,
      (snapshot) => {
        const items: StudyTask[] = snapshot.docs.map((docSnap) => {
          const raw = docSnap.data();
          return {
            ...(raw as StudyTask),
            id: docSnap.id,
            createdAt: tsToIso(raw.createdAt),
            updatedAt: tsToIso(raw.updatedAt),
          };
        });
        setFirestoreTasks(items);
        setLoading(false);
        setFetchError(null);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/planner`);
        setFetchError('Unable to sync cloud planner right now. Showing local tasks.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [authReady, firebaseUser]);

  const effectiveTasks = useMemo(() => {
    const base =
      firebaseUser && firestoreTasks !== null ? firestoreTasks : contextTasks;
    if (!subjectFilter || subjectFilter.length === 0) return base;
    const lowered = subjectFilter.map((s) => s.toLowerCase());
    return base.filter((task) => {
      const subj = task.subject.toLowerCase();
      const title = task.title.toLowerCase();
      return lowered.some((s) => subj === s || subj.includes(s) || s.includes(subj) || title.includes(s));
    });
  }, [firebaseUser, firestoreTasks, contextTasks, subjectFilter]);

  const deadlineItems = useMemo(
    () => selectUpcomingDeadlineTasks(effectiveTasks, new Date(nowMs)),
    [effectiveTasks, nowMs]
  );

  const handleMarkDone = async (task: StudyTask) => {
    if (completingId) return;
    setCompletingId(task.id);
    try {
      await saveTask({
        id: task.id,
        title: task.title,
        subject: task.subject,
        dayOfWeek: task.dayOfWeek,
        startTime: task.startTime,
        dueDate: task.dueDate,
        priority: task.priority,
        completed: true,
        reminderEnabled: task.reminderEnabled,
      });
    } finally {
      setCompletingId(null);
    }
  };

  const getReasonMeta = (reason: DeadlineReason) => {
    switch (reason) {
      case 'overdue':
        return {
          label: lang === 'bn' ? 'সময় অতিক্রান্ত' : 'Overdue',
          textClass: 'text-rose-700 dark:text-rose-300',
          timerBoxClass:
            'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300',
        };
      case 'urgent-today':
        return {
          label: lang === 'bn' ? 'জরুরি · আজ' : 'Urgent · Today',
          textClass: 'text-rose-600 dark:text-rose-400',
          timerBoxClass:
            'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200/90 dark:border-rose-800/70 text-rose-700 dark:text-rose-300',
        };
      case 'urgent':
        return {
          label: lang === 'bn' ? 'জরুরি' : 'Urgent',
          textClass: 'text-orange-600 dark:text-orange-400',
          timerBoxClass:
            'bg-orange-50/90 dark:bg-orange-950/40 border-orange-200/90 dark:border-orange-800/70 text-orange-700 dark:text-orange-300',
        };
      case 'due-today':
      default:
        return {
          label: lang === 'bn' ? 'আজকের সময়সীমা' : 'Due Today',
          textClass: 'text-emerald-700 dark:text-emerald-400',
          timerBoxClass:
            'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200/90 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300',
        };
    }
  };

  return (
    <div
      aria-label={lang === 'bn' ? 'আসন্ন সময়সীমা' : 'Upcoming Deadlines'}
      data-testid="upcoming-deadlines-widget"
      className={`card-3d rounded-2xl border border-rose-200/75 dark:border-rose-900/45 p-6 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shadow-sm shrink-0">
            <AlarmClock className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-rose-700 dark:text-rose-300 leading-tight truncate">
              {lang === 'bn' ? 'আসন্ন সময়সীমা' : 'Upcoming Deadlines'}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {subjectFilter && curriculumLabel
                ? lang === 'bn'
                  ? `ফিল্টারকৃত: ${curriculumLabel}`
                  : `Filtered to ${curriculumLabel}`
                : lang === 'bn'
                  ? 'জরুরি বা আজকের নির্ধারিত কাজসমূহ'
                  : 'Urgent & due-today planner tasks'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveSection('planner')}
          className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          {lang === 'bn' ? 'প্ল্যানার খুলুন →' : 'Open Planner →'}
        </button>
      </div>

      {fetchError && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{fetchError}</span>
        </p>
      )}

      {/* Deadlines List */}
      <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
        {loading && deadlineItems.length === 0 ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>{lang === 'bn' ? 'সময়সীমা লোড হচ্ছে...' : 'Loading planner deadlines...'}</span>
          </div>
        ) : deadlineItems.length > 0 ? (
          deadlineItems.slice(0, 4).map((item) => {
            const countdown = formatDeadlineCountdown(item.remainingMs);
            const meta = getReasonMeta(item.reason);
            const isBusy = completingId === item.task.id;

            return (
              <div
                key={item.task.id}
                data-testid={`deadline-item-${item.task.id}`}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    aria-label={`Mark "${item.task.title}" complete`}
                    onClick={() => void handleMarkDone(item.task)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Circle className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {localizeEducationTerm(item.task.title, lang)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className={`font-semibold ${meta.textClass}`}>
                        {item.task.priority === 'urgent' && (
                          <AlertTriangle className="w-3 h-3 inline mr-0.5 -mt-0.5" aria-hidden="true" />
                        )}
                        {meta.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{localizeEducationTerm(item.task.subject, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">
                        {item.isDueToday
                          ? `${lang === 'bn' ? 'আজ' : 'Today'} ${localizeDigits(item.task.startTime || '23:59', lang)}`
                          : localizeDigits(`${item.task.dueDate} ${item.task.startTime || ''}`.trim(), lang)}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Live Ticking Countdown Timer */}
                <div
                  data-testid={`deadline-countdown-${item.task.id}`}
                  aria-label={`Time remaining for ${item.task.title}: ${countdown.clock}`}
                  className={`shrink-0 rounded-xl border px-2.5 py-1.5 text-right ${
                    countdown.isCritical && !countdown.isOverdue
                      ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300'
                      : meta.timerBoxClass
                  }`}
                >
                  <p className="font-mono-num text-xs font-bold leading-none whitespace-nowrap">
                    {lang === 'bn'
                      ? localizeDigits(countdown.clock.replace('d ', 'দিন '), 'bn')
                      : countdown.clock}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium opacity-80 leading-none whitespace-nowrap">
                    {countdown.isOverdue
                      ? lang === 'bn'
                        ? 'অতিক্রান্ত'
                        : 'overdue'
                      : lang === 'bn'
                        ? 'বাকি আছে'
                        : 'left'}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-5 flex flex-col items-center text-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {lang === 'bn' ? 'সব জরুরি কাজ সম্পন্ন!' : 'All caught up for today'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
              {subjectFilter && curriculumLabel
                ? lang === 'bn'
                  ? `${curriculumLabel} কারিকুলামের জন্য আজ কোনো জরুরি সময়সীমা নেই।`
                  : `No urgent deadlines for ${curriculumLabel} today. Schedule one in Study Planner anytime.`
                : lang === 'bn'
                  ? 'কোনো জরুরি বা আজকের নির্ধারিত কাজ বাকি নেই। প্ল্যানারে নতুন সময়সীমা যোগ করুন।'
                  : 'No urgent tasks or deadlines due today. Add an urgent block in Study Planner anytime.'}
            </p>
            <button
              type="button"
              onClick={() => setActiveSection('planner')}
              className="mt-1 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 transition cursor-pointer"
            >
              <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
              {lang === 'bn' ? 'প্ল্যানারে কাজ যোগ করুন' : 'Schedule in Planner'}
            </button>
          </div>
        )}
      </div>

      {deadlineItems.length > 4 && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-right">
          <button
            type="button"
            onClick={() => setActiveSection('planner')}
            className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
          >
            {lang === 'bn'
              ? `আরও ${deadlineItems.length - 4}টি সময়সীমা দেখুন →`
              : `View ${deadlineItems.length - 4} more deadline${deadlineItems.length - 4 === 1 ? '' : 's'} →`}
          </button>
        </div>
      )}
    </div>
  );
};
