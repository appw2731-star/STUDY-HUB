import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { formatTimer } from '../utils/studyEngine';

interface GeneratedMcq {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  subtopic: string;
}

interface GeneratedShort {
  question: string;
  modelAnswer: string;
  subtopic: string;
}

interface ActiveQuiz {
  title: string;
  subject: string;
  mcqs: GeneratedMcq[];
  shortQuestions: GeneratedShort[];
}

export const QuizExamsView: React.FC = () => {
  const { profile, quizzes, recordQuizResult } = useStudyHub();
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState(profile?.subjects?.[0] ?? 'Physics');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [count, setCount] = useState(5);
  const [timedMinutes, setTimedMinutes] = useState(10);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [shortAnswers, setShortAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!activeQuiz || submitted || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          void submitQuiz();
          return 0;
        }
        return prev - 1;
      });
      setElapsedSec((e) => e + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeQuiz, submitted, secondsLeft]);

  const generateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || loading) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          subject,
          difficulty,
          count,
          language: profile?.language ?? 'en',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate quiz.');
      setActiveQuiz({
        title: data.title || `${subject}: ${topic.trim()}`,
        subject,
        mcqs: Array.isArray(data.mcqs) ? data.mcqs : [],
        shortQuestions: Array.isArray(data.shortQuestions) ? data.shortQuestions : [],
      });
      setAnswers({});
      setShortAnswers({});
      setSubmitted(false);
      setSecondsLeft(timedMinutes * 60);
      setElapsedSec(0);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Quiz generation failed.');
    } finally {
      setLoading(false);
    }
  };

  const submitQuiz = async () => {
    if (!activeQuiz || submitted) return;
    setSubmitted(true);
    let score = 0;
    const weakSet = new Set<string>();

    activeQuiz.mcqs.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) {
        score += 1;
      } else if (q.subtopic) {
        weakSet.add(q.subtopic);
      }
    });

    await recordQuizResult({
      title: activeQuiz.title,
      subject: activeQuiz.subject,
      score,
      total: Math.max(1, activeQuiz.mcqs.length),
      durationSec: elapsedSec,
      weakTopics: Array.from(weakSet),
    });
  };

  const correctCount = activeQuiz
    ? activeQuiz.mcqs.reduce((acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0), 0)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-rose-600 dark:from-orange-300 dark:via-amber-300 dark:to-rose-300 bg-clip-text text-transparent">
          AI Quiz Maker & Timed Exam Room
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Generate custom chapter tests with MCQs, short-answer prompts, automatic grading, and weak-topic tracking.
        </p>
      </div>

      {/* Generator Form */}
      {!activeQuiz && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={generateQuiz}
            className="lg:col-span-7 card-3d rounded-3xl border border-orange-200/80 dark:border-orange-900/50 p-6 space-y-5"
          >
            <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold">Configure Practice Exam</h2>
            </div>

            <div>
              <label htmlFor="quiz-topic" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Chapter or Topic
              </label>
              <input
                id="quiz-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
                placeholder="e.g., Laws of Motion, Surah Al-Baqarah Themes, SQL Joins, Derivatives"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="quiz-subject" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Subject
                </label>
                <input
                  id="quiz-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="quiz-difficulty" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Difficulty
                </label>
                <select
                  id="quiz-difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm"
                >
                  <option value="easy">Foundational (Easy)</option>
                  <option value="medium">Standard Exam (Medium)</option>
                  <option value="hard">Olympiad / Advanced (Hard)</option>
                </select>
              </div>

              <div>
                <label htmlFor="quiz-count" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  MCQ Questions
                </label>
                <select
                  id="quiz-count"
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm"
                >
                  {[3, 5, 8, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} MCQs + 2 Short Questions
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="quiz-timer" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Exam Time Limit
                </label>
                <select
                  id="quiz-timer"
                  value={timedMinutes}
                  onChange={(e) => setTimedMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm"
                >
                  {[5, 10, 15, 30].map((m) => (
                    <option key={m} value={m}>
                      {m} Minutes
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {errorMsg && (
              <div role="alert" className="flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 p-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 px-5 py-3 text-sm font-semibold text-white shadow-md hover:brightness-110 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Generating Timed Exam...' : 'Start AI Timed Exam'}
            </button>
          </form>

          {/* Past Results */}
          <div className="lg:col-span-5 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Recent Exam History ({quizzes.length})
            </h2>
            {quizzes.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
                {quizzes.map((q) => {
                  const pct = Math.round((q.score / Math.max(1, q.total)) * 100);
                  return (
                    <div key={q.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{q.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {q.subject} · {Math.max(1, Math.round(q.durationSec / 60))}m
                        </p>
                      </div>
                      <span className={`font-mono-num text-sm font-bold ${pct >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-orange-600 dark:text-orange-400'}`}>
                        {q.score}/{q.total} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Complete your first AI exam to unlock accuracy scores, XP bonuses, and automatic weak-topic lists.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Active Timed Exam */}
      {activeQuiz && (
        <div className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                {activeQuiz.subject}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {activeQuiz.title}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/50 px-3.5 py-2 font-mono-num text-sm font-bold text-orange-700 dark:text-orange-300">
                <Clock className="w-4 h-4" aria-hidden="true" />
                {formatTimer(secondsLeft)}
              </div>
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                New Exam
              </button>
            </div>
          </div>

          {submitted && (
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Exam Graded & Saved</p>
                <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Score: {correctCount} / {activeQuiz.mcqs.length} ({Math.round((correctCount / Math.max(1, activeQuiz.mcqs.length)) * 100)}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                Create Another Quiz
              </button>
            </div>
          )}

          {/* MCQs */}
          <div className="space-y-6">
            {activeQuiz.mcqs.map((q, qIdx) => {
              const chosen = answers[qIdx];
              return (
                <div key={qIdx} className="space-y-3 pb-5 border-b border-slate-100 dark:border-slate-800 last:border-b-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oIdx) => {
                      const isPicked = chosen === oIdx;
                      const isCorrect = oIdx === q.correctIndex;
                      let stateStyle = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-orange-400';
                      if (submitted) {
                        if (isCorrect) stateStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200';
                        else if (isPicked && !isCorrect) stateStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                      } else if (isPicked) {
                        stateStyle = 'border-orange-500 bg-orange-50 dark:bg-orange-950/40 ring-2 ring-orange-500/20';
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          className={`text-left rounded-xl border px-4 py-2.5 text-sm transition flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${stateStyle}`}
                        >
                          <span>{opt}</span>
                          {submitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {submitted && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/70 rounded-xl p-3">
                      <strong className="text-slate-900 dark:text-white">Explanation ({q.subtopic}):</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Short-Answer Conceptual Section */}
          {activeQuiz.shortQuestions.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Short-Answer Conceptual Questions
              </h3>
              {activeQuiz.shortQuestions.map((sq, idx) => (
                <div key={idx} className="space-y-2">
                  <label htmlFor={`sq-${idx}`} className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Q{idx + 1}. {sq.question}
                  </label>
                  <textarea
                    id={`sq-${idx}`}
                    rows={2}
                    disabled={submitted}
                    value={shortAnswers[idx] ?? ''}
                    onChange={(e) => setShortAnswers((p) => ({ ...p, [idx]: e.target.value }))}
                    placeholder="Write your concise explanation..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm"
                  />
                  {submitted && (
                    <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 p-3 text-xs text-slate-700 dark:text-slate-200">
                      <strong>Model Answer:</strong> {sq.modelAnswer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!submitted && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void submitQuiz()}
                className="rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-700 transition cursor-pointer"
              >
                Submit & Auto-Grade Exam
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
