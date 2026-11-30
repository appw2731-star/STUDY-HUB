import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Layers,
  Loader2,
  Sparkles,
  WifiOff,
  FileText,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { useOnlineStatus } from './PWAControls';

interface GeneratedFlashcard {
  front: string;
  back: string;
}

interface GeneratedMcq {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface SummarizeResult {
  summary: string;
  keyPoints: string[];
  flashcards: GeneratedFlashcard[];
  mcqs: GeneratedMcq[];
}

interface Props {
  subject: string;
  aiLang: 'en' | 'bn';
}

export const AISummarizeQuizPanel: React.FC<Props> = ({ subject, aiLang }) => {
  const { saveFlashcard, awardXP } = useStudyHub();
  const isOnline = useOnlineStatus();

  const [notesInput, setNotesInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SummarizeResult | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [savedCardsMsg, setSavedCardsMsg] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOnline) return;
    const trimmed = notesInput.trim();
    if (trimmed.length < 20 || loading) {
      setError(
        aiLang === 'bn'
          ? 'অনুগ্রহ করে অন্তত ২০ অক্ষরের স্টাডি নোট পেস্ট করুন।'
          : 'Please paste at least 20 characters of study notes.'
      );
      return;
    }

    setError(null);
    setSavedCardsMsg(null);
    setSelectedAnswers({});
    setLoading(true);
    try {
      const res = await fetch('/api/ai/summarize-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: trimmed,
          subject,
          mode: 'both',
          language: aiLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate summary & quiz right now.');
      }
      setResult({
        summary: data.summary || '',
        keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
        flashcards: Array.isArray(data.flashcards) ? data.flashcards.slice(0, 5) : [],
        mcqs: Array.isArray(data.mcqs) ? data.mcqs.slice(0, 5) : [],
      });
      void awardXP(20, 3);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach AI Summarize & Quiz Maker.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAllFlashcards = async () => {
    if (!result || result.flashcards.length === 0) return;
    const deckName = `${subject} — AI Summary`;
    for (const card of result.flashcards) {
      await saveFlashcard({
        deck: deckName,
        subject,
        front: card.front,
        back: card.back,
        easeFactor: 2.5,
        intervalDays: 0,
        repetitions: 0,
        nextReviewAt: Date.now(),
        important: false,
      });
    }
    setSavedCardsMsg(
      aiLang === 'bn'
        ? `${result.flashcards.length}টি ফ্ল্যাশকার্ড আপনার অফলাইন ডেকে সংরক্ষিত হয়েছে!`
        : `Saved ${result.flashcards.length} flashcards directly into your offline SM-2 deck!`
    );
  };

  return (
    <div
      data-testid="ai-summarize-quiz-panel"
      className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500 dark:text-cyan-400" aria-hidden="true" />
            {aiLang === 'bn' ? 'এআই সামারাইজ ও কুইজ মেকার' : 'AI Summarize & Quiz Maker'}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {aiLang === 'bn'
              ? 'যেকোনো লেকচার নোট বা অধ্যায় পেস্ট করুন — তাৎক্ষণিক সারসংক্ষেপ, ৫টি ফ্ল্যাশকার্ড ও ৫টি এমসিকিউ তৈরি হবে।'
              : 'Paste lecture notes or textbook excerpts to generate a crisp summary, 5 SM-2 flashcards, and 5 interactive MCQs.'}
          </p>
        </div>
      </div>

      {/* Graceful Offline Notice */}
      {!isOnline && (
        <div
          role="status"
          data-testid="ai-offline-notice"
          className="rounded-2xl border border-amber-300/80 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 p-4 flex items-start gap-3"
        >
          <WifiOff className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
              {aiLang === 'bn' ? 'অফলাইনে অনুপলব্ধ (Unavailable offline)' : 'Unavailable offline'}
            </p>
            <p className="text-xs text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
              {aiLang === 'bn'
                ? 'এআই সামারাইজ ও কুইজ মেকার ব্যবহার করতে ইন্টারনেট সংযোগ প্রয়োজন। অনলাইন হলেই আবার চেষ্টা করুন—আপনার সব নোট, ফ্ল্যাশকার্ড ও ফোকাস টাইমার অফলাইনে পুরোপুরি চালু আছে।'
                : 'AI Summarize & Quiz Maker requires an internet connection to reach the server. Reconnect to generate new summaries—your notes, SM-2 flashcards, and focus timer continue working 100% offline.'}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={(e) => void handleGenerate(e)} className="space-y-4">
        <div>
          <label
            htmlFor="ai-summarize-notes-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            {aiLang === 'bn' ? 'আপনার স্টাডি নোট এখানে পেস্ট করুন' : 'Paste Your Study Notes'}
          </label>
          <textarea
            id="ai-summarize-notes-input"
            rows={5}
            value={notesInput}
            onChange={(e) => setNotesInput(e.target.value)}
            disabled={!isOnline || loading}
            placeholder={
              aiLang === 'bn'
                ? 'উদাহরণ: তাপগতিবিদ্যার প্রথম সূত্র অনুযায়ী শক্তি সৃষ্টি বা ধ্বংস করা যায় না, কেবল এক রূপ থেকে অন্য রূপে রূপান্তরিত হয়...'
                : 'Example: Paste a paragraph on Thermodynamics, Ohm’s Law, Photosynthesis, or Power Plant Cycles...'
            }
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {aiLang === 'bn'
              ? `বিষয়: ${subject} · ৫টি ফ্ল্যাশকার্ড + ৫টি MCQ`
              : `Subject: ${subject} · Generates 5 Flashcards + 5 MCQs`}
          </span>

          <button
            type="submit"
            disabled={!isOnline || loading || notesInput.trim().length < 20}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 disabled:opacity-50 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition cursor-pointer whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                {aiLang === 'bn' ? 'তৈরি হচ্ছে…' : 'Generating…'}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                {aiLang === 'bn' ? 'সামারি, ৫ ফ্ল্যাশকার্ড ও ৫ কুইজ বানান' : 'Generate Summary, 5 Cards & 5 MCQs'}
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-4 py-3 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="space-y-6 pt-2 border-t border-slate-200/70 dark:border-slate-800">
          {/* Summary + Key Points */}
          <div className="rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900/60 p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-2">
              <FileText className="w-4 h-4" aria-hidden="true" />
              {aiLang === 'bn' ? 'সারসংক্ষেপ' : 'Note Summary'}
            </h3>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {result.summary}
            </p>
            {result.keyPoints.length > 0 && (
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-5">
                {result.keyPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            )}
          </div>

          {/* 5 Generated Flashcards */}
          {result.flashcards.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-violet-500" aria-hidden="true" />
                  {aiLang === 'bn' ? '৫টি তৈরি ফ্ল্যাশকার্ড' : '5 Generated Flashcards'}
                </h3>
                <button
                  type="button"
                  onClick={() => void handleSaveAllFlashcards()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {aiLang === 'bn' ? 'সবগুলো ফ্ল্যাশকার্ডে সেভ করুন' : 'Save All 5 to SM-2 Deck'}
                </button>
              </div>

              {savedCardsMsg && (
                <p role="status" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {savedCardsMsg}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.flashcards.map((card, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4 space-y-2"
                  >
                    <p className="text-xs font-bold text-violet-700 dark:text-violet-300">
                      Q{idx + 1}: {card.front}
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {card.back}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5 Interactive MCQs */}
          {result.mcqs.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {aiLang === 'bn' ? '৫টি ইন্টারেক্টিভ এমসিকিউ কুইজ' : '5 Interactive MCQs'}
              </h3>
              <div className="space-y-4">
                {result.mcqs.map((mcq, qIdx) => {
                  const chosen = selectedAnswers[qIdx];
                  const answered = typeof chosen === 'number';
                  return (
                    <div
                      key={qIdx}
                      className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4 space-y-3"
                    >
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {qIdx + 1}. {mcq.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {mcq.options.map((opt, optIdx) => {
                          const isCorrect = optIdx === mcq.correctIndex;
                          const isSelected = chosen === optIdx;
                          let style =
                            'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                          if (answered) {
                            if (isCorrect) {
                              style =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 font-semibold';
                            } else if (isSelected) {
                              style =
                                'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200';
                            }
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                              }
                              className={`text-left rounded-xl border px-3 py-2 text-xs transition cursor-pointer ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800/70 rounded-xl px-3 py-2">
                          <strong className="text-indigo-600 dark:text-cyan-400">
                            {aiLang === 'bn' ? 'ব্যাখ্যা:' : 'Explanation:'}
                          </strong>{' '}
                          {mcq.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
