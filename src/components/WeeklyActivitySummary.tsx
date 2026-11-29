import React, { useMemo } from 'react';
import { BarChart3, Clock, Target, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStudyHub } from '../context/StudyHubContext';
import { buildWeeklyActivitySummary, type WeeklyActivityDay } from '../utils/studyEngine';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: WeeklyActivityDay }>;
  lang: 'en' | 'bn';
  dailyGoalMinutes: number;
}

const WeeklyTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  lang,
  dailyGoalMinutes,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3.5 py-2.5 shadow-lg text-xs">
      <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
        <span>{item.dayLabel}</span>
        <span className="text-slate-400 dark:text-slate-500">·</span>
        <span className="text-slate-500 dark:text-slate-400 font-normal">{item.shortDate}</span>
        {item.isToday && (
          <span className="ml-1 text-[10px] font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            {lang === 'bn' ? 'আজ' : 'Today'}
          </span>
        )}
      </p>
      <div className="mt-1.5 flex items-baseline gap-2">
        <span className="font-mono-num text-base font-bold text-slate-900 dark:text-white">
          {item.minutes} {lang === 'bn' ? 'মি.' : 'min'}
        </span>
        <span className="text-slate-500 dark:text-slate-400 font-mono-num">
          / {dailyGoalMinutes}m {lang === 'bn' ? 'লক্ষ্য' : 'goal'}
        </span>
      </div>
      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
        {item.goalMet
          ? lang === 'bn'
            ? 'দৈনিক লক্ষ্য পূরণ হয়েছে'
            : 'Daily study goal reached'
          : item.actionsCount > 0
            ? lang === 'bn'
              ? `${item.actionsCount}টি স্টাডি কার্যক্রম সম্পন্ন`
              : `${item.actionsCount} study ${item.actionsCount === 1 ? 'activity' : 'activities'} logged`
            : lang === 'bn'
              ? 'কোনো স্টাডি লগ করা হয়নি'
              : 'No study minutes logged'}
      </p>
    </div>
  );
};

export interface WeeklyActivitySummaryProps {
  className?: string;
}

/**
 * WeeklyActivitySummary renders a responsive Recharts bar chart visualizing daily study
 * minutes over the past 7 days, synced live with Firestore activity logs and focus sessions.
 */
export const WeeklyActivitySummary: React.FC<WeeklyActivitySummaryProps> = ({ className = '' }) => {
  const { profile, activityLogs, focusSessions, setActiveSection } = useStudyHub();

  const lang = profile?.language ?? 'en';
  const isDark = profile?.theme === 'dark';
  const dailyGoalMinutes = profile?.dailyGoalMinutes ?? 45;

  const summary = useMemo(
    () => buildWeeklyActivitySummary(activityLogs, focusSessions, dailyGoalMinutes),
    [activityLogs, focusSessions, dailyGoalMinutes]
  );

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const goalLineColor = isDark ? '#34D399' : '#059669';

  const maxMinutes = Math.max(
    summary.dailyGoalMinutes + 10,
    ...summary.days.map((d) => d.minutes + 10)
  );
  const yMax = Math.ceil(maxMinutes / 15) * 15;

  const getBarFill = (day: WeeklyActivityDay): string => {
    if (day.minutes <= 0) return isDark ? '#1E293B' : '#E2E8F0';
    if (day.isToday) return isDark ? '#818CF8' : '#4F46E5';
    if (day.goalMet) return isDark ? '#34D399' : '#10B981';
    return isDark ? '#38BDF8' : '#0EA5E9';
  };

  return (
    <section
      aria-label={lang === 'bn' ? 'সাপ্তাহিক অধ্যয়নের সারসংক্ষেপ' : 'Weekly Activity Summary'}
      data-testid="weekly-activity-summary"
      className={`card-3d rounded-3xl border border-slate-200/85 dark:border-slate-800 p-5 sm:p-6 ${className}`}
    >
      {/* Header + Key Weekly Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white flex items-center justify-center shadow-sm shrink-0">
            <BarChart3 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
              {lang === 'bn' ? 'সাপ্তাহিক অধ্যয়নের সারসংক্ষেপ' : 'Weekly Activity Summary'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {lang === 'bn'
                ? 'গত ৭ দিনে প্রতিদিন পড়াশোনায় ব্যয় করা মোট সময় (মিনিট)'
                : 'Study time spent each day over the past 7 days'}
            </p>
          </div>
        </div>

        {/* Weekly Stats Strip */}
        <div className="flex flex-wrap items-center gap-5 sm:gap-6">
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-indigo-500" aria-hidden="true" />
              {lang === 'bn' ? '৭ দিনের মোট' : '7-Day Total'}
            </p>
            <p
              data-testid="weekly-total-minutes"
              className="mt-0.5 font-mono-num text-lg font-bold text-slate-900 dark:text-white"
            >
              {summary.totalMinutes} {lang === 'bn' ? 'মি.' : 'min'}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
              {lang === 'bn' ? 'দৈনিক গড়' : 'Daily Avg'}
            </p>
            <p
              data-testid="weekly-avg-minutes"
              className="mt-0.5 font-mono-num text-lg font-bold text-slate-900 dark:text-white"
            >
              {summary.averageMinutes} {lang === 'bn' ? 'মি.' : 'min'}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
              {lang === 'bn' ? 'লক্ষ্য পূরণ' : 'Goals Hit'}
            </p>
            <p className="mt-0.5 font-mono-num text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {summary.goalMetDays}/7 {lang === 'bn' ? 'দিন' : 'days'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveSection('progress')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap cursor-pointer ml-auto lg:ml-0"
          >
            {lang === 'bn' ? 'সম্পূর্ণ বিশ্লেষণ →' : 'Full Analytics →'}
          </button>
        </div>
      </div>

      {/* Recharts 7-Day Bar Chart */}
      <div className="mt-5">
        <div
          data-testid="weekly-activity-chart"
          className="h-56 sm:h-64 w-full"
          role="img"
          aria-label={`Weekly study time bar chart totaling ${summary.totalMinutes} minutes over the past 7 days`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={summary.days}
              margin={{ top: 14, right: 12, left: -12, bottom: 2 }}
              barCategoryGap="24%"
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="dayLabel"
                tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, yMax]}
                tick={{ fill: axisColor, fontSize: 11 }}
                tickFormatter={(val: number) => `${val}m`}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(99, 102, 241, 0.06)' }}
                content={
                  <WeeklyTooltip lang={lang} dailyGoalMinutes={summary.dailyGoalMinutes} />
                }
              />
              <ReferenceLine
                y={summary.dailyGoalMinutes}
                stroke={goalLineColor}
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: lang === 'bn' ? `লক্ষ্য ${summary.dailyGoalMinutes}মি.` : `Goal ${summary.dailyGoalMinutes}m`,
                  position: 'insideTopRight',
                  fill: goalLineColor,
                  fontSize: 11,
                  fontWeight: 600,
                }}
              />
              <Bar
                dataKey="minutes"
                name={lang === 'bn' ? 'মিনিট' : 'Study Minutes'}
                radius={[8, 8, 2, 2]}
                maxBarSize={44}
              >
                {summary.days.map((entry) => (
                  <Cell key={entry.dateKey} fill={getBarFill(entry)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Clean Chart Legend & Peak Day Callout */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600 dark:bg-indigo-400" aria-hidden="true" />
              {lang === 'bn' ? 'আজ' : 'Today'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 dark:bg-emerald-400" aria-hidden="true" />
              {lang === 'bn' ? 'লক্ষ্য পূরণ' : 'Goal Met'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 dark:bg-sky-400" aria-hidden="true" />
              {lang === 'bn' ? 'অধ্যয়ন' : 'Study Session'}
            </span>
          </div>

          <div className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
            {summary.bestDay ? (
              <span>
                {lang === 'bn'
                  ? `সর্বোচ্চ দিন: ${summary.bestDay.dayLabel} (${summary.bestDay.minutes} মি.)`
                  : `Peak Day: ${summary.bestDay.dayLabel} (${summary.bestDay.minutes} min)`}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection('focus')}
                className="font-sans font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                {lang === 'bn'
                  ? 'প্রথম ফোকাস সেশন শুরু করুন →'
                  : 'Start your first Focus session to populate this chart →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
