import React from 'react';
import { BookOpen, PenTool, Timer } from 'lucide-react';
import { useLightingTheme } from '../context/LightingThemeContext';
import { useFocusTimer } from '../context/FocusTimerContext';
import { useStudyHub } from '../context/StudyHubContext';
import { localizeDigits } from '../utils/clockAlarmEngine';

interface Props {
  xpLevel: number;
  xpTitle: string;
  totalXp: number;
  dueFlashcards: number;
}

/**
 * Interactive SVG Study Desk centerpiece for the Dashboard Hero.
 * Illustrates stacked Books (opens Flashcards), a glowing Pen (opens Smart Notes),
 * and a sleek Laptop displaying the live Pomodoro countdown & focus status (opens Focus Zone).
 * Dynamically reflects active Lighting Theme colors via soft drop-shadows and ambient highlights.
 */
export const InteractiveStudyDesk: React.FC<Props> = ({
  xpLevel,
  xpTitle,
  totalXp,
  dueFlashcards,
}) => {
  const { lightingTheme, themeConfig, batterySaver } = useLightingTheme();
  const { formattedTime, running, mode, progressPct } = useFocusTimer();
  const { profile, setActiveSection } = useStudyHub();

  const lang = profile?.language ?? 'en';
  const isDaylight = lightingTheme === 'pastel-daylight';

  const statusLabel = running
    ? mode === 'focus'
      ? lang === 'bn'
        ? 'ফোকাস চালু'
        : 'FOCUS LIVE'
      : mode === 'stopwatch'
        ? lang === 'bn'
          ? 'স্টপওয়াচ'
          : 'STOPWATCH'
        : lang === 'bn'
          ? 'বিরতি চলছে'
          : 'BREAK LIVE'
    : lang === 'bn'
      ? 'শুরু করতে ক্লিক'
      : 'READY TO FOCUS';

  const handleKeyActivate = (e: React.KeyboardEvent, fn: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  };

  return (
    <div
      data-testid="interactive-study-desk"
      data-lighting-theme={lightingTheme}
      className={`relative h-full min-h-[270px] flex flex-col justify-between overflow-hidden p-4 sm:p-5 transition-colors duration-500 ${
        isDaylight
          ? 'bg-gradient-to-br from-indigo-50/95 via-sky-50/90 to-violet-50/95'
          : lightingTheme === 'warm-lamp'
            ? 'bg-gradient-to-br from-[#231911] via-[#1a130d] to-[#120d09]'
            : lightingTheme === 'pure-midnight'
              ? 'bg-gradient-to-br from-[#050812] via-[#04060d] to-[#02040a]'
              : 'bg-gradient-to-br from-[#0c1328] via-[#0e162e] to-[#14102c]'
      }`}
    >
      {/* Dynamic theme ambient spotlight reflecting onto desk objects */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-12 right-6 h-48 w-64 rounded-full blur-3xl transition-all duration-500 ${
          batterySaver ? '' : 'animate-rgb-drift'
        }`}
        style={{
          background: `radial-gradient(circle, ${themeConfig.deskGlowPrimary}44 0%, ${themeConfig.deskGlowSecondary}22 52%, transparent 75%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 left-4 h-36 w-52 rounded-full blur-3xl transition-all duration-500"
        style={{
          background: `radial-gradient(circle, ${themeConfig.deskAccent}35 0%, transparent 72%)`,
        }}
      />

      {/* Top HUD label */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-semibold">
        <span
          className={`inline-flex items-center gap-1.5 ${
            isDaylight ? 'text-slate-700' : 'text-slate-200'
          }`}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: themeConfig.deskGlowPrimary,
              boxShadow: `0 0 8px ${themeConfig.deskGlowPrimary}`,
            }}
          />
          {lang === 'bn' ? 'ইন্টারেক্টিভ স্টাডি ডেস্ক' : 'Interactive Study Desk'}
        </span>
        <span
          className={`font-mono-num ${
            isDaylight ? 'text-indigo-700' : 'text-slate-300'
          }`}
        >
          {lang === 'bn'
            ? `লেভেল ${localizeDigits(xpLevel, 'bn')} · ${xpTitle} (${localizeDigits(totalXp, 'bn')} পয়েন্ট)`
            : `Lv.${xpLevel} · ${xpTitle} (${totalXp} XP)`}
        </span>
      </div>

      {/* Custom Interactive SVG Study Desk Scene */}
      <div className="relative z-10 my-1 flex items-center justify-center">
        <svg
          viewBox="0 0 460 220"
          role="img"
          aria-label={
            lang === 'bn'
              ? 'ইন্টারেক্টিভ স্টাডি ডেস্ক: বই, গ্লোয়িং কলম এবং লাইভ পমোডোরো ল্যাপটপ'
              : 'Interactive Study Desk with stacked books, glowing pen, and live Pomodoro laptop'
          }
          className="w-full max-w-[440px] h-auto overflow-visible select-none"
        >
          <defs>
            <linearGradient id="deskSurfaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isDaylight ? '#e2e8f0' : '#1e293b'} />
              <stop offset="100%" stopColor={isDaylight ? '#cbd5e1' : '#0f172a'} />
            </linearGradient>
            <linearGradient id="lampBeamGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor={themeConfig.deskGlowPrimary} stopOpacity="0.34" />
              <stop offset="65%" stopColor={themeConfig.deskGlowSecondary} stopOpacity="0.1" />
              <stop offset="100%" stopColor={themeConfig.deskGlowSecondary} stopOpacity="0" />
            </linearGradient>
            <linearGradient id="laptopScreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
            <linearGradient id="deskMatGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={themeConfig.deskGlowPrimary} />
              <stop offset="50%" stopColor={themeConfig.deskGlowSecondary} />
              <stop offset="100%" stopColor={themeConfig.deskAccent} />
            </linearGradient>
            <filter id="deskItemGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow
                dx="0"
                dy="6"
                stdDeviation="5"
                floodColor={themeConfig.deskGlowPrimary}
                floodOpacity={isDaylight ? '0.26' : '0.42'}
              />
            </filter>
            <filter id="penNibGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="4.5"
                floodColor={themeConfig.penGlow}
                floodOpacity="0.85"
              />
            </filter>
          </defs>

          {/* Overhead Ambient Lamp Ray */}
          <polygon points="150,0 320,0 410,185 60,185" fill="url(#lampBeamGrad)" />

          {/* Desk Surface & Glowing RGB/Ambient Edge Strip */}
          <rect
            x="22"
            y="168"
            width="416"
            height="30"
            rx="12"
            fill="url(#deskSurfaceGrad)"
            stroke={isDaylight ? '#94a3b8' : '#334155'}
            strokeWidth="1"
          />
          <rect
            x="40"
            y="168"
            width="380"
            height="3"
            rx="1.5"
            fill="url(#deskMatGlow)"
            opacity="0.9"
          />

          {/* 1. STACKED BOOKS (Click -> Opens Flashcards) */}
          <g
            role="button"
            tabIndex={0}
            data-testid="desk-books-trigger"
            aria-label={
              lang === 'bn'
                ? 'বইয়ের স্তূপ — ফ্ল্যাশকার্ড ও রিভিশন খুলুন'
                : 'Stacked Books — Open Flashcards & Revision'
            }
            onClick={() => setActiveSection('flashcards')}
            onKeyDown={(e) => handleKeyActivate(e, () => setActiveSection('flashcards'))}
            filter="url(#deskItemGlow)"
            className="cursor-pointer transition-transform duration-200 hover:-translate-y-1 focus:outline-none"
          >
            {/* Bottom Book (Indigo) */}
            <rect x="42" y="144" width="96" height="22" rx="4" fill="#4338ca" />
            <rect x="46" y="147" width="82" height="16" rx="2" fill="#e0e7ff" opacity="0.22" />
            <line x1="50" y1="155" x2="124" y2="155" stroke={themeConfig.deskGlowPrimary} strokeWidth="1.5" opacity="0.7" />
            {/* Middle Book (Teal/Emerald) */}
            <rect x="48" y="123" width="88" height="21" rx="4" fill="#0f766e" />
            <rect x="52" y="126" width="74" height="15" rx="2" fill="#ccfbf1" opacity="0.22" />
            <line x1="56" y1="133" x2="118" y2="133" stroke="#5eead4" strokeWidth="1.2" opacity="0.75" />
            {/* Top Book (Violet with Bookmark Ribbon) */}
            <rect x="55" y="102" width="78" height="21" rx="4" fill="#7c3aed" />
            <rect x="59" y="105" width="66" height="15" rx="2" fill="#ede9fe" opacity="0.24" />
            <polygon points="116,102 123,102 123,129 119.5,124 116,129" fill={themeConfig.deskAccent} />
            {/* Top ambient light highlight on book edge */}
            <rect
              x="56"
              y="102"
              width="76"
              height="2.5"
              rx="1.2"
              fill={themeConfig.deskGlowPrimary}
              opacity="0.85"
            />
            {/* Due cards badge on books */}
            <rect x="64" y="108" width="44" height="10" rx="5" fill="#0f172a" opacity="0.55" />
            <text
              x="86"
              y="115.5"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="6.5"
              fontWeight="700"
              fontFamily="var(--font-mono)"
            >
              {lang === 'bn' ? `${localizeDigits(dueFlashcards, 'bn')} বাকি` : `${dueFlashcards} DUE`}
            </text>
          </g>

          {/* 2. SLEEK LAPTOP (Shows live Pomodoro countdown -> Click opens Focus Zone) */}
          <g
            role="button"
            tabIndex={0}
            data-testid="desk-laptop-trigger"
            aria-label={
              lang === 'bn'
                ? `ল্যাপটপ ফোকাস টাইমার ${formattedTime} — ফোকাস জোন খুলুন`
                : `Study Laptop Pomodoro timer ${formattedTime} — Open Focus Zone`
            }
            onClick={() => setActiveSection('focus')}
            onKeyDown={(e) => handleKeyActivate(e, () => setActiveSection('focus'))}
            filter="url(#deskItemGlow)"
            className="cursor-pointer transition-transform duration-200 hover:-translate-y-1 focus:outline-none"
          >
            {/* Laptop Lid Frame */}
            <rect
              x="160"
              y="46"
              width="162"
              height="108"
              rx="10"
              fill={isDaylight ? '#1e293b' : '#0f172a'}
              stroke={themeConfig.laptopAccent}
              strokeWidth="2"
            />
            {/* Laptop Screen Surface */}
            <rect x="168" y="54" width="146" height="92" rx="6" fill="url(#laptopScreenGrad)" />
            {/* Screen Top Subtle Glow Bar */}
            <rect
              x="168"
              y="54"
              width="146"
              height="3"
              rx="1.5"
              fill="url(#deskMatGlow)"
            />
            {/* Live Status Pill inside Laptop Screen */}
            <circle
              cx="184"
              cy="69"
              r="3.2"
              fill={running ? '#10b981' : themeConfig.deskGlowPrimary}
            />
            <text
              x="192"
              y="72"
              fill="#cbd5e1"
              fontSize="7.5"
              fontWeight="700"
              letterSpacing="0.7"
              fontFamily="var(--font-sans)"
            >
              {statusLabel}
            </text>

            {/* Live Pomodoro Countdown Readout */}
            <text
              x="241"
              y="108"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="30"
              fontWeight="700"
              data-testid="desk-laptop-timer"
              fontFamily="var(--font-mono)"
            >
              {localizeDigits(formattedTime, lang)}
            </text>

            {/* Live Focus Progress Bar */}
            <rect x="184" y="122" width="114" height="5" rx="2.5" fill="#1e293b" />
            <rect
              x="184"
              y="122"
              width={Math.max(8, (114 * progressPct) / 100)}
              height="5"
              rx="2.5"
              fill="url(#deskMatGlow)"
            />
            <text
              x="241"
              y="138"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="7"
              fontWeight="600"
              fontFamily="var(--font-sans)"
            >
              {mode === 'focus'
                ? lang === 'bn'
                  ? 'পোমোডোরো'
                  : 'POMODORO'
                : mode === 'short-break'
                  ? lang === 'bn'
                    ? 'ছোট বিরতি'
                    : 'SHORT BREAK'
                  : mode === 'long-break'
                    ? lang === 'bn'
                      ? 'দীর্ঘ বিরতি'
                      : 'LONG BREAK'
                    : lang === 'bn'
                      ? 'স্টপওয়াচ'
                      : 'STOPWATCH'}
            </text>

            {/* Sleek Aluminum Laptop Base */}
            <path
              d="M 142 156 L 340 156 L 348 167 C 348 168.5 346.5 169 344 169 L 138 169 C 135.5 169 134 168.5 134 167 Z"
              fill={isDaylight ? '#64748b' : '#334155'}
            />
            <rect x="220" y="159" width="42" height="3" rx="1.5" fill={themeConfig.deskGlowPrimary} opacity="0.7" />
          </g>

          {/* 3. GLOWING PEN & NOTEPAD (Click -> Opens Smart Notes / Quick Note) */}
          <g
            role="button"
            tabIndex={0}
            data-testid="desk-pen-trigger"
            aria-label={
              lang === 'bn'
                ? 'গ্লোয়িং কলম — স্মার্ট নোটস ও কুইক নোট খুলুন'
                : 'Glowing Pen — Open Quick Note & Smart Notes'
            }
            onClick={() => setActiveSection('notes')}
            onKeyDown={(e) => handleKeyActivate(e, () => setActiveSection('notes'))}
            className="cursor-pointer transition-transform duration-200 hover:-translate-y-1 focus:outline-none"
          >
            {/* Mini Notepad */}
            <rect
              x="350"
              y="112"
              width="70"
              height="54"
              rx="6"
              fill={isDaylight ? '#ffffff' : '#1e293b'}
              stroke={themeConfig.penGlow}
              strokeWidth="1.4"
              filter="url(#deskItemGlow)"
            />
            <line x1="360" y1="126" x2="408" y2="126" stroke={themeConfig.deskGlowPrimary} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            <line x1="360" y1="136" x2="402" y2="136" stroke={isDaylight ? '#94a3b8' : '#64748b'} strokeWidth="1.8" strokeLinecap="round" />
            <line x1="360" y1="146" x2="394" y2="146" stroke={isDaylight ? '#94a3b8' : '#64748b'} strokeWidth="1.8" strokeLinecap="round" />

            {/* Diagonal Glowing Stylus / Fountain Pen */}
            <g transform="translate(384, 126) rotate(-32)" filter="url(#penNibGlow)">
              <rect x="-38" y="-5" width="64" height="10" rx="5" fill="#1e1b4b" stroke={themeConfig.penGlow} strokeWidth="1.4" />
              <rect x="-20" y="-2.5" width="32" height="5" rx="2.5" fill={themeConfig.penGlow} opacity="0.88" />
              {/* Glowing Pen Tip */}
              <polygon points="26,-4.5 40,0 26,4.5" fill={themeConfig.deskAccent} />
              <circle cx="40" cy="0" r="3" fill={themeConfig.penGlow} />
            </g>
          </g>
        </svg>
      </div>

      {/* Interactive Desk Object Quick Triggers */}
      <div className="relative z-10 grid grid-cols-3 gap-2 pt-1">
        <button
          type="button"
          onClick={() => setActiveSection('flashcards')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition cursor-pointer ${
            isDaylight
              ? 'bg-white/90 border-indigo-200 text-indigo-800 hover:bg-indigo-50'
              : 'bg-slate-900/75 border-slate-700/80 text-slate-100 hover:border-indigo-400/70'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" style={{ color: themeConfig.deskGlowPrimary }} aria-hidden="true" />
          <span className="truncate">{lang === 'bn' ? 'বই (ফ্ল্যাশকার্ড)' : 'Books'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('focus')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition cursor-pointer ${
            isDaylight
              ? 'bg-white/90 border-sky-200 text-sky-800 hover:bg-sky-50'
              : 'bg-slate-900/75 border-slate-700/80 text-slate-100 hover:border-cyan-400/70'
          }`}
        >
          <Timer className="w-3.5 h-3.5 shrink-0" style={{ color: themeConfig.laptopAccent }} aria-hidden="true" />
          <span className="font-mono-num truncate">{localizeDigits(formattedTime, lang)}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('notes')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition cursor-pointer ${
            isDaylight
              ? 'bg-white/90 border-violet-200 text-violet-800 hover:bg-violet-50'
              : 'bg-slate-900/75 border-slate-700/80 text-slate-100 hover:border-pink-400/70'
          }`}
        >
          <PenTool className="w-3.5 h-3.5 shrink-0" style={{ color: themeConfig.penGlow }} aria-hidden="true" />
          <span className="truncate">{lang === 'bn' ? 'কলম (নোট)' : 'Pen Note'}</span>
        </button>
      </div>
    </div>
  );
};
