import React, { useMemo } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  GraduationCap,
  Layers,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStudyHub } from '../context/StudyHubContext';
import {
  calculateStudyMinutes,
  calculateXPProgress,
  computeWeakTopics,
  evaluateBadges,
} from '../utils/studyEngine';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const ProgressView: React.FC = () => {
  const {
    profile,
    notes,
    flashcards,
    quizzes,
    focusSessions,
    tasks,
    setActiveSection,
  } = useStudyHub();

  const lang = profile?.language ?? 'en';
  const isDark = profile?.theme === 'dark';

  const xpInfo = useMemo(() => calculateXPProgress(profile?.xp ?? 0), [profile?.xp]);
  const totalFocusMinutes = useMemo(() => calculateStudyMinutes(focusSessions), [focusSessions]);
  const reviewedCardsCount = useMemo(
    () => flashcards.filter((c) => c.repetitions > 0).length,
    [flashcards]
  );
  const completedTasksCount = useMemo(
    () => tasks.filter((t) => t.completed).length,
    [tasks]
  );

  const badges = useMemo(
    () =>
      evaluateBadges({
        notesCount: notes.length,
        flashcardsReviewed: reviewedCardsCount,
        quizzesCompleted: quizzes.length,
        focusMinutes: totalFocusMinutes + (profile?.todayMinutes ?? 0),
        streakDays: profile?.streakDays ?? 0,
      }),
    [notes.length, reviewedCardsCount, quizzes.length, totalFocusMinutes, profile?.todayMinutes, profile?.streakDays]
  );

  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
  const weakTopics = useMemo(() => computeWeakTopics(quizzes), [quizzes]);

  const dailyGoalMin = Math.max(10, profile?.dailyGoalMinutes ?? 45);
  const todayMin = profile?.todayMinutes ?? 0;
  const dailyPercent = Math.min(100, Math.round((todayMin / dailyGoalMin) * 100));

  // Build real 7-day activity series from focusSessions, notes, and quizzes
  const weeklyData = useMemo(() => {
    const days: { key: string; label: string; minutes: number; actions: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ key, label: DAY_LABELS[d.getDay()], minutes: 0, actions: 0 });
    }
    const byKey = new Map(days.map((d) => [d.key, d]));

    focusSessions.forEach((s) => {
      if (s.mode === 'break') return;
      const bucket = byKey.get(s.createdAt.slice(0, 10));
      if (bucket) {
        bucket.minutes += s.durationMin;
        bucket.actions += 1;
      }
    });
    notes.forEach((n) => {
      const bucket = byKey.get(n.updatedAt.slice(0, 10));
      if (bucket) bucket.actions += 1;
    });
    quizzes.forEach((q) => {
      const bucket = byKey.get(q.createdAt.slice(0, 10));
      if (bucket) {
        bucket.minutes += Math.max(2, Math.round(q.durationSec / 60));
        bucket.actions += 1;
      }
    });

    // Reflect today's logged study minutes in today's bucket if no focus session recorded yet
    const todayBucket = days[days.length - 1];
    if (todayBucket && todayBucket.minutes === 0 && todayMin > 0) {
      todayBucket.minutes = todayMin;
    }

    return days;
  }, [focusSessions, notes, quizzes, todayMin]);

  // Quiz performance trend (chronological)
  const quizTrendData = useMemo(() => {
    return [...quizzes]
      .reverse()
      .slice(-8)
      .map((q, idx) => ({
        name: q.title.length > 14 ? `${q.title.slice(0, 14)}…` : q.title || `Quiz ${idx + 1}`,
        accuracy: Math.round((q.score / Math.max(1, q.total)) * 100),
        subject: q.subject,
      }));
  }, [quizzes]);

  const avgQuizAccuracy = useMemo(() => {
    if (quizzes.length === 0) return null;
    const totalPct = quizzes.reduce((acc, q) => acc + (q.score / Math.max(1, q.total)) * 100, 0);
    return Math.round(totalPct / quizzes.length);
  }, [quizzes]);

  const milestones = [
    {
      id: 'ms_goal',
      title: lang === 'bn' ? 'দৈনিক ভারসাম্যপূর্ণ লক্ষ্য পূরণ' : 'Complete Daily Balanced Goal',
      detail: `${todayMin} / ${dailyGoalMin} min`,
      done: dailyPercent >= 100,
      actionLabel: lang === 'bn' ? 'ফোকাস জোন' : 'Open Focus Zone',
      target: 'focus' as const,
    },
    {
      id: 'ms_notes',
      title: lang === 'bn' ? '৩টি স্মার্ট নোট তৈরি করুন' : 'Organize 3 Smart Notes',
      detail: `${notes.length} / 3 notes`,
      done: notes.length >= 3,
      actionLabel: lang === 'bn' ? 'নোটস খুলুন' : 'Open Notes',
      target: 'notes' as const,
    },
    {
      id: 'ms_quiz',
      title: lang === 'bn' ? 'প্রথম এআই কুইজ সম্পন্ন করুন' : 'Finish a Timed Practice Quiz',
      detail: `${quizzes.length} completed`,
      done: quizzes.length >= 1,
      actionLabel: lang === 'bn' ? 'কুইজ দিন' : 'Take Quiz',
      target: 'exams' as const,
    },
    {
      id: 'ms_cards',
      title: lang === 'bn' ? 'ফ্ল্যাশকার্ড রিভিশন অভ্যাস' : 'Review 5 Spaced-Repetition Cards',
      detail: `${reviewedCardsCount} / 5 reviewed`,
      done: reviewedCardsCount >= 5,
      actionLabel: lang === 'bn' ? 'ফ্ল্যাশকার্ড' : 'Review Cards',
      target: 'flashcards' as const,
    },
  ];

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: '12px',
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      {/* Golden Yellow Accent Header */}
      <section className="card-3d rounded-3xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/50 p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-amber-400/15 dark:bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {lang === 'bn' ? 'অগ্রগতি ও অর্জন' : 'Progress & Mastery'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-600 via-yellow-600 to-orange-500 dark:from-amber-300 dark:via-yellow-300 dark:to-orange-300 bg-clip-text text-transparent">
              {lang === 'bn'
                ? `লেভেল ${xpInfo.level} · ${xpInfo.title}`
                : `Level ${xpInfo.level} · ${xpInfo.title}`}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {lang === 'bn'
                ? 'ধারাবাহিক এবং ভারসাম্যপূর্ণ শেখাই দীর্ঘমেয়াদী সাফল্য আনে—অতিরিক্ত স্ক্রিন টাইম নয়, বরং নিয়মিত মনোযোগী অনুশীলন এখানে পুরস্কৃত হয়।'
                : 'STUDY HUB rewards steady, healthy learning habits—active recall, focused sessions, and thoughtful reflection over marathon screen time.'}
            </p>
          </div>

          {/* XP Ring / Level Meter */}
          <div className="w-full lg:w-72 rounded-2xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-900/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" aria-hidden="true" />
                {lang === 'bn' ? 'লার্নিং এক্সপি' : 'Learning XP'}
              </span>
              <span className="font-mono-num text-amber-900 dark:text-amber-200">
                {profile?.xp ?? 0} XP
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-amber-200/70 dark:bg-amber-950 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
                style={{ width: `${xpInfo.progressPercent}%` }}
              />
            </div>
            <p className="text-xs text-amber-900/80 dark:text-amber-300/90 flex items-center justify-between font-mono-num">
              <span>{xpInfo.currentLevelXp} / {xpInfo.nextLevelXp} XP</span>
              <span>Level {xpInfo.level + 1}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Core Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'স্টাডি স্ট্রিক' : 'Study Streak'}
            </span>
            <Flame className="w-4 h-4 text-orange-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold font-mono-num text-slate-900 dark:text-white">
            {profile?.streakDays ?? 0} {lang === 'bn' ? 'দিন' : 'days'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'দৈনিক নিয়মিত অনুশীলন' : 'Consistent daily rhythm'}
          </p>
        </div>

        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'আজকের লক্ষ্য' : "Today's Goal"}
            </span>
            <Target className="w-4 h-4 text-emerald-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold font-mono-num text-slate-900 dark:text-white">
            {dailyPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
            {todayMin} / {dailyGoalMin} min
          </p>
        </div>

        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'কুইজ নির্ভুলতা' : 'Quiz Accuracy'}
            </span>
            <GraduationCap className="w-4 h-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold font-mono-num text-slate-900 dark:text-white">
            {avgQuizAccuracy !== null ? `${avgQuizAccuracy}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
            {quizzes.length} {lang === 'bn' ? 'টি কুইজ সম্পন্ন' : 'exams completed'}
          </p>
        </div>

        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'অর্জিত ব্যাজ' : 'Badges Unlocked'}
            </span>
            <Award className="w-4 h-4 text-yellow-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold font-mono-num text-slate-900 dark:text-white">
            {unlockedBadgesCount} / {badges.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
            {completedTasksCount} tasks · {notes.length} notes
          </p>
        </div>
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Study Activity Bar Chart */}
        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Timer className="w-4 h-4 text-amber-500" aria-hidden="true" />
                {lang === 'bn' ? 'সাপ্তাহিক পড়াশোনার সময়' : 'Weekly Study Activity'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {lang === 'bn' ? 'গত ৭ দিনের মনোযোগী মিনিট' : 'Focused minutes logged over the last 7 days'}
              </p>
            </div>
            <span className="text-xs font-mono-num font-semibold text-amber-700 dark:text-amber-300">
              {weeklyData.reduce((s, d) => s + d.minutes, 0)} min
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="minutes" name="Minutes" fill="#F59E0B" radius={[8, 8, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quiz Performance Trend */}
        <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-orange-500" aria-hidden="true" />
                {lang === 'bn' ? 'কুইজ ও পরীক্ষার পারফরম্যান্স' : 'Quiz Performance Trend'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {lang === 'bn' ? 'সাম্প্রতিক পরীক্ষার শতকরা নম্বর' : 'Accuracy percentage across recent practice exams'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('exams')}
              className="text-xs font-semibold text-amber-700 dark:text-amber-300 hover:underline whitespace-nowrap cursor-pointer"
            >
              {lang === 'bn' ? 'নতুন কুইজ' : 'New Quiz'}
            </button>
          </div>
          {quizTrendData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center px-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700">
              <GraduationCap className="w-8 h-8 text-amber-500 mb-2" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {lang === 'bn' ? 'এখনো কোনো কুইজ সম্পন্ন হয়নি' : 'No quiz scores recorded yet'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                {lang === 'bn'
                  ? 'এআই কুইজ মেকার দিয়ে একটি পরীক্ষা দিলে এখানে আপনার অগ্রগতির গ্রাফ দেখা যাবে।'
                  : 'Complete a timed test in Exams & Quiz to track accuracy growth and identify weak topics.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveSection('exams')}
                className="mt-4 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold transition cursor-pointer whitespace-nowrap"
              >
                {lang === 'bn' ? 'কুইজ শুরু করুন' : 'Start a Practice Quiz'}
              </button>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={quizTrendData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    name="Accuracy %"
                    stroke="#EA580C"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#F59E0B', strokeWidth: 2, stroke: '#FFFFFF' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Achievement Badges & Milestones */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Badges */}
        <div className="lg:col-span-7 card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" aria-hidden="true" />
              {lang === 'bn' ? 'অর্জনের ব্যাজসমূহ' : 'Achievement Badges'}
            </h2>
            <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
              {unlockedBadgesCount} of {badges.length} unlocked
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 transition ${
                  badge.unlocked
                    ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70'
                    : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 opacity-75'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      badge.unlocked
                        ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Award className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {badge.name}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                      {badge.description}
                    </p>
                    <p
                      className={`mt-1.5 text-[11px] font-semibold ${
                        badge.unlocked
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {badge.unlocked ? 'Unlocked' : 'In Progress'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Milestones & Weak Topic Revision */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
              {lang === 'bn' ? 'শেখার মাইলস্টোন' : 'Learning Milestones'}
            </h2>
            <div className="space-y-3">
              {milestones.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {m.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                      {m.detail} · {m.done ? 'Completed' : 'Active'}
                    </p>
                  </div>
                  {m.done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveSection(m.target)}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {m.actionLabel}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {weakTopics.length > 0 && (
            <div className="card-3d rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-orange-500" aria-hidden="true" />
                  {lang === 'bn' ? 'রিভিশন প্রয়োজন এমন টপিক' : 'Topics Ready for Revision'}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveSection('flashcards')}
                  className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap cursor-pointer"
                >
                  Smart Revision
                </button>
              </div>
              <ul className="space-y-2">
                {weakTopics.slice(0, 4).map((wt) => (
                  <li
                    key={`${wt.subject}-${wt.topic}`}
                    className="flex items-center justify-between text-xs py-1.5 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {wt.topic} · <span className="text-slate-500 dark:text-slate-400">{wt.subject}</span>
                    </span>
                    <span className="font-mono-num text-orange-600 dark:text-orange-400 shrink-0 ml-2">
                      {wt.misses}x
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {weakTopics.length === 0 && (
            <div className="card-3d rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50/70 dark:from-amber-950/30 dark:to-orange-950/20 border border-amber-200/80 dark:border-amber-900/50 p-5">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {lang === 'bn' ? 'স্বাস্থ্যকর শেখার অভ্যাস' : 'Healthy Study Philosophy'}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {lang === 'bn'
                      ? 'প্রতি ২৫ মিনিট মনোযোগী পড়াশোনার পর ৫ মিনিট বিরতি নিন। নিয়মিত ছোট সেশন আপনার স্মৃতিশক্তি আরও শক্তিশালী করে।'
                      : 'Take a 5-minute break after every 25-minute Focus Zone session. Steady daily progress beats exhausting cram sessions.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
