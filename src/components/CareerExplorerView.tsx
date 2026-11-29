import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Compass, Layers } from 'lucide-react';
import { CAREER_TRACKS } from '../data/curriculum';
import { useStudyHub } from '../context/StudyHubContext';

export const CareerExplorerView: React.FC = () => {
  const { profile, libraryResources, setActiveSection } = useStudyHub();
  const [selectedId, setSelectedId] = useState(CAREER_TRACKS[0].id);
  const [checkedSkills, setCheckedSkills] = useState<string[]>([]);

  const lang = profile?.language ?? 'en';
  const activeTrack = CAREER_TRACKS.find((c) => c.id === selectedId) ?? CAREER_TRACKS[0];

  const toggleSkill = (skill: string) => {
    setCheckedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const relatedResources = libraryResources.filter((r) =>
    activeTrack.recommendedResourceIds.includes(r.id)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-rose-600 via-orange-600 to-amber-600 dark:from-rose-300 dark:via-orange-300 dark:to-amber-300 bg-clip-text text-transparent">
          Career Explorer & Learning Roadmaps
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Connect your current subjects across School, College, University, Madrasa, or Diploma to real career paths and skill milestones.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Track Selector */}
        <div className="lg:col-span-4 space-y-3">
          {CAREER_TRACKS.map((track) => {
            const active = track.id === activeTrack.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedId(track.id)}
                className={`w-full text-left card-3d rounded-2xl border p-4 transition cursor-pointer ${
                  active
                    ? 'border-rose-500 ring-2 ring-rose-500/20'
                    : 'border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {track.field}
                </p>
                <h2 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'bn' ? track.titleBn : track.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {track.summary}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Roadmap Detail */}
        <div className="lg:col-span-8 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Compass className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <span>{activeTrack.field}</span>
              <span aria-hidden="true">·</span>
              <span>Open to: {activeTrack.educationPaths.join(', ')}</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {activeTrack.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeTrack.summary}
            </p>
          </div>

          {/* Core Subjects & Interactive Skill Self-Check */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                Core Academic Subjects
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {activeTrack.coreSubjects.map((s) => (
                  <li key={s} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3">
                Skill Readiness Checklist
              </h3>
              <div className="space-y-2">
                {activeTrack.keySkills.map((sk) => {
                  const done = checkedSkills.includes(sk);
                  return (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => toggleSkill(sk)}
                      className={`w-full text-left flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium border transition cursor-pointer ${
                        done
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-300 dark:text-slate-600'}`} />
                      <span>{sk}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step-by-Step Roadmap */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Step-by-Step Learning Roadmap
            </h3>
            <ol className="space-y-3">
              {activeTrack.roadmap.map((step, i) => (
                <li
                  key={step.stage}
                  className="rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 p-4 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-xl bg-rose-600 text-white font-mono-num text-xs font-bold flex items-center justify-center shrink-0">
                      0{i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{step.stage}</p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{step.milestone}</p>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {step.duration}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Linked Library Resources */}
          {relatedResources.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <BookOpen className="w-4 h-4 text-sky-600" aria-hidden="true" />
                <span>Recommended: {relatedResources.map((r) => r.title).join(' · ')}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('library')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Explore in Library
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
