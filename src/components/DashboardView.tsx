import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  Compass,
  FileText,
  GraduationCap,
  Layers,
  Library,
  MessageSquare,
  Network,
  Sparkles,
  Timer,
  Trophy,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { MOTIVATIONAL_QUOTES, TRANSLATIONS } from '../i18n/translations';
import { calculateXPProgress, EDUCATION_TAXONOMIES } from '../utils/studyEngine';
import type { NavSection } from '../types/study';
import { StreakCounter } from './StreakCounter';
import { WeeklyActivitySummary } from './WeeklyActivitySummary';
import { UpcomingDeadlinesWidget } from './UpcomingDeadlinesWidget';
import { QuickNotesWidget } from './QuickNotesWidget';
import { DashboardFloatingLayer } from './DashboardFloatingLayer';
import { InteractiveStudyDesk } from './InteractiveStudyDesk';
import { LightingThemeBar } from './LightingThemeBar';
import { PWAInstallBanner } from './PWAControls';

const FEATURE_CARDS: Array<{
  id: NavSection;
  titleEn: string;
  titleBn: string;
  descEn: string;
  gradient: string;
  accentText: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'ai-teacher',
    titleEn: 'AI Teacher & Voice Tutor',
    titleBn: 'এআই শিক্ষক ও ভয়েস টিউটর',
    descEn: 'Bilingual chat, image OCR doubt solver, and spoken explanations',
    gradient: 'from-purple-600 to-violet-600',
    accentText: 'text-purple-700 dark:text-purple-300',
    icon: Bot,
  },
  {
    id: 'library',
    titleEn: 'Universal Library',
    titleBn: 'ইউনিভার্সাল লাইব্রেরি',
    descEn: 'Curated chapters, study guides, bookmarks & offline reading',
    gradient: 'from-sky-600 to-blue-600',
    accentText: 'text-sky-700 dark:text-sky-300',
    icon: Library,
  },
  {
    id: 'exams',
    titleEn: 'AI Quiz & Exams',
    titleBn: 'এআই কুইজ ও পরীক্ষা',
    descEn: 'Generate timed MCQs, short answers & auto-graded diagnostics',
    gradient: 'from-orange-500 to-amber-600',
    accentText: 'text-orange-700 dark:text-orange-300',
    icon: GraduationCap,
  },
  {
    id: 'planner',
    titleEn: 'Study Planner',
    titleBn: 'স্টাডি প্ল্যানার',
    descEn: 'Daily timetable, weekly schedule, tasks & reminders',
    gradient: 'from-emerald-600 to-teal-600',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    icon: Calendar,
  },
  {
    id: 'focus',
    titleEn: 'Focus Zone',
    titleBn: 'ফোকাস জোন',
    descEn: 'Pomodoro timer, stopwatch & calming ambient study soundscapes',
    gradient: 'from-cyan-600 to-sky-600',
    accentText: 'text-cyan-700 dark:text-cyan-300',
    icon: Timer,
  },
  {
    id: 'community',
    titleEn: 'Student Community',
    titleBn: 'স্টুডেন্ট কমিউনিটি',
    descEn: 'Study groups, peer Q&A discussions & collaborative answers',
    gradient: 'from-pink-600 to-rose-600',
    accentText: 'text-pink-700 dark:text-pink-300',
    icon: MessageSquare,
  },
  {
    id: 'notes',
    titleEn: 'Smart Notes & Sketch',
    titleBn: 'স্মার্ট নোটস',
    descEn: 'Subject folders, colorful notebooks & handwriting canvas',
    gradient: 'from-blue-600 to-indigo-600',
    accentText: 'text-blue-700 dark:text-blue-300',
    icon: FileText,
  },
  {
    id: 'flashcards',
    titleEn: 'Flashcards & Revision',
    titleBn: 'ফ্ল্যাশকার্ড ও রিভিশন',
    descEn: '3D flip cards, SM-2 spaced repetition & weak-topic review',
    gradient: 'from-violet-600 to-fuchsia-600',
    accentText: 'text-violet-700 dark:text-violet-300',
    icon: Layers,
  },
  {
    id: 'mindmap',
    titleEn: 'Mind Map Maker',
    titleBn: 'মাইন্ড ম্যাপ মেকার',
    descEn: 'Build or AI-generate editable visual concept trees',
    gradient: 'from-teal-600 to-emerald-600',
    accentText: 'text-teal-700 dark:text-teal-300',
    icon: Network,
  },
  {
    id: 'career',
    titleEn: 'Career Explorer',
    titleBn: 'ক্যারিয়ার এক্সপ্লোরার',
    descEn: 'Subject-to-career roadmaps, skills & milestone pathways',
    gradient: 'from-rose-600 to-orange-600',
    accentText: 'text-rose-700 dark:text-rose-300',
    icon: Compass,
  },
  {
    id: 'progress',
    titleEn: 'Progress & XP',
    titleBn: 'অগ্রগতি ও ব্যাজ',
    descEn: 'Streaks, weekly charts, quiz scores & achievement badges',
    gradient: 'from-amber-500 to-yellow-600',
    accentText: 'text-amber-700 dark:text-amber-300',
    icon: Trophy,
  },
];

export const DashboardView: React.FC = () => {
  const {
    profile,
    flashcards,
    libraryResources,
    setActiveSection,
    setShowOnboarding,
    awardXP,
    logStudyActivity,
  } = useStudyHub();

  const [challengeCompleted, setChallengeCompleted] = useState(false);

  const lang = profile?.language ?? 'en';
  const t = TRANSLATIONS[lang];
  const xpInfo = calculateXPProgress(profile?.xp ?? 0);
  const tax = EDUCATION_TAXONOMIES[profile?.educationCategory ?? 'university'];

  const dueFlashcards = useMemo(
    () => flashcards.filter((c) => c.nextReviewAt <= Date.now()).length,
    [flashcards]
  );

  const goalPct = Math.min(
    100,
    Math.round(((profile?.todayMinutes ?? 0) / Math.max(1, profile?.dailyGoalMinutes ?? 45)) * 100)
  );

  const quoteIndex = new Date().getDate() % MOTIVATIONAL_QUOTES[lang].length;
  const quote = MOTIVATIONAL_QUOTES[lang][quoteIndex];

  const continueResource =
    libraryResources.find((r) => r.id === profile?.recentResources?.[0]) ?? libraryResources[0];

  const handleCompleteDailyChallenge = async () => {
    if (challengeCompleted) return;
    setChallengeCompleted(true);
    await Promise.all([awardXP(30, 5), logStudyActivity('challenge', 5)]);
  };

  return (
    <div className="relative isolate">
      <DashboardFloatingLayer reducedMotion={Boolean(profile?.reducedMotion)} />

      <div className="relative z-10 space-y-6">
      {/* Prominent Download App CTA Banner (auto-hides once installed) */}
      <PWAInstallBanner />

      {/* Multi-Light Environment Switcher + Static/Battery Saver Bar */}
      <LightingThemeBar compact />

      {/* Hero 3D Greeting Banner with Interactive Study Desk Centerpiece */}
      <section className="card-3d rounded-3xl border border-slate-200/90 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-indigo-600 dark:text-cyan-400">
                {lang === 'bn' ? tax.labelBn : tax.labelEn}
              </span>
              <span aria-hidden="true">·</span>
              <span>{profile?.level}</span>
              <span aria-hidden="true">·</span>
              <span>{profile?.groupOrDepartment}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              {t.dashboard.greeting},{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-600 dark:from-cyan-400 dark:via-violet-400 dark:to-pink-400 bg-clip-text text-transparent">
                {profile?.displayName?.split(' ')[0] ?? 'Scholar'}
              </span>
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {quote}
            </p>
          </div>

          {/* Smart Quick-Add Buttons: New Note, New Task, New Flashcard, Start Focus */}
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
                {lang === 'bn' ? 'নতুন টাস্ক' : 'New Task'}
              </button>
              <button
                type="button"
                data-testid="quick-add-flashcard"
                onClick={() => setActiveSection('flashcards')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-200/90 dark:border-violet-800/80 bg-violet-50/80 dark:bg-violet-950/50 px-3 py-2 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:brightness-105 transition cursor-pointer whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {lang === 'bn' ? 'নতুন ফ্ল্যাশকার্ড' : 'New Flashcard'}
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

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveSection('ai-teacher')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:brightness-110 transition cursor-pointer whitespace-nowrap"
              >
                <Bot className="w-4 h-4" aria-hidden="true" />
                {t.dashboard.aiShortcut}
              </button>
              <button
                type="button"
                onClick={() => setShowOnboarding(true)}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400 px-2 py-1.5 cursor-pointer whitespace-nowrap"
              >
                {lang === 'bn' ? 'বিভাগ বদলান' : 'Edit Stream'}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative">
          <InteractiveStudyDesk
            xpLevel={xpInfo.level}
            xpTitle={xpInfo.title}
            totalXp={profile?.xp ?? 0}
            dueFlashcards={dueFlashcards}
          />
        </div>
      </section>

      {/* Daily Study Streak Counter (Firestore Login & Study Activity Powered) */}
      <StreakCounter />

      {/* 3-Column Metric Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-3d rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.dashboard.todayGoals}</p>
          <p className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
            {profile?.todayMinutes ?? 0} / {profile?.dailyGoalMinutes ?? 45} min
          </p>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        <div className="card-3d rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Due Flashcards</p>
          <p className="mt-2 font-mono-num text-2xl font-bold text-purple-600 dark:text-purple-400">
            {dueFlashcards} Cards
          </p>
          <button
            type="button"
            onClick={() => setActiveSection('flashcards')}
            className="mt-2 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
          >
            Review now →
          </button>
        </div>

        <div className="card-3d rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.dashboard.studyProgress}</p>
          <p className="mt-2 font-mono-num text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            Lv. {xpInfo.level}
          </p>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
              style={{ width: `${xpInfo.progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Weekly Activity Summary Bar Chart (Past 7 Days) */}
      <WeeklyActivitySummary />

      {/* Middle Interactive Grid: Continue Learning, Daily Challenge, Recent Notes, Upcoming Tasks */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Continue Learning + Daily Challenge */}
        <div className="lg:col-span-6 space-y-6">
          <div className="card-3d rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-sky-700 dark:text-sky-300">
                {t.dashboard.continueLearning}
              </h2>
              <button
                type="button"
                onClick={() => setActiveSection('library')}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Open Library
              </button>
            </div>
            {continueResource && (
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {continueResource.subject} · {continueResource.chapters.length} chapters
                  </p>
                  <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {continueResource.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {continueResource.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection('library')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Read Chapter
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="card-3d rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold">{t.dashboard.dailyChallenge}</h2>
              </div>
              <span className="font-mono-num text-xs font-semibold text-amber-700 dark:text-amber-300">
                +30 XP
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Summarize one concept from <strong className="text-slate-900 dark:text-white">{profile?.subjects?.[0] || 'your favorite subject'}</strong> in 3 bullet points or review 3 flashcards without peeking.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void handleCompleteDailyChallenge()}
                disabled={challengeCompleted}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  challengeCompleted
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500 text-white hover:bg-amber-600'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                {challengeCompleted ? 'Challenge Completed (+30 XP)' : 'Mark Challenge Complete'}
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('exams')}
                className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
              >
                Or take a 5-question AI Quiz →
              </button>
            </div>
          </div>
        </div>

        {/* Quick Notes + Upcoming Deadlines */}
        <div className="lg:col-span-6 space-y-6">
          <QuickNotesWidget />

          <UpcomingDeadlinesWidget />
        </div>
      </section>

      {/* Colorful 3D Universal Learning Suite Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {t.dashboard.quickLaunch}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            11 integrated tools · All persisted
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveSection(card.id)}
                className="card-3d card-3d-interactive text-left rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.gradient} text-white flex items-center justify-center shadow-sm`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className={`font-display text-base font-bold ${card.accentText}`}>
                    {lang === 'bn' ? card.titleBn : card.titleEn}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {card.descEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
      </div>
    </div>
  );
};
