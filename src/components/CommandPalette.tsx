import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Calendar,
  Compass,
  CornerDownLeft,
  FileText,
  GraduationCap,
  Home,
  Landmark,
  Layers,
  Library,
  MessageSquare,
  Network,
  Search,
  Settings,
  Shield,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { TRANSLATIONS } from '../i18n/translations';
import type { NavSection } from '../types/study';
import {
  buildCommandPaletteResults,
  type CommandCategory,
  type CommandFilter,
  type CommandPaletteItem,
  type CommandSectionEntry,
} from '../utils/studyEngine';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onToggle: () => void;
}

const SECTION_META: Array<{
  id: NavSection;
  icon: React.FC<{ className?: string }>;
  accent: string;
  descEn: string;
  descBn: string;
  keywords: string[];
}> = [
  {
    id: 'dashboard',
    icon: Home,
    accent: 'text-indigo-600 dark:text-indigo-400',
    descEn: 'Overview, digital clock, quick notes & deadlines',
    descBn: 'ড্যাশবোর্ড, ডিজিটাল ঘড়ি, কুইক নোটস ও সময়সূচি',
    keywords: ['home', 'overview', 'clock', 'alarm', 'summary'],
  },
  {
    id: 'govt-services',
    icon: Landmark,
    accent: 'text-emerald-600 dark:text-emerald-400',
    descEn: 'Board results, BTEB, NCTB textbooks, XI admission & stipends',
    descBn: 'বোর্ড রেজাল্ট, বাকাশিবো, এনসিটিবি বই, ভর্তি ও উপবৃত্তি ওয়েবসাইট',
    keywords: ['govt', 'government', 'result', 'bteb', 'nctb', 'stipend', 'admission', 'সরকারি', 'রেজাল্ট', 'বোর্ড'],
  },
  {
    id: 'ai-teacher',
    icon: Bot,
    accent: 'text-purple-600 dark:text-purple-400',
    descEn: 'Bilingual AI tutor, image doubt solver & voice Q&A',
    descBn: 'এআই শিক্ষক, ছবির সমাধান ও ভয়েস টিউটর',
    keywords: ['ai', 'tutor', 'doubt', 'ocr', 'voice', 'chat', 'help', 'explain'],
  },
  {
    id: 'library',
    icon: Library,
    accent: 'text-sky-600 dark:text-sky-400',
    descEn: 'Curated study books, chapters & offline reader',
    descBn: 'বই, অধ্যায় ও অফলাইন লাইব্রেরি',
    keywords: ['books', 'chapters', 'read', 'pdf', 'guides', 'resources'],
  },
  {
    id: 'notes',
    icon: FileText,
    accent: 'text-blue-600 dark:text-blue-400',
    descEn: 'Smart digital notebooks, folders & sketch pad',
    descBn: 'ডিজিটাল নোটবুক, ফোল্ডার ও স্কেচ',
    keywords: ['notebook', 'write', 'sketch', 'handwriting', 'folder', 'quick notes'],
  },
  {
    id: 'exams',
    icon: GraduationCap,
    accent: 'text-orange-600 dark:text-orange-400',
    descEn: 'AI MCQ generator, timed exams & diagnostics',
    descBn: 'কুইজ, এমসিকিউ ও পরীক্ষা',
    keywords: ['quiz', 'mcq', 'test', 'practice', 'exam', 'grade'],
  },
  {
    id: 'flashcards',
    icon: Layers,
    accent: 'text-violet-600 dark:text-violet-400',
    descEn: 'Spaced-repetition SM-2 decks & weak-topic review',
    descBn: 'ফ্ল্যাশকার্ড ও স্পেসড রিপিটিশন',
    keywords: ['revision', 'spaced repetition', 'memory', 'cards', 'deck'],
  },
  {
    id: 'mindmap',
    icon: Network,
    accent: 'text-teal-600 dark:text-teal-400',
    descEn: 'Visual concept maps & AI topic branches',
    descBn: 'ভিজ্যুয়াল মাইন্ড ম্যাপ মেকার',
    keywords: ['diagram', 'concept', 'nodes', 'tree', 'visual'],
  },
  {
    id: 'planner',
    icon: Calendar,
    accent: 'text-emerald-600 dark:text-emerald-400',
    descEn: 'Weekly timetable, urgent tasks & study reminders',
    descBn: 'রুটিন, টাস্ক ও রিমাইন্ডার',
    keywords: ['schedule', 'timetable', 'tasks', 'deadlines', 'calendar', 'todo'],
  },
  {
    id: 'focus',
    icon: Timer,
    accent: 'text-cyan-600 dark:text-cyan-400',
    descEn: 'Pomodoro focus timer, stopwatch & ambient sound',
    descBn: 'পোমোডোরো টাইমার ও ফোকাস সাউন্ড',
    keywords: ['pomodoro', 'timer', 'stopwatch', 'ambient', 'sound', 'break'],
  },
  {
    id: 'community',
    icon: MessageSquare,
    accent: 'text-pink-600 dark:text-pink-400',
    descEn: 'Study groups, student Q&A & peer answers',
    descBn: 'স্টুডেন্ট কমিউনিটি ও আলোচনা',
    keywords: ['forum', 'discussion', 'groups', 'peers', 'questions'],
  },
  {
    id: 'career',
    icon: Compass,
    accent: 'text-rose-600 dark:text-rose-400',
    descEn: 'Career roadmaps, skill trees & learning paths',
    descBn: 'ক্যারিয়ার রোডম্যাপ ও দক্ষতা',
    keywords: ['roadmap', 'jobs', 'skills', 'future', 'pathways'],
  },
  {
    id: 'progress',
    icon: Trophy,
    accent: 'text-amber-600 dark:text-amber-400',
    descEn: 'XP level, badges, quiz scores & study analytics',
    descBn: 'অগ্রগতি, এক্সপি ও ব্যাজ',
    keywords: ['analytics', 'xp', 'badges', 'level', 'chart', 'achievements'],
  },
  {
    id: 'settings',
    icon: Settings,
    accent: 'text-slate-600 dark:text-slate-300',
    descEn: 'Profile, education stream, language & theme',
    descBn: 'প্রোফাইল, ভাষা ও থিম সেটিংস',
    keywords: ['profile', 'theme', 'dark mode', 'language', 'account', 'preferences'],
  },
  {
    id: 'admin',
    icon: Shield,
    accent: 'text-indigo-600 dark:text-indigo-400',
    descEn: 'Platform management, library publishing & moderation',
    descBn: 'অ্যাডমিন কনসোল ও মডারেশন',
    keywords: ['moderation', 'config', 'users', 'publish'],
  },
];

const GROUP_ORDER: CommandCategory[] = ['section', 'note', 'library'];

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose, onToggle }) => {
  const {
    profile,
    isAdmin,
    notes,
    libraryResources,
    setActiveSection,
    openNoteById,
    openLibraryTopic,
  } = useStudyHub();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CommandFilter>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const lang = profile?.language ?? 'en';
  const t = TRANSLATIONS[lang];
  const isBn = lang === 'bn';

  // Global Ctrl+K / Cmd+K shortcut listener
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onToggle();
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [open, onClose, onToggle]);

  // Reset query & focus search box whenever opened
  useEffect(() => {
    if (open) {
      setQuery('');
      setFilter('all');
      setActiveIndex(0);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [open]);

  const sectionEntries = useMemo<CommandSectionEntry[]>(() => {
    return SECTION_META.filter((m) => m.id !== 'admin' || isAdmin).map((m) => ({
      id: m.id,
      label: t.nav[m.id],
      secondaryLabel: TRANSLATIONS[isBn ? 'en' : 'bn'].nav[m.id],
      description: isBn ? m.descBn : m.descEn,
      keywords: m.keywords,
    }));
  }, [isAdmin, t, isBn]);

  const results = useMemo(() => {
    return buildCommandPaletteResults({
      query,
      filter,
      sections: sectionEntries,
      notes,
      libraryResources,
    });
  }, [query, filter, sectionEntries, notes, libraryResources]);

  // Clamp active highlight when results list changes
  useEffect(() => {
    setActiveIndex((prev) => (results.length === 0 ? 0 : Math.min(prev, results.length - 1)));
  }, [results.length]);

  // Keep active option visible in scroll area
  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const handleSelect = useCallback(
    (item: CommandPaletteItem) => {
      if (item.category === 'note' && item.noteId) {
        openNoteById(item.noteId);
      } else if (item.category === 'library' && item.resourceId) {
        openLibraryTopic(item.resourceId, item.chapterIndex ?? 0);
      } else if (item.sectionId) {
        setActiveSection(item.sectionId);
      }
      onClose();
    },
    [openNoteById, openLibraryTopic, setActiveSection, onClose]
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = results[activeIndex];
      if (chosen) {
        handleSelect(chosen);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!open) return null;

  const grouped = GROUP_ORDER.map((cat) => ({
    category: cat,
    label:
      cat === 'section'
        ? isBn
          ? 'স্টাডি সেকশন'
          : 'Study Sections'
        : cat === 'note'
          ? isBn
            ? 'আপনার স্মার্ট নোটস'
            : 'Smart Notes'
          : isBn
            ? 'লাইব্রেরি ও বিষয়সমূহ'
            : 'Library & Topics',
    items: results
      .map((item, flatIdx) => ({ item, flatIdx }))
      .filter(({ item }) => item.category === cat),
  })).filter((g) => g.items.length > 0);

  const filterTabs: Array<{ id: CommandFilter; label: string }> = [
    { id: 'all', label: isBn ? 'সব' : 'All' },
    { id: 'section', label: isBn ? 'সেকশন' : 'Sections' },
    { id: 'note', label: isBn ? 'নোটস' : 'Notes' },
    { id: 'library', label: isBn ? 'লাইব্রেরি' : 'Library' },
  ];

  const getIconForItem = (item: CommandPaletteItem) => {
    if (item.category === 'section' && item.sectionId) {
      const meta = SECTION_META.find((m) => m.id === item.sectionId);
      const Icon = meta?.icon ?? Home;
      return <Icon className={`w-4 h-4 shrink-0 ${meta?.accent ?? 'text-indigo-600'}`} aria-hidden="true" />;
    }
    if (item.category === 'note') {
      return <FileText className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />;
    }
    return <BookOpen className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10vh] sm:pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? 'গ্লোবাল কমান্ড সার্চ' : 'Global Command Search'}
      data-testid="command-palette"
    >
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Command Palette Panel */}
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200/80 dark:border-slate-800">
          <Search className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-listbox"
            aria-autocomplete="list"
            aria-label={
              isBn
                ? 'সেকশন, নোট বা লাইব্রেরির বিষয় খুঁজুন'
                : 'Search study sections, notes, or library topics'
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder={
              isBn
                ? 'সেকশন, নোট বা লাইব্রেরির টপিক খুঁজুন…'
                : 'Jump to a study section, note, or library topic…'
            }
            className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close global search"
            className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-mono-num font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
          >
            ESC
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800/80">
            {filterTabs.map((tab) => {
              const selected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilter(tab.id);
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {results.length} {results.length === 1 ? (isBn ? 'টি ফলাফল' : 'result') : isBn ? 'টি ফলাফল' : 'results'}
          </span>
        </div>

        {/* Results List */}
        <div
          id="command-palette-listbox"
          role="listbox"
          aria-label="Search results"
          className="max-h-[54vh] overflow-y-auto p-2 space-y-3"
        >
          {grouped.length === 0 ? (
            <div className="py-12 px-6 text-center space-y-1.5">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {isBn
                  ? `"${query}" এর জন্য কোনো ফলাফল পাওয়া যায়নি`
                  : `No matches found for "${query}"`}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'অন্য কোনো সেকশন, নোটের শিরোনাম বা লাইব্রেরির টপিক লিখে চেষ্টা করুন।'
                  : 'Try searching for a section (e.g. Pomodoro, Quiz), a note title, or a library topic.'}
              </p>
            </div>
          ) : (
            grouped.map((group) => (
              <div key={group.category} className="space-y-1">
                <p className="px-3 pt-1 pb-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {group.label}
                </p>
                {group.items.map(({ item, flatIdx }) => {
                  const isActive = flatIdx === activeIndex;
                  return (
                    <button
                      key={item.uid}
                      ref={(el) => {
                        optionRefs.current[flatIdx] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(flatIdx)}
                      onClick={() => handleSelect(item)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
                        isActive
                          ? 'bg-indigo-50/95 dark:bg-indigo-950/70 text-slate-900 dark:text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div
                          className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isActive
                              ? 'bg-white dark:bg-slate-900 shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800/80'
                          }`}
                        >
                          {getIconForItem(item)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold truncate">{item.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {item.subtitle}
                          </p>
                          {item.snippet && query.trim() && (
                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {item.snippet}
                            </p>
                          )}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 transition ${
                          isActive
                            ? 'text-indigo-600 dark:text-indigo-300 opacity-100'
                            : 'text-slate-400 opacity-0'
                        }`}
                      >
                        <CornerDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer Keyboard Legend */}
        <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ {isBn ? 'নেভিগেট' : 'Navigate'}</span>
            <span aria-hidden="true">·</span>
            <span>↵ {isBn ? 'খুলুন' : 'Open'}</span>
            <span aria-hidden="true">·</span>
            <span>Esc {isBn ? 'বন্ধ' : 'Close'}</span>
          </div>
          <span className="font-mono-num">Ctrl + K</span>
        </div>
      </div>
    </div>
  );
};
