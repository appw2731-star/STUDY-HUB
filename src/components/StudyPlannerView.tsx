import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { formatLocalDateKey } from '../utils/studyEngine';
import type { DayOfWeek, StudyTask, TaskPriority } from '../types/study';

const DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const StudyPlannerView: React.FC = () => {
  const { tasks, profile, saveTask, deleteTask, updateUserProfile } = useStudyHub();
  const [viewMode, setViewMode] = useState<'weekly' | 'tasks' | 'calendar'>('weekly');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Mon');

  // New Task Form
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(profile?.subjects?.[0] ?? 'Mathematics');
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('Mon');
  const [startTime, setStartTime] = useState('17:00');
  const [dueDate, setDueDate] = useState(() => formatLocalDateKey(new Date()));
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [dailyGoal, setDailyGoal] = useState(profile?.dailyGoalMinutes ?? 45);

  const completedCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!title.trim()) {
      setFormError('Please enter a study task title.');
      return;
    }
    await saveTask({
      title: title.trim(),
      subject: subject.trim() || 'General',
      dayOfWeek,
      startTime,
      dueDate,
      priority,
      completed: false,
      reminderEnabled,
    });
    setTitle('');
    setSelectedDay(dayOfWeek);
  };

  const toggleTask = async (task: StudyTask) => {
    await saveTask({
      id: task.id,
      title: task.title,
      subject: task.subject,
      dayOfWeek: task.dayOfWeek,
      startTime: task.startTime,
      dueDate: task.dueDate,
      priority: task.priority,
      completed: !task.completed,
      reminderEnabled: task.reminderEnabled,
    });
  };

  const saveGoal = async () => {
    const safeGoal = Math.max(10, Math.min(360, Number(dailyGoal) || 45));
    setDailyGoal(safeGoal);
    await updateUserProfile({ dailyGoalMinutes: safeGoal });
  };

  // Current month calendar cells
  const calendarDays = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const dayNum = i + 1;
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const count = tasks.filter((t) => t.dueDate === iso).length;
      return { dayNum, iso, count, isToday: dayNum === now.getDate() };
    });
  }, [tasks]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-emerald-700 via-teal-600 to-cyan-600 dark:from-emerald-300 dark:via-teal-300 dark:to-cyan-300 bg-clip-text text-transparent">
            Study Planner & Weekly Timetable
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Structure daily study blocks, manage assignments, set realistic goals, and track completions.
          </p>
        </div>

        <div role="tablist" aria-label="Planner views" className="inline-flex gap-1 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800">
          {[
            { id: 'weekly' as const, label: 'Weekly Timetable' },
            { id: 'tasks' as const, label: `All Tasks (${completedCount}/${tasks.length})` },
            { id: 'calendar' as const, label: 'Calendar' },
          ].map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={viewMode === tab.id}
              type="button"
              onClick={() => setViewMode(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                viewMode === tab.id
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Add Study Block Form + Daily Goal Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleCreateTask}
          className="lg:col-span-8 card-3d rounded-3xl border border-emerald-200/70 dark:border-emerald-900/50 p-6 space-y-4"
        >
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            Add Study Block or Task
          </h2>

          {formError && (
            <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="task-title" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Task / Chapter Title
              </label>
              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Practice 10 Trigonometry Problems"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="task-subject" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Subject
              </label>
              <input
                id="task-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="task-day" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Day
                </label>
                <select
                  id="task-day"
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="task-time" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Start Time
                </label>
                <input
                  id="task-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="task-date" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Due Date
              </label>
              <input
                id="task-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={(e) => setReminderEnabled(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600"
              />
              Enable study reminder
            </label>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
            >
              Add to Planner
            </button>
          </div>
        </form>

        {/* Study Goal Setting Card */}
        <div className="lg:col-span-4 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
              <Target className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-display text-base font-bold">Daily Study Goal</h2>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              Healthy, sustainable daily targets build long-term mastery without burnout.
            </p>
            <div className="mt-4">
              <label htmlFor="goal-minutes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Target Minutes / Day: <span className="font-mono-num">{dailyGoal}m</span>
              </label>
              <input
                id="goal-minutes"
                type="range"
                min={15}
                max={240}
                step={15}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => void saveGoal()}
            className="w-full rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 transition cursor-pointer"
          >
            Update Daily Goal
          </button>
        </div>
      </div>

      {/* Weekly Timetable */}
      {viewMode === 'weekly' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {DAYS.map((d) => {
              const count = tasks.filter((t) => t.dayOfWeek === d).length;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    selectedDay === d
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {d} ({count})
                </button>
              );
            })}
          </div>

          <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
              {selectedDay} Schedule
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {tasks
                .filter((t) => t.dayOfWeek === selectedDay)
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map((task) => (
                  <div key={task.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        aria-label={`Toggle task ${task.title}`}
                        onClick={() => void toggleTask(task)}
                        className="mt-0.5 text-emerald-600 dark:text-emerald-400 cursor-pointer"
                      >
                        {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                      </button>
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold ${task.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                          <span className="inline-flex items-center gap-1 font-mono-num">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {task.startTime || 'Anytime'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{task.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span className={task.priority === 'urgent' ? 'font-semibold text-rose-600 dark:text-rose-400' : ''}>
                            Priority: {task.priority}
                          </span>
                          {task.reminderEnabled && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                <Bell className="w-3 h-3" aria-hidden="true" />
                                Reminder on
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete task ${task.title}`}
                      onClick={() => void deleteTask(task.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              {tasks.filter((t) => t.dayOfWeek === selectedDay).length === 0 && (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                  No study blocks scheduled for {selectedDay}. Add one above to structure your day.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* All Tasks List */}
      {viewMode === 'tasks' && (
        <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {tasks.map((task) => (
              <div key={task.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    aria-label={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
                    onClick={() => void toggleTask(task)}
                    className="text-emerald-600 dark:text-emerald-400 cursor-pointer"
                  >
                    {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                  </button>
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${task.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {task.subject} · {task.dayOfWeek} {task.startTime} · Due {task.dueDate}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Delete task ${task.title}`}
                  onClick={() => void deleteTask(task.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6">
          <div className="flex items-center gap-2 mb-4 text-emerald-700 dark:text-emerald-300">
            <CalendarIcon className="w-5 h-5" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold">
              {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h3>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((d) => (
              <div
                key={d.iso}
                className={`rounded-xl border p-2.5 min-h-[68px] flex flex-col justify-between ${
                  d.isToday
                    ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40'
                    : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60'
                }`}
              >
                <span className="font-mono-num text-xs font-bold text-slate-800 dark:text-slate-200">
                  {d.dayNum}
                </span>
                {d.count > 0 && (
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    {d.count} task{d.count > 1 ? 's' : ''}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
