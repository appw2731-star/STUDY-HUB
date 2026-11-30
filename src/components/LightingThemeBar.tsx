import React from 'react';
import { BatteryCharging, Sparkles } from 'lucide-react';
import { useLightingTheme } from '../context/LightingThemeContext';
import { useStudyHub } from '../context/StudyHubContext';
import { LIGHTING_THEMES, LIGHTING_THEME_ORDER } from '../utils/lightingThemes';

interface Props {
  compact?: boolean;
}

export const LightingThemeBar: React.FC<Props> = ({ compact = false }) => {
  const { lightingTheme, batterySaver, setLightingTheme, toggleBatterySaver } = useLightingTheme();
  const { profile } = useStudyHub();
  const lang = profile?.language ?? 'en';

  return (
    <div
      data-testid={compact ? 'lighting-theme-bar' : 'lighting-theme-settings'}
      className={
        compact
          ? 'flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/80 dark:bg-slate-900/75 px-3.5 py-2.5'
          : 'space-y-3'
      }
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {compact && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" aria-hidden="true" />
            {lang === 'bn' ? 'লাইটিং:' : 'Lighting:'}
          </span>
        )}
        {LIGHTING_THEME_ORDER.map((id) => {
          const item = LIGHTING_THEMES[id];
          const active = lightingTheme === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`lighting-theme-btn-${id}`}
              aria-pressed={active}
              onClick={() => setLightingTheme(id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-indigo-500 dark:border-cyan-400 bg-indigo-50 dark:bg-slate-800 text-indigo-900 dark:text-white shadow-xs'
                  : 'border-slate-200/90 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-3 h-3 rounded-full shrink-0 border border-white/60 shadow-xs"
                style={{ background: item.swatchGradient }}
              />
              <span>
                {compact
                  ? lang === 'bn'
                    ? item.shortBn
                    : item.shortEn
                  : lang === 'bn'
                    ? item.nameBn
                    : item.nameEn}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={batterySaver}
        data-testid="battery-saver-toggle"
        onClick={toggleBatterySaver}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
          batterySaver
            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
            : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <BatteryCharging className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          {lang === 'bn'
            ? batterySaver
              ? 'স্ট্যাটিক মোড চালু'
              : 'স্ট্যাটিক / ব্যাটারি সেভার'
            : batterySaver
              ? 'Static Mode On'
              : 'Static / Battery Saver'}
        </span>
      </button>
    </div>
  );
};
