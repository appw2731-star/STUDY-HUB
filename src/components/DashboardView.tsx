import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Calendar,
  FileText,
  Filter,
  Flame,
  GraduationCap,
  Landmark,
  Layers,
  Library,
  Timer,
  Wrench,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { MOTIVATIONAL_QUOTES, TRANSLATIONS } from '../i18n/translations';
import {
  calculateXPProgress,
  EDUCATION_TAXONOMIES,
  filterCurriculumContent,
  localizeEducationTerm,
  resolveDiplomaDepartment,
} from '../utils/studyEngine';
import { localizeDigits } from '../utils/clockAlarmEngine';
import type { NavSection } from '../types/study';
import { UpcomingDeadlinesWidget } from './UpcomingDeadlinesWidget';
import { QuickNotesWidget } from './QuickNotesWidget';
import { InteractiveStudyDesk } from './InteractiveStudyDesk';
import { DigitalClockAlarmCard } from './DigitalClockAlarmCard';

const FEATURE_CARDS: Array<{
  id: NavSection;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  gradient: string;
  accentText: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'govt-services',
    titleEn: 'Govt Student Services',
    titleBn: 'সরকারি সেবা',
    descEn: 'Board results, BTEB, NCTB books, XI admission & stipends',
    descBn: 'বোর্ড রেজাল্ট, বাকাশিবো, এনসিটিবি বই, ভর্তি ও উপবৃত্তি পোর্টাল',
    gradient: 'from-emerald-600 to-teal-600',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    icon: Landmark,
  },
  {
    id: 'ai-teacher',
    titleEn: 'AI Teacher',
    titleBn: 'এআই শিক্ষক',
    descEn: 'Instant homework help, clear explanations & photo doubt solver',
    descBn: 'তাৎক্ষণিক পড়াশোনার সমাধান, সহজ ব্যাখ্যা ও ছবি থেকে উত্তর',
    gradient: 'from-purple-600 to-violet-600',
    accentText: 'text-purple-700 dark:text-purple-300',
    icon: Bot,
  },
  {
    id: 'library',
    titleEn: 'Study Library',
    titleBn: 'ডিজিটাল লাইব্রেরি',
    descEn: 'Class 6–12 & Diploma chapter guides saved for offline reading',
    descBn: '৬ষ্ঠ–১২শ শ্রেণি ও ডিপ্লোমা অধ্যায়ভিত্তিক বই ও অফলাইন গাইড',
    gradient: 'from-sky-600 to-blue-600',
    accentText: 'text-sky-700 dark:text-sky-300',
    icon: Library,
  },
  {
    id: 'exams',
    titleEn: 'Quiz & Exams',
    titleBn: 'পরীক্ষা ও কুইজ',
    descEn: 'Practice timed MCQs and check weak chapters immediately',
    descBn: 'সময় ধরে এমসিকিউ অনুশীলন ও দুর্বল অধ্যায় যাচাই করুন',
    gradient: 'from-orange-500 to-amber-600',
    accentText: 'text-orange-700 dark:text-orange-300',
    icon: GraduationCap,
  },
  {
    id: 'flashcards',
    titleEn: 'Flashcards',
    titleBn: 'ফ্ল্যাশকার্ড',
    descEn: 'Offline spaced repetition cards for fast formula & term memory',
    descBn: 'সূত্র ও গুরুত্বপূর্ণ তথ্য মনে রাখার অফলাইন রিভিশন কার্ড',
    gradient: 'from-violet-600 to-fuchsia-600',
    accentText: 'text-violet-700 dark:text-violet-300',
    icon: Layers,
  },
  {
    id: 'focus',
    titleEn: 'Focus Zone',
    titleBn: 'ফোকাস জোন',
    descEn: 'Pomodoro study timer with calming offline ambient sounds',
    descBn: 'মনোযোগ বাড়াতে পোমোডোরো টাইমার ও শান্ত অফলাইন সাউন্ড',
    gradient: 'from-cyan-600 to-sky-600',
    accentText: 'text-cyan-700 dark:text-cyan-300',
    icon: Timer,
  },
];

const CURRICULUM_FILTER_STORAGE_KEY = 'studyhub_dashboard_curriculum_filter';

export const DashboardView: React.FC = () => {
  const {
    profile,
    notes,
    flashcards,
    tasks,
    streakSummary,
    libraryResources,
    setActiveSection,
    openLibraryTopic,
    setShowOnboarding,
  } = useStudyHub();

  const [curriculumFilterOn, setCurriculumFilterOn] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(CURRICULUM_FILTER_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const handleToggleCurriculumFilter = () => {
    setCurriculumFilterOn((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(CURRICULUM_FILTER_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const lang = profile?.language ?? 'bn';
  const t = TRANSLATIONS[lang];
  const xpInfo = calculateXPProgress(profile?.xp ?? 0);
  const tax = EDUCATION_TAXONOMIES[profile?.educationCategory ?? 'diploma'];
  const diplomaDepartment = resolveDiplomaDepartment(profile);
  const displayDept = localizeEducationTerm(
    diplomaDepartment || profile?.groupOrDepartment,
    lang
  );
  const displayLevel = localizeEducationTerm(profile?.level, lang);
  const displayStream = lang === 'bn' ? tax.labelBn : tax.labelEn;

  const curriculumData = useMemo(
    () =>
      filterCurriculumContent({
        profile,
        libraryResources,
        notes,
        flashcards,
        tasks,
      }),
    [profile, libraryResources, notes, flashcards, tasks]
  );

  const activeFlashcards = curriculumFilterOn ? curriculumData.flashcards : flashcards;
  const dueFlashcards = useMemo(
    () => activeFlashcards.filter((c) => c.nextReviewAt <= Date.now()).length,
    [activeFlashcards]
  );

  const goalPct = Math.min(
    100,
    Math.round(((profile?.todayMinutes ?? 0) / Math.max(1, profile?.dailyGoalMinutes ?? 45)) * 100)
  );

  const quoteIndex = new Date().getDate() % MOTIVATIONAL_QUOTES[lang].length;
  const quote = MOTIVATIONAL_QUOTES[lang][quoteIndex];

  const tailoredResources = curriculumFilterOn
    ? curriculumData.libraryResources
    : libraryResources;

  const continueResource = curriculumFilterOn
    ? tailoredResources[0] ?? libraryResources[0]
    : libraryResources.find((r) => r.id === profile?.recentResources?.[0]) ?? libraryResources[0];

  const localizedCurriculumLabel =
    curriculumData.isDiploma && diplomaDepartment
      ? lang === 'bn'
        ? `ডিপ্লোমা · ${localizeEducationTerm(diplomaDepartment, 'bn')}`
        : `Diploma · ${diplomaDepartment}`
      : `${displayStream}${displayDept ? ` · ${displayDept}` : ''}`;

  const localizedFullName = localizeEducationTerm(profile?.displayName, lang);
  const firstName =
    localizedFullName?.split(' ')[0] || (lang === 'bn' ? 'শিক্ষার্থী' : 'Student');

  return (
    <div className="space-y-6">
      {/* Clean Hero Card with Interactive Study Desk */}
      <section className="card-3d rounded-3xl border border-slate-200/90 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-indigo-600 dark:text-cyan-400">
                {displayStream}
              </span>
              {displayLevel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{displayLevel}</span>
                </>
              )}
              {displayDept && (
                <>
                  <span aria-hidden="true">·</span>
                  <span data-testid="dashboard-hero-department">{displayDept}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              {t.dashboard.greeting},{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-600 dark:from-cyan-400 dark:via-violet-400 dark:to-pink-400 bg-clip-text text-transparent">
                {firstName}
              </span>
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {quote}
            </p>
          </div>

          {/* Primary Smart Quick Actions */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                data-testid="quick-add-note"
                onClick={() => setActiveSection('notes')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200/90 dark:border-blue-800/80 bg-blue-50/80 dark:bg-blue-950/50 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:brightness-105 transition cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {lang === 'bn' ? 'নতুন নোট' : 'New Note'}
              </button>
              <button
                type="button"
                data-testid="quick-add-task"
                onClick={() => setActiveSection('planner')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200/90 dark:border-emerald-800/80 bg-emerald-50/80 dark:bg-emerald-950/50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:brightness-105 transition cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {lang === 'bn' ? 'নতুন কাজ' : 'New Task'}
              </button>
              <button
                type="button"
                data-testid="quick-add-flashcard"
                onClick={() => setActiveSection('flashcards')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-200/90 dark:border-violet-800/80 bg-violet-50/80 dark:bg-violet-950/50 px-3 py-2 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:brightness-105 transition cursor-pointer whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {lang === 'bn' ? 'ফ্ল্যাশকার্ড' : 'Flashcard'}
              </button>
              <button
                type="button"
                data-testid="quick-start-focus"
                onClick={() => setActiveSection('focus')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-200/90 dark:border-cyan-800/80 bg-cyan-50/80 dark:bg-cyan-950/50 px-3 py-2 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:brightness-105 transition cursor-pointer whitespace-nowrap"
              >
                <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {lang === 'bn' ? 'ফোকাস শুরু' : 'Start Focus'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveSection('govt-services')}
                data-testid="dashboard-govt-services-cta"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition cursor-pointer whitespace-nowrap"
              >
                <Landmark className="w-4 h-4" aria-hidden="true" />
                {lang === 'bn' ? 'সরকারি সেবা পোর্টাল' : 'Govt Student Services'}
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('ai-teacher')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110 transition cursor-pointer whitespace-nowrap"
              >
                <Bot className="w-4 h-4" aria-hidden="true" />
                {t.dashboard.aiShortcut}
              </button>
              <button
                type="button"
                onClick={() => setShowOnboarding(true)}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400 px-2 py-1.5 cursor-pointer whitespace-nowrap"
              >
                {lang === 'bn' ? 'শ্রেণি/বিভাগ বদলান' : 'Edit Class / Stream'}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative">
          <InteractiveStudyDesk
            xpLevel={xpInfo.level}
            xpTitle={localizeEducationTerm(xpInfo.title, lang)}
            totalXp={profile?.xp ?? 0}
            dueFlashcards={dueFlashcards}
          />
        </div>
      </section>

      {/* Compact 3-Metric Strip (Goal, Streak, Due Flashcards) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-3d rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.todayGoals}
          </p>
          <p className="mt-1.5 font-mono-num text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {localizeDigits(profile?.todayMinutes ?? 0, lang)} /{' '}
            {localizeDigits(profile?.dailyGoalMinutes ?? 45, lang)}{' '}
            {lang === 'bn' ? 'মিনিট' : 'min'}
          </p>
          <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        <div className="card-3d rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-orange-500" aria-hidden="true" />
            {lang === 'bn' ? 'নিয়মিত পড়ার ধারাবাহিকতা' : 'Daily Study Streak'}
          </p>
          <p className="mt-1.5 font-mono-num text-xl sm:text-2xl font-bold text-orange-600 dark:text-orange-400">
            {localizeDigits(streakSummary.currentStreak || profile?.streakDays || 0, lang)}{' '}
            {lang === 'bn' ? 'দিন' : 'Days'}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? `লেভেল ${localizeDigits(xpInfo.level, 'bn')} · ${localizeDigits(profile?.xp ?? 0, 'bn')} পয়েন্ট`
              : `Level ${xpInfo.level} · ${profile?.xp ?? 0} XP`}
          </p>
        </div>

        <div className="card-3d rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {curriculumFilterOn
              ? `${displayDept || displayStream} · ${
                  lang === 'bn' ? 'রিভিশন কার্ড' : 'Due Flashcards'
                }`
              : lang === 'bn'
              ? 'রিভিশনের জন্য ফ্ল্যাশকার্ড'
              : 'Due Flashcards'}
          </p>
          <p
            data-testid="dashboard-due-flashcards-count"
            className="mt-1.5 font-mono-num text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400"
          >
            {localizeDigits(dueFlashcards, lang)} {lang === 'bn' ? 'টি কার্ড' : 'Cards'}
          </p>
          <button
            type="button"
            onClick={() => setActiveSection('flashcards')}
            className="mt-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
          >
            {lang === 'bn' ? 'এখনই অনুশীলন করুন →' : 'Review now →'}
          </button>
        </div>
      </section>

      {/* Curriculum Filter Toggle Bar (Tailored Diploma Department / Class 6-12 Content) */}
      <section
        data-testid="dashboard-curriculum-filter-bar"
        aria-label={lang === 'bn' ? 'কারিকুলাম ফিল্টার' : 'Curriculum Filter'}
        className={`card-3d rounded-2xl border px-4 sm:px-5 py-3.5 transition ${
          curriculumFilterOn
            ? 'border-orange-400/80 dark:border-orange-500/60 bg-orange-50/70 dark:bg-orange-950/25'
            : 'border-slate-200/80 dark:border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                curriculumData.isDiploma
                  ? 'bg-gradient-to-br from-orange-500 to-amber-600 text-white'
                  : 'bg-gradient-to-br from-indigo-600 to-sky-600 text-white'
              }`}
            >
              {curriculumData.isDiploma ? (
                <Wrench className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Filter className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {curriculumData.isDiploma && displayDept
                    ? lang === 'bn'
                      ? `ডিপ্লোমা কারিকুলাম ফিল্টার · ${displayDept}`
                      : `Diploma Curriculum Filter · ${displayDept}`
                    : lang === 'bn'
                      ? `আমার কারিকুলাম ফিল্টার · ${localizedCurriculumLabel}`
                      : `My Curriculum Filter · ${localizedCurriculumLabel}`}
                </p>
                {curriculumFilterOn && (
                  <span
                    data-testid="curriculum-filter-active-badge"
                    className="text-[11px] font-semibold text-orange-700 dark:text-orange-300"
                  >
                    {lang === 'bn'
                      ? `(${localizeDigits(curriculumData.libraryResources.length, 'bn')}টি গাইড · ${localizeDigits(curriculumData.notes.length, 'bn')}টি নোট)`
                      : `(${curriculumData.libraryResources.length} guide${curriculumData.libraryResources.length === 1 ? '' : 's'} · ${curriculumData.notes.length} note${curriculumData.notes.length === 1 ? '' : 's'})`}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                {curriculumFilterOn
                  ? lang === 'bn'
                    ? 'শুধুমাত্র আপনার কারিকুলাম অনুযায়ী বই, ফ্ল্যাশকার্ড, নোট ও সময়সীমা দেখানো হচ্ছে'
                    : 'Showing guides, flashcards, quick notes & deadlines tailored to your curriculum'
                  : lang === 'bn'
                    ? 'আপনার শ্রেণি বা ডিপার্টমেন্টের কন্টেন্ট দ্রুত দেখতে ফিল্টার চালু করুন'
                    : 'Toggle on to focus dashboard guides, notes, flashcards & deadlines on your curriculum'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('settings')}
              className="text-xs font-semibold text-indigo-600 dark:text-cyan-400 hover:underline cursor-pointer whitespace-nowrap"
            >
              {curriculumData.isDiploma
                ? lang === 'bn'
                  ? 'ডিপার্টমেন্ট বদলান'
                  : 'Change Department'
                : lang === 'bn'
                  ? 'বিভাগ বদলান'
                  : 'Change Stream'}
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={curriculumFilterOn}
              aria-label={
                lang === 'bn'
                  ? 'কারিকুলাম অনুযায়ী ড্যাশবোর্ড ফিল্টার চালু বা বন্ধ করুন'
                  : 'Filter dashboard to my curriculum'
              }
              data-testid="dashboard-curriculum-filter-toggle"
              onClick={handleToggleCurriculumFilter}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                curriculumFilterOn
                  ? 'bg-orange-600 border-orange-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-orange-400'
              }`}
            >
              <span>
                {curriculumFilterOn
                  ? lang === 'bn'
                    ? 'কারিকুলাম চালু'
                    : 'Curriculum Only'
                  : lang === 'bn'
                    ? 'সব কন্টেন্ট'
                    : 'All Content'}
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex w-8 h-4 rounded-full transition-colors p-0.5 ${
                  curriculumFilterOn ? 'bg-white/30' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-3 h-3 rounded-full bg-white shadow transition-transform ${
                    curriculumFilterOn ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {curriculumFilterOn && curriculumData.subjects.length > 0 && (
          <div
            data-testid="dashboard-curriculum-subjects"
            className="mt-3 pt-3 border-t border-orange-200/70 dark:border-orange-900/50 flex flex-wrap items-center gap-2"
          >
            <span className="text-[11px] font-semibold text-orange-700 dark:text-orange-300">
              {lang === 'bn' ? 'নির্বাচিত বিষয়:' : 'Active Curriculum Subjects:'}
            </span>
            {curriculumData.subjects.slice(0, 6).map((subj) => (
              <span
                key={subj}
                className="rounded-lg border border-orange-200 dark:border-orange-800/70 bg-white/80 dark:bg-slate-900/70 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200"
              >
                {localizeEducationTerm(subj, lang)}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Main Focused Workspace Grid: Digital Clock & Alarm + Guides + Notes + Deadlines */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-6">
          <DigitalClockAlarmCard />

          {/* Continue Learning / Tailored Guides */}
          <div
            data-testid="dashboard-continue-learning"
            className="card-3d rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-sky-700 dark:text-sky-300">
                  {curriculumFilterOn
                    ? lang === 'bn'
                      ? `${displayDept || displayStream} · কারিকুলাম গাইড`
                      : `${displayDept || displayStream} · Tailored Guides`
                    : t.dashboard.continueLearning}
                </h2>
                {curriculumFilterOn && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang === 'bn'
                      ? 'আপনার কারিকুলাম অনুযায়ী নির্বাচিত অধ্যায় ও বই'
                      : 'Curated chapters prioritized for your active curriculum'}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('library')}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer whitespace-nowrap"
              >
                {lang === 'bn' ? 'লাইব্রেরি খুলুন' : 'Open Library'}
              </button>
            </div>

            {curriculumFilterOn ? (
              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800">
                {tailoredResources.slice(0, 3).map((res) => (
                  <div
                    key={res.id}
                    data-testid={`curriculum-guide-${res.id}`}
                    className="py-3.5 first:pt-4 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {localizeEducationTerm(res.subject, lang)} ·{' '}
                        {localizeDigits(res.chapters.length, lang)}{' '}
                        {lang === 'bn' ? 'অধ্যায়' : 'chapters'}
                      </p>
                      <h3 className="mt-0.5 font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {localizeEducationTerm(res.title, lang)}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {localizeEducationTerm(res.description, lang)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openLibraryTopic(res.id, 0)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700 transition whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {lang === 'bn' ? 'অধ্যায় পড়ুন' : 'Read Chapter'}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
                {tailoredResources.length === 0 && (
                  <p className="pt-4 text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'bn'
                      ? 'এই ফিল্টারে এখনো কোনো গাইড নেই — সব বই দেখতে লাইব্রেরি খুলুন।'
                      : 'No guides matched this filter yet — open Library to explore all subjects.'}
                  </p>
                )}
              </div>
            ) : (
              continueResource && (
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {localizeEducationTerm(continueResource.subject, lang)} ·{' '}
                      {localizeDigits(continueResource.chapters.length, lang)}{' '}
                      {lang === 'bn' ? 'অধ্যায়' : 'chapters'}
                    </p>
                    <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">
                      {localizeEducationTerm(continueResource.title, lang)}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {localizeEducationTerm(continueResource.description, lang)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openLibraryTopic(continueResource.id, 0)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 transition whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {lang === 'bn' ? 'অধ্যায় পড়ুন' : 'Read Chapter'}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )
            )}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <QuickNotesWidget
            filteredNotes={curriculumFilterOn ? curriculumData.notes : undefined}
            curriculumFilterActive={curriculumFilterOn}
            curriculumLabel={localizedCurriculumLabel}
            preferredSubject={curriculumFilterOn ? curriculumData.subjects[0] : undefined}
          />

          <UpcomingDeadlinesWidget
            subjectFilter={curriculumFilterOn ? curriculumData.subjects : null}
            curriculumLabel={localizedCurriculumLabel}
          />
        </div>
      </section>

      {/* Streamlined 6-Tool Quick Access Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {t.dashboard.quickLaunch}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? '৬ষ্ঠ–১২শ শ্রেণি ও ডিপ্লোমা' : 'Class 6–12 & Diploma'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveSection(card.id)}
                className="card-3d card-3d-interactive text-left rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 flex items-start gap-4 cursor-pointer group"
              >
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.gradient} text-white flex items-center justify-center shadow-sm shrink-0`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className={`font-display text-base font-bold ${card.accentText}`}>
                    {lang === 'bn' ? card.titleBn : card.titleEn}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lang === 'bn' ? card.descBn : card.descEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
