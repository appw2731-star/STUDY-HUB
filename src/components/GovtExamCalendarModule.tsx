import React, { useMemo, useState } from 'react';
import {
  Award,
  CalendarClock,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Globe,
  Wrench,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import {
  EXAM_STREAM_FILTERS,
  formatExamCalendarDate,
  GOVT_EXAM_CALENDAR,
  prioritizeGovtExams,
  type ExamStreamCategory,
  type GovtExamWithMeta,
} from '../data/govtExamCalendar';
import { localizeDigits } from '../utils/clockAlarmEngine';
import type { DayOfWeek } from '../types/study';

export interface GovtExamCalendarModuleProps {
  /** External search term passed from GovtServicesView so searching filters both calendar and portals */
  searchQuery?: string;
  /** Opens a linked official portal inside GovtServicesView's embedded in-app browser frame */
  onOpenPortalInViewer?: (portalId: string) => void;
}

export const GovtExamCalendarModule: React.FC<GovtExamCalendarModuleProps> = ({
  searchQuery = '',
  onOpenPortalInViewer,
}) => {
  const { profile, tasks, saveTask } = useStudyHub();
  const lang = profile?.language ?? 'bn';
  const isDiplomaStudent = (profile?.educationCategory ?? 'diploma') === 'diploma';

  const [streamFilter, setStreamFilter] = useState<ExamStreamCategory>('all');
  const [prioritizeDiploma, setPrioritizeDiploma] = useState<boolean>(true);
  const [showAllExams, setShowAllExams] = useState<boolean>(false);
  const [savingExamId, setSavingExamId] = useState<string | null>(null);
  const [addedExamIds, setAddedExamIds] = useState<Record<string, boolean>>({});

  const exams = useMemo(
    () =>
      prioritizeGovtExams(GOVT_EXAM_CALENDAR, {
        streamFilter,
        searchQuery,
        prioritizeDiploma,
      }),
    [streamFilter, searchQuery, prioritizeDiploma]
  );

  const visibleExams = showAllExams ? exams : exams.slice(0, 4);
  const hiddenCount = Math.max(0, exams.length - visibleExams.length);

  const isAlreadyInPlanner = (exam: GovtExamWithMeta): boolean => {
    if (addedExamIds[exam.id]) return true;
    const titleEnLower = exam.titleEn.toLowerCase();
    const titleBnLower = exam.titleBn.toLowerCase();
    return tasks.some((t) => {
      const lower = t.title.toLowerCase();
      return lower.includes(titleEnLower) || lower.includes(titleBnLower);
    });
  };

  const handleAddToPlanner = async (exam: GovtExamWithMeta) => {
    if (savingExamId) return;
    setSavingExamId(exam.id);
    try {
      const taskTitle =
        lang === 'bn'
          ? `${exam.titleBn} (আবেদনের শেষ তারিখ)`
          : `${exam.titleEn} (Application Deadline)`;
      const dayNames: DayOfWeek[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const deadlineParts = exam.applicationDeadline.split('-').map(Number);
      const deadlineDate =
        deadlineParts.length === 3
          ? new Date(deadlineParts[0], deadlineParts[1] - 1, deadlineParts[2])
          : new Date();

      await saveTask({
        title: taskTitle,
        subject:
          exam.stream === 'diploma'
            ? profile?.department || 'Power Technology'
            : lang === 'bn'
              ? 'বোর্ড পরীক্ষা'
              : 'Board Exam',
        dayOfWeek: dayNames[deadlineDate.getDay()] ?? 'Mon',
        startTime: '10:00',
        dueDate: exam.applicationDeadline,
        priority: exam.urgency === 'deadline-soon' ? 'urgent' : 'high',
        completed: false,
        reminderEnabled: true,
      });

      setAddedExamIds((prev) => ({ ...prev, [exam.id]: true }));
    } finally {
      setSavingExamId(null);
    }
  };

  const getCountdownLabel = (exam: GovtExamWithMeta) => {
    if (exam.urgency === 'closed') {
      return {
        text: lang === 'bn' ? 'আবেদন শেষ' : 'Deadline Passed',
        cls: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700',
      };
    }
    if (exam.daysUntilDeadline === 0) {
      return {
        text: lang === 'bn' ? 'আজই শেষ দিন' : 'Deadline Today',
        cls: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      };
    }
    if (exam.urgency === 'deadline-soon') {
      return {
        text:
          lang === 'bn'
            ? `আবেদনের বাকি ${localizeDigits(exam.daysUntilDeadline, 'bn')} দিন`
            : `${exam.daysUntilDeadline}d left to apply`,
        cls: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      };
    }
    if (exam.urgency === 'open') {
      return {
        text:
          lang === 'bn'
            ? `বাকি ${localizeDigits(exam.daysUntilDeadline, 'bn')} দিন`
            : `${exam.daysUntilDeadline}d remaining`,
        cls: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      };
    }
    return {
      text:
        lang === 'bn'
          ? `আসন্ন · ${localizeDigits(exam.daysUntilDeadline, 'bn')} দিন`
          : `Upcoming · ${exam.daysUntilDeadline}d`,
      cls: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    };
  };

  return (
    <section
      data-testid="govt-exam-calendar"
      aria-label={lang === 'bn' ? 'সরকারি পরীক্ষার ক্যালেন্ডার' : 'Government Exam Calendar'}
      className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#121622] p-5 sm:p-6 shadow-xs space-y-4"
    >
      {/* Module Header + Diploma Priority Switch */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <CalendarClock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight">
                {lang === 'bn' ? 'সরকারি পরীক্ষার ক্যালেন্ডার' : 'Government Exam Calendar'}
              </h2>
              {isDiplomaStudent && prioritizeDiploma && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-orange-100 dark:bg-orange-950/70 border border-orange-200 dark:border-orange-800/80 px-2 py-0.5 text-[11px] font-semibold text-orange-700 dark:text-orange-300">
                  <Wrench className="w-3 h-3" aria-hidden="true" />
                  {lang === 'bn' ? 'ডিপ্লোমা অগ্রাধিকার' : 'Diploma Priority'}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              {lang === 'bn'
                ? 'আসন্ন সরকারি পরীক্ষা, ফরম পূরণের শেষ তারিখ এবং অফিশিয়াল রেজাল্ট পোর্টালের সরাসরি লিংক।'
                : 'Upcoming public exams, form fill-up deadlines, and direct official result portal links.'}
            </p>
          </div>
        </div>

        {/* Diploma Priority Toggle */}
        <button
          type="button"
          role="switch"
          aria-checked={prioritizeDiploma}
          data-testid="exam-calendar-diploma-priority-toggle"
          onClick={() => setPrioritizeDiploma((prev) => !prev)}
          className={`inline-flex items-center justify-between md:justify-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold border transition cursor-pointer shrink-0 whitespace-nowrap ${
            prioritizeDiploma
              ? 'bg-orange-600 border-orange-600 text-white shadow-xs'
              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-orange-400'
          }`}
        >
          <span>
            {lang === 'bn' ? 'ডিপ্লোমা পরীক্ষা আগে দেখুন' : 'Prioritize Diploma Exams'}
          </span>
          <span
            aria-hidden="true"
            className={`relative inline-flex w-8 h-4 rounded-full p-0.5 transition-colors ${
              prioritizeDiploma ? 'bg-white/30' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`block w-3 h-3 rounded-full bg-white shadow transition-transform ${
                prioritizeDiploma ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </span>
        </button>
      </div>

      {/* Stream Filter Tabs */}
      <div
        role="tablist"
        aria-label={lang === 'bn' ? 'পরীক্ষার বিভাগ ফিল্টার' : 'Exam stream filter'}
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {EXAM_STREAM_FILTERS.map((tab) => {
          const active = streamFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`exam-stream-tab-${tab.id}`}
              onClick={() => setStreamFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                active
                  ? tab.id === 'diploma'
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
              }`}
            >
              {lang === 'bn' ? tab.labelBn : tab.labelEn}
            </button>
          );
        })}
        <span className="ml-auto text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap pl-2">
          {lang === 'bn'
            ? `${localizeDigits(exams.length, 'bn')}টি পরীক্ষা`
            : `${exams.length} exam${exams.length === 1 ? '' : 's'}`}
        </span>
      </div>

      {/* Upcoming Exam Cards Grid */}
      {visibleExams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-6 text-center">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {lang === 'bn'
              ? 'এই ফিল্টারে কোনো সরকারি পরীক্ষার সময়সূচি পাওয়া যায়নি।'
              : 'No public exams matched this filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleExams.map((exam) => {
            const countdown = getCountdownLabel(exam);
            const inPlanner = isAlreadyInPlanner(exam);
            const isSaving = savingExamId === exam.id;

            return (
              <article
                key={exam.id}
                data-testid={`exam-calendar-card-${exam.id}`}
                data-exam-stream={exam.stream}
                className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition ${
                  exam.isDiplomaPriority
                    ? 'border-orange-200/90 dark:border-orange-900/50 bg-orange-50/35 dark:bg-[#171824]'
                    : 'border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-[#141720]'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Row: Stream Badge + Countdown Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                        exam.stream === 'diploma'
                          ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300'
                          : exam.stream === 'college'
                            ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
                            : 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                      }`}
                    >
                      {exam.stream === 'diploma' && (
                        <Wrench className="w-3 h-3" aria-hidden="true" />
                      )}
                      {exam.stream === 'diploma'
                        ? lang === 'bn'
                          ? 'ডিপ্লোমা · অগ্রাধিকার'
                          : 'Diploma · Priority'
                        : exam.stream === 'college'
                          ? lang === 'bn'
                            ? 'একাদশ–দ্বাদশ (এইচএসসি)'
                            : 'Class 11–12 (HSC)'
                          : lang === 'bn'
                            ? '৬ষ্ঠ–১০ম (এসএসসি)'
                            : 'Class 6–10 (SSC)'}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold font-mono-num ${countdown.cls}`}
                    >
                      <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      {countdown.text}
                    </span>
                  </div>

                  {/* Title & Conducting Authority */}
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {lang === 'bn' ? exam.titleBn : exam.titleEn}
                    </h3>
                    <p className="text-xs font-semibold text-sky-600 dark:text-sky-400 mt-0.5">
                      {lang === 'bn' ? exam.authorityBn : exam.authorityEn}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {lang === 'bn' ? exam.noteBn : exam.noteEn}
                    </p>
                  </div>

                  {/* Structured Dates Grid: Application Deadline + Exam Date */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/90 dark:bg-slate-900/75 px-3 py-2">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {lang === 'bn' ? 'আবেদনের শেষ তারিখ' : 'Application Deadline'}
                      </p>
                      <p className="mt-0.5 text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400 font-mono-num">
                        {formatExamCalendarDate(exam.applicationDeadline, lang)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/90 dark:bg-slate-900/75 px-3 py-2">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {lang === 'bn'
                          ? exam.examDateLabelBn || 'সম্ভাব্য পরীক্ষার তারিখ'
                          : exam.examDateLabelEn || 'Exam Date'}
                      </p>
                      <p className="mt-0.5 text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-mono-num">
                        {formatExamCalendarDate(exam.examDate, lang)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Row: Official Result Portal + In-App Viewer + Add to Planner */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-800/80">
                  <a
                    href={exam.resultPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`exam-result-link-${exam.id}`}
                    className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-semibold text-white transition whitespace-nowrap"
                  >
                    <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'রেজাল্ট পোর্টাল' : 'Result Portal'}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>

                  {onOpenPortalInViewer && (
                    <button
                      type="button"
                      onClick={() => onOpenPortalInViewer(exam.linkedPortalId)}
                      data-testid={`exam-open-viewer-${exam.id}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer whitespace-nowrap"
                    >
                      <Globe className="w-3.5 h-3.5 text-sky-500 shrink-0" aria-hidden="true" />
                      <span>{lang === 'bn' ? 'অ্যাপে দেখুন' : 'View Here'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={inPlanner || isSaving}
                    onClick={() => void handleAddToPlanner(exam)}
                    data-testid={`exam-add-planner-${exam.id}`}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
                      inPlanner
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 cursor-default'
                        : 'border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/70 cursor-pointer'
                    }`}
                  >
                    {inPlanner ? (
                      <>
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{lang === 'bn' ? 'প্ল্যানারে যুক্ত' : 'In Planner'}</span>
                      </>
                    ) : (
                      <>
                        <CalendarPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{lang === 'bn' ? 'প্ল্যানারে যোগ করুন' : 'Add to Planner'}</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Expand / Collapse All Exams Button */}
      {exams.length > 4 && (
        <div className="pt-1 flex justify-center">
          <button
            type="button"
            data-testid="exam-calendar-toggle-all"
            onClick={() => setShowAllExams((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            {showAllExams ? (
              <>
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
                <span>{lang === 'bn' ? 'কম পরীক্ষা দেখুন' : 'Show Fewer Exams'}</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
                <span>
                  {lang === 'bn'
                    ? `আরও ${localizeDigits(hiddenCount, 'bn')}টি পরীক্ষা দেখুন`
                    : `Show ${hiddenCount} More Exam${hiddenCount === 1 ? '' : 's'}`}
                </span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
};
