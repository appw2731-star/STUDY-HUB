import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Building2,
  Check,
  Compass,
  GraduationCap,
  Landmark,
  School,
  Wrench,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { EDUCATION_TAXONOMIES, getSuggestedSubjectsForStream } from '../utils/studyEngine';
import type { EducationCategory } from '../types/study';
import { FloatingStudyBackdrop } from './FloatingStudyBackdrop';

const CATEGORY_META: Array<{
  id: EducationCategory;
  icon: React.FC<{ className?: string }>;
  accent: string;
}> = [
  { id: 'school', icon: School, accent: 'from-sky-500 to-blue-600' },
  { id: 'college', icon: Building2, accent: 'from-violet-500 to-purple-600' },
  { id: 'university', icon: GraduationCap, accent: 'from-indigo-500 to-blue-700' },
  { id: 'madrasa', icon: Landmark, accent: 'from-emerald-500 to-teal-600' },
  { id: 'diploma', icon: Wrench, accent: 'from-orange-500 to-amber-600' },
  { id: 'other', icon: Compass, accent: 'from-pink-500 to-rose-600' },
];

export const OnboardingWizard: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { profile, updateUserProfile, setShowOnboarding } = useStudyHub();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const initialCat = profile?.educationCategory ?? 'university';
  const [category, setCategory] = useState<EducationCategory>(initialCat);
  const tax = EDUCATION_TAXONOMIES[category];

  const [level, setLevel] = useState(
    profile?.level && tax.levels.includes(profile.level) ? profile.level : tax.levels[0]
  );
  const [board, setBoard] = useState(
    profile?.board && tax.boards.includes(profile.board) ? profile.board : tax.boards[0]
  );
  const [groupOrDepartment, setGroupOrDepartment] = useState(
    profile?.groupOrDepartment && tax.groups.includes(profile.groupOrDepartment)
      ? profile.groupOrDepartment
      : tax.groups[0]
  );
  const [semesterOrYear, setSemesterOrYear] = useState(
    profile?.semesterOrYear && tax.semesters.includes(profile.semesterOrYear)
      ? profile.semesterOrYear
      : tax.semesters[0]
  );
  const suggestedSubjects = getSuggestedSubjectsForStream(category, groupOrDepartment);
  const [subjects, setSubjects] = useState<string[]>(
    profile?.subjects?.length ? profile.subjects : suggestedSubjects.slice(0, 4)
  );
  const [customSubject, setCustomSubject] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSelectCategory = (nextCat: EducationCategory) => {
    setCategory(nextCat);
    const nextTax = EDUCATION_TAXONOMIES[nextCat];
    const nextGroup = nextTax.groups[0];
    setLevel(nextTax.levels[0]);
    setBoard(nextTax.boards[0]);
    setGroupOrDepartment(nextGroup);
    setSemesterOrYear(nextTax.semesters[0]);
    setSubjects(getSuggestedSubjectsForStream(nextCat, nextGroup).slice(0, 4));
  };

  const handleSelectGroup = (nextGroup: string) => {
    setGroupOrDepartment(nextGroup);
    setSubjects(getSuggestedSubjectsForStream(category, nextGroup).slice(0, 4));
  };

  const toggleSubject = (subj: string) => {
    setSubjects((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj].slice(0, 20)
    );
  };

  const addCustomSubject = () => {
    const clean = customSubject.trim().slice(0, 60);
    if (!clean || subjects.includes(clean)) return;
    setSubjects((prev) => [...prev, clean].slice(0, 20));
    setCustomSubject('');
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      await updateUserProfile({
        educationCategory: category,
        level,
        board,
        groupOrDepartment,
        semesterOrYear,
        subjects: subjects.length > 0 ? subjects : tax.defaultSubjects.slice(0, 3),
        onboardingCompleted: true,
      });
      setShowOnboarding(false);
      onClose?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 sm:p-8 overflow-y-auto">
      <FloatingStudyBackdrop density="rich" />

      <div className="relative z-10 w-full max-w-4xl card-3d rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10">
        {/* Header & Step Progress */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Step {step} of 3 · Universal Learning Profile
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {step === 1
                ? 'Choose Your Education Stream'
                : step === 2
                  ? 'Personalize Class, Board & Department'
                  : 'Pick Your Active Subjects'}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-2 rounded-full transition-all ${
                  n === step
                    ? 'w-10 bg-indigo-600'
                    : n < step
                      ? 'w-6 bg-emerald-500'
                      : 'w-6 bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: 6 Education Categories */}
        {step === 1 && (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORY_META.map(({ id, icon: Icon, accent }) => {
              const info = EDUCATION_TAXONOMIES[id];
              const selected = category === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectCategory(id)}
                  className={`text-left rounded-2xl p-5 border transition cursor-pointer ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-500/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${accent} text-white flex items-center justify-center shadow-sm`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    {selected && (
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {info.labelEn} · {info.labelBn}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {info.subtitleEn}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Step 2: Level, Board, Group/Department, Semester/Year */}
        {step === 2 && (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="ob-level" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Class or Level
              </label>
              <select
                id="ob-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {tax.levels.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ob-board" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Board or Institution Type
              </label>
              <select
                id="ob-board"
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {tax.boards.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ob-group" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Group or Department
              </label>
              <select
                id="ob-group"
                value={groupOrDepartment}
                onChange={(e) => handleSelectGroup(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {tax.groups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ob-semester" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Semester or Academic Year
              </label>
              <select
                id="ob-semester"
                value={semesterOrYear}
                onChange={(e) => setSemesterOrYear(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {tax.semesters.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Step 3: Subjects */}
        {step === 3 && (
          <div className="mt-8 space-y-6">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Select the subjects you are currently studying. You can edit or add subjects anytime from Profile & Settings.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Array.from(new Set([...suggestedSubjects, ...subjects])).map((subj) => {
                const active = subjects.includes(subj);
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => toggleSubject(subj)}
                    className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium border transition cursor-pointer ${
                      active
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <span className="truncate">{subj}</span>
                    {active && <Check className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="ob-custom-subj" className="sr-only">
                Add custom subject
              </label>
              <input
                id="ob-custom-subj"
                type="text"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSubject();
                  }
                }}
                placeholder="Add another subject (e.g., Organic Chemistry, Tafsir, UX Design)..."
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={addCustomSubject}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap"
              >
                Add Subject
              </button>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back
            </button>
          ) : onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              All choices are editable anytime later
            </span>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
            >
              Continue
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleComplete()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:brightness-110 transition cursor-pointer disabled:opacity-60"
            >
              <BookMarked className="w-4 h-4" aria-hidden="true" />
              {saving ? 'Saving...' : 'Enter STUDY HUB'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
