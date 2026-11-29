import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Brain,
  CalendarClock,
  Loader2,
  Plus,
  RotateCw,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { calculateNextReview, computeWeakTopics } from '../utils/studyEngine';

export const FlashcardsRevisionView: React.FC = () => {
  const { flashcards, quizzes, profile, saveFlashcard, deleteFlashcard, awardXP } = useStudyHub();
  const [subTab, setSubTab] = useState<'review' | 'create' | 'revision'>('review');
  const [selectedDeck, setSelectedDeck] = useState<string>('All');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Manual Creation
  const [deck, setDeck] = useState('Physics Core');
  const [subject, setSubject] = useState(profile?.subjects?.[0] ?? 'Physics');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [important, setImportant] = useState(false);

  // AI Generation
  const [aiTopic, setAiTopic] = useState('');
  const [aiCount, setAiCount] = useState(5);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const decks = useMemo(() => {
    const set = new Set<string>(['All']);
    flashcards.forEach((c) => set.add(c.deck));
    return Array.from(set);
  }, [flashcards]);

  const deckCards = useMemo(() => {
    return flashcards.filter((c) => selectedDeck === 'All' || c.deck === selectedDeck);
  }, [flashcards, selectedDeck]);

  const dueCards = useMemo(
    () => deckCards.filter((c) => c.nextReviewAt <= Date.now()),
    [deckCards]
  );

  const activeList = dueCards.length > 0 ? dueCards : deckCards;
  const currentCard = activeList[cardIndex % Math.max(1, activeList.length)];
  const weakTopics = useMemo(() => computeWeakTopics(quizzes), [quizzes]);

  const handleRate = async (quality: 1 | 3 | 4 | 5) => {
    if (!currentCard) return;
    const nextSchedule = calculateNextReview(currentCard, quality);
    await saveFlashcard({
      id: currentCard.id,
      deck: currentCard.deck,
      subject: currentCard.subject,
      front: currentCard.front,
      back: currentCard.back,
      important: currentCard.important,
      ...nextSchedule,
    });
    await awardXP(quality >= 4 ? 10 : 5, 1);
    setFlipped(false);
    setCardIndex((i) => (i + 1) % Math.max(1, activeList.length));
  };

  const handleManualCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    await saveFlashcard({
      deck: deck.trim() || 'General Deck',
      subject: subject.trim() || 'General',
      front: front.trim(),
      back: back.trim(),
      easeFactor: 2.5,
      intervalDays: 0,
      repetitions: 0,
      nextReviewAt: Date.now(),
      important,
    });
    setFront('');
    setBack('');
    setStatusMsg('Flashcard added to your deck!');
    setTimeout(() => setStatusMsg(null), 2500);
  };

  const handleAIGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim() || aiLoading) return;
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic.trim(),
          subject,
          count: aiCount,
          language: profile?.language ?? 'en',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate flashcards.');
      const generated: Array<{ front: string; back: string }> = Array.isArray(data.cards) ? data.cards : [];
      for (const item of generated) {
        await saveFlashcard({
          deck: aiTopic.trim().slice(0, 60),
          subject,
          front: item.front,
          back: item.back,
          easeFactor: 2.5,
          intervalDays: 0,
          repetitions: 0,
          nextReviewAt: Date.now(),
          important: false,
        });
      }
      setStatusMsg(`Generated ${generated.length} AI flashcards for "${aiTopic.trim()}"!`);
      setAiTopic('');
      setSubTab('review');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI flashcard generation failed.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-violet-700 via-purple-600 to-fuchsia-600 dark:from-violet-300 dark:via-purple-300 dark:to-fuchsia-300 bg-clip-text text-transparent">
            Smart Flashcards & Spaced Revision
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Active recall with SM-2 spaced repetition, AI deck generation, and weak-topic revision schedules.
          </p>
        </div>

        <div role="tablist" aria-label="Flashcard modes" className="inline-flex gap-1 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800">
          {[
            { id: 'review' as const, label: `Study (${dueCards.length} due)` },
            { id: 'create' as const, label: 'Create / AI Generate' },
            { id: 'revision' as const, label: 'Smart Revision' },
          ].map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={subTab === t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                subTab === t.id
                  ? 'bg-white dark:bg-slate-900 text-violet-700 dark:text-violet-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div role="status" className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {statusMsg}
        </div>
      )}

      {/* TAB 1: Interactive 3D Flip Review */}
      {subTab === 'review' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {decks.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setSelectedDeck(d);
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  selectedDeck === d
                    ? 'bg-violet-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          {currentCard ? (
            <div className="max-w-2xl mx-auto space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {currentCard.deck} · {currentCard.subject}
                </span>
                <span className="font-mono-num">
                  Card {(cardIndex % activeList.length) + 1} / {activeList.length} · Interval {currentCard.intervalDays}d
                </span>
              </div>

              {/* 3D Perspective Card */}
              <div className="perspective-1000">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  aria-label="Flip flashcard to view answer"
                  className={`relative w-full min-h-[260px] text-left transition-transform duration-500 preserve-3d cursor-pointer ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden card-3d rounded-3xl border border-violet-200 dark:border-violet-900/60 p-8 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-semibold text-violet-600 dark:text-violet-400">
                      <span>Question Prompt</span>
                      <span className="inline-flex items-center gap-1">
                        <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                        Click to Flip
                      </span>
                    </div>
                    <p className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                      {currentCard.front}
                    </p>
                    <span className="text-xs text-slate-400">Try recalling the answer aloud before flipping</span>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 card-3d rounded-3xl border border-emerald-200 dark:border-emerald-900/60 p-8 flex flex-col justify-between bg-emerald-50/40 dark:bg-emerald-950/30">
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Answer & Explanation
                    </span>
                    <p className="text-base sm:text-lg font-medium text-slate-900 dark:text-white leading-relaxed">
                      {currentCard.back}
                    </p>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Rate how well you remembered it below
                    </span>
                  </div>
                </button>
              </div>

              {/* SM-2 Rating Controls */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { q: 1 as const, label: 'Again', sub: '1 day', cls: 'bg-rose-600 hover:bg-rose-700' },
                  { q: 3 as const, label: 'Hard', sub: 'Short', cls: 'bg-amber-600 hover:bg-amber-700' },
                  { q: 4 as const, label: 'Good', sub: 'SM-2', cls: 'bg-emerald-600 hover:bg-emerald-700' },
                  { q: 5 as const, label: 'Easy', sub: 'Boost', cls: 'bg-indigo-600 hover:bg-indigo-700' },
                ].map((btn) => (
                  <button
                    key={btn.q}
                    type="button"
                    onClick={() => void handleRate(btn.q)}
                    className={`rounded-xl py-2.5 px-3 text-white font-semibold text-sm transition cursor-pointer ${btn.cls}`}
                  >
                    <div>{btn.label}</div>
                    <div className="text-[11px] opacity-85 font-normal">{btn.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="card-3d rounded-3xl border border-slate-200 dark:border-slate-800 p-10 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No flashcards in this deck yet. Create cards or generate an AI deck!
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Create Manual or AI-Generated Flashcards */}
      {subTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Flashcard Generator */}
          <form
            onSubmit={handleAIGenerate}
            className="card-3d rounded-3xl border border-violet-200/80 dark:border-violet-900/50 p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold">AI Flashcard Generator</h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Enter any chapter or topic and Gemini will generate active-recall Q&A cards in your chosen language.
            </p>

            <div>
              <label htmlFor="ai-fc-topic" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Topic or Chapter
              </label>
              <input
                id="ai-fc-topic"
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="e.g., Organic Functional Groups, Surahs & Tajweed Rules, Big-O Notation"
                required
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ai-fc-subj" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subject
                </label>
                <input
                  id="ai-fc-subj"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ai-fc-count" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Number of Cards
                </label>
                <select
                  id="ai-fc-count"
                  value={aiCount}
                  onChange={(e) => setAiCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
                >
                  {[4, 6, 8, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} cards
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {aiError && (
              <div role="alert" className="flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 p-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{aiError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={aiLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition cursor-pointer disabled:opacity-50"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {aiLoading ? 'Generating Deck...' : 'Generate AI Flashcards'}
            </button>
          </form>

          {/* Manual Flashcard Creator */}
          <form
            onSubmit={handleManualCreate}
            className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Plus className="w-5 h-5 text-indigo-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold">Add Custom Flashcard</h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="fc-deck" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Deck Name
                </label>
                <input
                  id="fc-deck"
                  type="text"
                  value={deck}
                  onChange={(e) => setDeck(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="fc-subj" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subject
                </label>
                <input
                  id="fc-subj"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="fc-front" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Front (Question)
              </label>
              <textarea
                id="fc-front"
                rows={2}
                value={front}
                onChange={(e) => setFront(e.target.value)}
                required
                placeholder="Write a clear recall question..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="fc-back" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Back (Answer)
              </label>
              <textarea
                id="fc-back"
                rows={3}
                value={back}
                onChange={(e) => setBack(e.target.value)}
                required
                placeholder="Write the concise answer or formula..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={important}
                onChange={(e) => setImportant(e.target.checked)}
                className="rounded border-slate-300 text-violet-600"
              />
              Mark as High-Priority Exam Topic
            </label>

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
            >
              Save Flashcard
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: Smart Revision Schedule & Weak Topic Tracker */}
      {subTab === 'revision' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
              <Brain className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold">Weak Topics from Quiz Diagnostics</h2>
            </div>
            {weakTopics.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {weakTopics.map((wt) => (
                  <div key={`${wt.subject}-${wt.topic}`} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{wt.topic}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{wt.subject}</p>
                    </div>
                    <span className="font-mono-num text-xs font-semibold text-rose-600 dark:text-rose-400">
                      Missed {wt.misses}×
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Take an exam in AI Quiz & Exams to automatically detect and prioritize your weak topics here.
              </p>
            )}
          </div>

          <div className="lg:col-span-6 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300">
              <CalendarClock className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold">Spaced Repetition & Important Cards</h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
              {flashcards.map((c) => {
                const isDue = c.nextReviewAt <= Date.now();
                return (
                  <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                        {c.important && <Star className="w-3.5 h-3.5 text-amber-500 shrink-0 fill-amber-500" aria-hidden="true" />}
                        <span className="truncate">{c.front}</span>
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {c.subject} · {isDue ? 'Due now' : `Next in ${c.intervalDays}d`} · Ease {c.easeFactor}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete flashcard ${c.front}`}
                      onClick={() => void deleteFlashcard(c.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
