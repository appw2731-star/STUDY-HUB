import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Plus,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { buildQuickNoteDraft, localizeEducationTerm } from '../utils/studyEngine';
import { localizeDigits } from '../utils/clockAlarmEngine';
import type { NoteColor, SmartNote } from '../types/study';

const COLOR_OPTIONS: Array<{ id: NoteColor; label: string; dotClass: string; barClass: string }> = [
  { id: 'blue', label: 'Ocean Blue', dotClass: 'bg-blue-500', barClass: 'bg-blue-500' },
  { id: 'purple', label: 'Electric Purple', dotClass: 'bg-purple-500', barClass: 'bg-purple-500' },
  { id: 'emerald', label: 'Emerald Green', dotClass: 'bg-emerald-500', barClass: 'bg-emerald-500' },
  { id: 'amber', label: 'Golden Amber', dotClass: 'bg-amber-500', barClass: 'bg-amber-500' },
  { id: 'pink', label: 'Rose Pink', dotClass: 'bg-pink-500', barClass: 'bg-pink-500' },
];

const BAR_CLASS_BY_COLOR: Record<NoteColor, string> = {
  blue: 'bg-blue-500',
  purple: 'bg-purple-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  pink: 'bg-pink-500',
  orange: 'bg-orange-500',
  cyan: 'bg-cyan-500',
};

export interface QuickNotesWidgetProps {
  className?: string;
  filteredNotes?: SmartNote[];
  curriculumFilterActive?: boolean;
  curriculumLabel?: string;
  preferredSubject?: string;
}

/**
 * QuickNotesWidget lets students capture brief thoughts, formulas, or study reminders
 * right from the Dashboard and persists them directly to Firestore & IndexedDB via saveNote.
 */
export const QuickNotesWidget: React.FC<QuickNotesWidgetProps> = ({
  className = '',
  filteredNotes,
  curriculumFilterActive = false,
  curriculumLabel,
  preferredSubject,
}) => {
  const { profile, notes, saveNote, deleteNote, setActiveSection } = useStudyHub();

  const lang = profile?.language ?? 'en';
  const subjectOptions = profile?.subjects?.length
    ? Array.from(new Set([...(preferredSubject ? [preferredSubject] : []), ...profile.subjects, 'General']))
    : Array.from(new Set([...(preferredSubject ? [preferredSubject] : []), 'General', 'Mathematics', 'Physics', 'English']));

  const [text, setText] = useState('');
  const [subject, setSubject] = useState(preferredSubject || subjectOptions[0] || 'General');
  const [color, setColor] = useState<NoteColor>('blue');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (preferredSubject) {
      setSubject(preferredSubject);
    }
  }, [preferredSubject]);

  const visibleNotes = curriculumFilterActive && filteredNotes ? filteredNotes : notes;

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (saving) return;
    setError(null);

    const result = buildQuickNoteDraft({ text, subject, color });
    if (!result.valid) {
      setError(
        lang === 'bn'
          ? 'সেভ করার আগে একটি সংক্ষিপ্ত নোট বা রিমাইন্ডার লিখুন।'
          : result.error
      );
      return;
    }

    setSaving(true);
    try {
      await saveNote(result.payload);
      setText('');
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2600);
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleSave();
    }
  };

  return (
    <div
      aria-label={lang === 'bn' ? 'কুইক নোটস' : 'Quick Notes'}
      data-testid="quick-notes-widget"
      className={`card-3d rounded-2xl border border-blue-200/75 dark:border-blue-900/45 p-6 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <StickyNote className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-blue-700 dark:text-blue-300 leading-tight truncate">
              {lang === 'bn' ? 'কুইক নোটস' : 'Quick Notes'}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {curriculumFilterActive && curriculumLabel
                ? lang === 'bn'
                  ? `ফিল্টারকৃত: ${curriculumLabel}`
                  : `Filtered to ${curriculumLabel}`
                : lang === 'bn'
                  ? 'ড্যাশবোর্ড থেকেই দ্রুত নোট বা রিমাইন্ডার সংরক্ষণ করুন'
                  : 'Capture brief thoughts or study reminders right here'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveSection('notes')}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          {lang === 'bn'
            ? `সব নোট (${localizeDigits(visibleNotes.length, 'bn')})`
            : `Notes (${visibleNotes.length})`}
        </button>
      </div>

      {/* Inline Capture Form */}
      <form onSubmit={handleSave} className="mt-4 space-y-2.5">
        <label htmlFor="quick-note-input" className="sr-only">
          Quick note or study reminder
        </label>
        <textarea
          id="quick-note-input"
          rows={2}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            lang === 'bn'
              ? 'দ্রুত কোনো সূত্র, ধারণা বা স্টাডি রিমাইন্ডার লিখুন…'
              : 'Jot down a formula, concept, or study reminder… (Ctrl+Enter to save)'
          }
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/80 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none transition"
        />

        {error && (
          <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="quick-note-subject" className="sr-only">
              Subject
            </label>
            <select
              id="quick-note-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              {subjectOptions.map((subj) => (
                <option key={subj} value={subj}>
                  {localizeEducationTerm(subj, lang)}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Note accent color">
              {COLOR_OPTIONS.map((opt) => {
                const selected = color === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={`Color ${opt.label}`}
                    onClick={() => setColor(opt.id)}
                    className={`w-4 h-4 rounded-full ${opt.dotClass} transition cursor-pointer ${
                      selected
                        ? 'ring-2 ring-offset-2 ring-blue-600 dark:ring-offset-slate-900 scale-110'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {justSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'bn' ? 'সেভ হয়েছে (+১৫ পয়েন্ট)' : 'Saved (+15 XP)'}
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:brightness-110 transition whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {lang === 'bn' ? 'নোট সেভ করুন' : 'Save Note'}
            </button>
          </div>
        </div>
      </form>

      {/* Recent & Quick Notes Preview */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        {visibleNotes.slice(0, 3).map((note) => {
          const barClass = BAR_CLASS_BY_COLOR[note.color] ?? 'bg-blue-500';
          return (
            <div
              key={note.id}
              data-testid={`quick-note-item-${note.id}`}
              className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 group"
            >
              <button
                type="button"
                onClick={() => setActiveSection('notes')}
                className="flex items-start gap-2.5 min-w-0 flex-1 text-left hover:opacity-85 transition cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`mt-1.5 w-1.5 h-7 rounded-full shrink-0 ${barClass}`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {localizeEducationTerm(note.title, lang)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {localizeEducationTerm(note.subject, lang)} · {localizeEducationTerm(note.folder, lang)}
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label={`Delete note "${note.title}"`}
                  onClick={() => void deleteNote(note.id)}
                  className="p-1.5 rounded-lg text-slate-400 opacity-70 hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Open "${note.title}" in Smart Notes`}
                  onClick={() => setActiveSection('notes')}
                  className="p-1 rounded-lg text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}

        {visibleNotes.length === 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
            {curriculumFilterActive && curriculumLabel
              ? lang === 'bn'
                ? `${curriculumLabel} কারিকুলামের জন্য এখনো কোনো নোট নেই। উপরে নতুন নোট লিখুন!`
                : `No notes for ${curriculumLabel} yet. Jot down your first curriculum note above!`
              : lang === 'bn'
                ? 'এখনো কোনো নোট নেই। উপরে আপনার প্রথম কুইক নোট লিখুন!'
                : 'No notes yet. Jot down your first quick thought above!'}
          </p>
        )}
      </div>
    </div>
  );
};
