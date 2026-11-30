import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  Calendar,
  Compass,
  FileText,
  GraduationCap,
  Home,
  Layers,
  Library,
  Menu,
  MessageSquare,
  Moon,
  Network,
  Search,
  Settings,
  Shield,
  Sun,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { useLightingTheme } from '../context/LightingThemeContext';
import { TRANSLATIONS } from '../i18n/translations';
import type { NavSection } from '../types/study';
import { FloatingStudyBackdrop } from './FloatingStudyBackdrop';
import { HeaderSyncStatusIcon, OfflineIndicator, PWAInstallButton } from './PWAControls';
import { CommandPalette } from './CommandPalette';

interface NavItem {
  id: NavSection;
  icon: React.FC<{ className?: string }>;
  accentClass: string;
  activeBg: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', icon: Home, accentClass: 'text-indigo-600 dark:text-indigo-400', activeBg: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300' },
  { id: 'ai-teacher', icon: Bot, accentClass: 'text-purple-600 dark:text-purple-400', activeBg: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300' },
  { id: 'library', icon: Library, accentClass: 'text-sky-600 dark:text-sky-400', activeBg: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300' },
  { id: 'exams', icon: GraduationCap, accentClass: 'text-orange-600 dark:text-orange-400', activeBg: 'bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300' },
  { id: 'notes', icon: FileText, accentClass: 'text-blue-600 dark:text-blue-400', activeBg: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300' },
  { id: 'flashcards', icon: Layers, accentClass: 'text-violet-600 dark:text-violet-400', activeBg: 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300' },
  { id: 'mindmap', icon: Network, accentClass: 'text-teal-600 dark:text-teal-400', activeBg: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300' },
  { id: 'planner', icon: Calendar, accentClass: 'text-emerald-600 dark:text-emerald-400', activeBg: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300' },
  { id: 'focus', icon: Timer, accentClass: 'text-cyan-600 dark:text-cyan-400', activeBg: 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300' },
  { id: 'community', icon: MessageSquare, accentClass: 'text-pink-600 dark:text-pink-400', activeBg: 'bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300' },
  { id: 'career', icon: Compass, accentClass: 'text-rose-600 dark:text-rose-400', activeBg: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300' },
  { id: 'progress', icon: Trophy, accentClass: 'text-amber-600 dark:text-amber-400', activeBg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300' },
  { id: 'settings', icon: Settings, accentClass: 'text-slate-600 dark:text-slate-300', activeBg: 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, activeSection, setActiveSection, isAdmin, setLanguage, adminConfig } = useStudyHub();
  const { themeConfig, toggleQuickDayNight } = useLightingTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const lang = profile?.language ?? 'en';
  const isDark = themeConfig.isDark;
  const t = TRANSLATIONS[lang];

  const items: NavItem[] = isAdmin
    ? [
        ...NAV_ITEMS,
        {
          id: 'admin',
          icon: Shield,
          accentClass: 'text-indigo-600 dark:text-indigo-400',
          activeBg: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200',
        },
      ]
    : NAV_ITEMS;

  const mobilePrimary: NavSection[] = ['dashboard', 'ai-teacher', 'notes', 'library', 'settings'];

  const handleNav = (id: NavSection) => {
    setActiveSection(id);
    setDrawerOpen(false);
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      <FloatingStudyBackdrop density="subtle" />

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-slate-200/75 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg sticky top-0 h-screen z-20">
        <div className="px-5 py-5 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800/80">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-700 via-violet-600 to-sky-600 dark:from-indigo-300 dark:via-violet-300 dark:to-sky-300 bg-clip-text text-transparent whitespace-nowrap">
            STUDY HUB
          </span>
        </div>

        {/* Global Command Search Trigger */}
        <div className="px-3 pt-3">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label={lang === 'bn' ? 'গ্লোবাল সার্চ খুলুন (Ctrl+K)' : 'Open global search (Ctrl+K)'}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/70 text-xs font-medium text-slate-500 dark:text-slate-400 hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 min-w-0 truncate">
              <Search className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
              <span className="truncate">{lang === 'bn' ? 'খুঁজুন…' : 'Quick search…'}</span>
            </span>
            <kbd className="font-mono-num text-[10px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
              Ctrl K
            </kbd>
          </button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer whitespace-nowrap ${
                  active
                    ? `${item.activeBg} font-semibold`
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? '' : item.accentClass}`} aria-hidden="true" />
                <span className="truncate">{t.nav[item.id]}</span>
              </button>
            );
          })}
        </nav>

        {/* Compact Learner Footer + Direct Download App Button */}
        <div className="p-3.5 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5">
          <PWAInstallButton fullWidth />
          <button
            type="button"
            onClick={() => handleNav('settings')}
            className="w-full flex items-center gap-3 rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
              {(profile?.displayName ?? 'L').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {profile?.displayName ?? 'Learner'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {profile?.level || 'Universal Stream'} · <span className="font-mono-num">{profile?.xp ?? 0} XP</span>
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col shadow-2xl border-r border-slate-200 dark:border-slate-800">
            <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
              <span className="font-display text-lg font-bold text-indigo-700 dark:text-indigo-300">
                STUDY HUB
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Mobile full navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                      active
                        ? `${item.activeBg} font-semibold`
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? '' : item.accentClass}`} aria-hidden="true" />
                    <span>{t.nav[item.id]}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <PWAInstallButton />
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-20 h-14 px-4 sm:px-8 border-b border-slate-200/80 dark:border-slate-800/90 glass-panel flex items-center justify-between gap-4">
          {/* Zone 1: Mobile Menu + Current Section Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {t.nav[activeSection]}
            </span>
          </div>

          {/* Zone 2: Quick desktop section links */}
          <nav aria-label="Quick workspace links" className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {(['ai-teacher', 'notes', 'exams', 'planner', 'library'] as NavSection[]).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => handleNav(sec)}
                className={`whitespace-nowrap shrink-0 transition cursor-pointer ${
                  activeSection === sec
                    ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.nav[sec]}
              </button>
            ))}
          </nav>

          {/* Zone 3: Sync Status, Download App, Language & Theme Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <HeaderSyncStatusIcon />
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => void setLanguage(lang === 'en' ? 'bn' : 'en')}
              aria-label={`Switch language to ${lang === 'en' ? 'Bengali' : 'English'}`}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition whitespace-nowrap cursor-pointer"
            >
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>
            <button
              type="button"
              onClick={toggleQuickDayNight}
              aria-label={isDark ? 'Switch to Pastel Daylight theme' : 'Switch to dark lighting theme'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
          </div>
        </header>

        {/* Optional Platform Announcement */}
        {adminConfig.announcement && activeSection === 'dashboard' && (
          <div className="px-4 sm:px-8 pt-4 max-w-7xl w-full mx-auto">
            <div className="rounded-xl bg-indigo-50/90 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-900/60 px-4 py-2.5 text-xs text-indigo-900 dark:text-indigo-200 flex items-center justify-between gap-4">
              <span className="truncate">{adminConfig.announcement}</span>
              <span className="text-indigo-600 dark:text-indigo-400 font-semibold whitespace-nowrap shrink-0">
                STUDY HUB
              </span>
            </div>
          </div>
        )}

        {/* Active View Content */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>

        {/* Mobile Bottom Tab Bar (56px height, well under 15% cap) */}
        <nav
          aria-label="Mobile bottom navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5"
        >
          {mobilePrimary.map((secId) => {
            const item = items.find((i) => i.id === secId)!;
            const Icon = item.icon;
            const active = activeSection === secId;
            return (
              <button
                key={secId}
                type="button"
                onClick={() => handleNav(secId)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                  active ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span className="truncate max-w-[68px]">{t.nav[secId].split(' ')[0]}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onToggle={() => setPaletteOpen((prev) => !prev)}
      />

      <OfflineIndicator />
    </div>
  );
};
