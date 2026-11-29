import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Download,
  Printer,
  Search,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import type { EducationCategory, LibraryResource } from '../types/study';

export const LibraryView: React.FC = () => {
  const {
    libraryResources,
    profile,
    downloadedResourceIds,
    toggleBookmarkResource,
    markResourceRead,
    toggleDownloadOffline,
    downloadAllResourcesOffline,
    selectedLibraryTarget,
    clearSelectedLibraryTarget,
  } = useStudyHub();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | 'bookmarks' | 'offline' | EducationCategory>('all');
  const [activeResource, setActiveResource] = useState<LibraryResource | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [cachingAll, setCachingAll] = useState(false);

  useEffect(() => {
    if (!selectedLibraryTarget) return;
    const found = libraryResources.find((r) => r.id === selectedLibraryTarget.resourceId);
    if (found) {
      const safeIdx = Math.max(
        0,
        Math.min(found.chapters.length - 1, selectedLibraryTarget.chapterIndex)
      );
      setActiveResource(found);
      setActiveChapterIdx(safeIdx);
      void markResourceRead(found.id);
    }
    clearSelectedLibraryTarget();
  }, [selectedLibraryTarget, libraryResources, markResourceRead, clearSelectedLibraryTarget]);

  const bookmarks = profile?.bookmarkedResources ?? [];
  const recents = profile?.recentResources ?? [];

  const filtered = useMemo(() => {
    return libraryResources.filter((r) => {
      if (catFilter === 'bookmarks' && !bookmarks.includes(r.id)) return false;
      if (catFilter === 'offline' && !downloadedResourceIds.includes(r.id)) return false;
      if (
        catFilter !== 'all' &&
        catFilter !== 'bookmarks' &&
        catFilter !== 'offline' &&
        r.educationCategory !== catFilter
      ) {
        return false;
      }
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.author.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
  }, [libraryResources, catFilter, search, bookmarks, downloadedResourceIds]);

  const openReader = (res: LibraryResource) => {
    setActiveResource(res);
    setActiveChapterIdx(0);
    void markResourceRead(res.id);
  };

  if (activeResource) {
    const chapter = activeResource.chapters[activeChapterIdx] ?? activeResource.chapters[0];
    const isBookmarked = bookmarks.includes(activeResource.id);
    const isOffline = downloadedResourceIds.includes(activeResource.id);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveResource(null)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Library
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void toggleBookmarkResource(activeResource.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {isBookmarked ? <BookmarkCheck className="w-4 h-4 text-sky-600" /> : <Bookmark className="w-4 h-4" />}
              {isBookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
            <button
              type="button"
              onClick={() => void toggleDownloadOffline(activeResource)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                isOffline
                  ? 'bg-emerald-600 text-white'
                  : 'bg-sky-600 text-white hover:bg-sky-700'
              }`}
            >
              {isOffline ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              {isOffline ? 'Saved Offline' : 'Save Offline'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Print / PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Chapter Index */}
          <aside className="lg:col-span-4 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
            <div>
              <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                {activeResource.subject} · {activeResource.level}
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                {activeResource.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                By {activeResource.author}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
              {activeResource.chapters.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveChapterIdx(idx)}
                  className={`w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    idx === activeChapterIdx
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {ch.title}
                </button>
              ))}
            </div>
          </aside>

          {/* Document Reader */}
          <article className="lg:col-span-8 card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-10 space-y-5">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Chapter {activeChapterIdx + 1} of {activeResource.chapters.length}
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {chapter?.title}
              </h1>
              <p className="mt-2 text-sm text-sky-700 dark:text-sky-300">{chapter?.summary}</p>
            </div>

            <div className="text-base leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap max-w-[70ch]">
              {chapter?.content}
            </div>

            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                disabled={activeChapterIdx === 0}
                onClick={() => setActiveChapterIdx((i) => Math.max(0, i - 1))}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Previous Chapter
              </button>
              <button
                type="button"
                disabled={activeChapterIdx >= activeResource.chapters.length - 1}
                onClick={() => setActiveChapterIdx((i) => Math.min(activeResource.chapters.length - 1, i + 1))}
                className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                Next Chapter
              </button>
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Library Hero Banner */}
      <section className="card-3d rounded-3xl border border-sky-200/80 dark:border-sky-900/50 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-sky-700 via-blue-600 to-indigo-600 dark:from-sky-300 dark:via-blue-300 dark:to-indigo-300 bg-clip-text text-transparent">
            Universal Digital Library
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Read verified chapter guides, bilingual textbooks, and printable study notes across School, College, University, Madrasa, Diploma, and self-paced subjects—and cache them offline in IndexedDB.
          </p>
          <div className="pt-2 relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <label htmlFor="lib-search" className="sr-only">
              Search library books and notes
            </label>
            <input
              id="lib-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search books, chapters, or subjects..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm"
            />
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[190px] bg-slate-100 dark:bg-slate-900">
          <img
            src="/src/assets/images/library_archive_scene_1795862811490.jpg"
            alt="3D architectural isometric miniature library alcove with warm oak shelves and ocean-blue books"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Filter Bar + One-Click Save All Offline */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as const, label: `All (${libraryResources.length})` },
            { id: 'bookmarks' as const, label: `Bookmarked (${bookmarks.length})` },
            { id: 'offline' as const, label: `Offline Saved (${downloadedResourceIds.length})` },
            { id: 'school' as const, label: 'School' },
            { id: 'college' as const, label: 'College' },
            { id: 'university' as const, label: 'University' },
            { id: 'madrasa' as const, label: 'Madrasa' },
            { id: 'diploma' as const, label: 'Diploma' },
            { id: 'other' as const, label: 'Skills' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCatFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                catFilter === f.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={cachingAll || downloadedResourceIds.length >= libraryResources.length}
          onClick={async () => {
            setCachingAll(true);
            try {
              await downloadAllResourcesOffline();
            } finally {
              setCachingAll(false);
            }
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
            downloadedResourceIds.length >= libraryResources.length
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
          }`}
        >
          {downloadedResourceIds.length >= libraryResources.length ? (
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {downloadedResourceIds.length >= libraryResources.length
            ? profile?.language === 'bn'
              ? `সব ${libraryResources.length}টি বই অফলাইনে সেভ আছে`
              : `All ${libraryResources.length} Books Offline Ready`
            : cachingAll
              ? 'Saving…'
              : profile?.language === 'bn'
                ? 'সব বই অফলাইনে সেভ করুন'
                : 'Save All Offline'}
        </button>
      </div>

      {/* Resource Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((res) => {
          const isBookmarked = bookmarks.includes(res.id);
          const isOffline = downloadedResourceIds.includes(res.id);
          const isRecent = recents.includes(res.id);
          return (
            <div
              key={res.id}
              className="card-3d rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {res.subject} · {res.resourceType}
                  </span>
                  <button
                    type="button"
                    aria-label={isBookmarked ? `Remove bookmark for ${res.title}` : `Bookmark ${res.title}`}
                    onClick={() => void toggleBookmarkResource(res.id)}
                    className="p-1 text-slate-400 hover:text-sky-600 cursor-pointer"
                  >
                    {isBookmarked ? <BookmarkCheck className="w-4 h-4 text-sky-600" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>

                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {res.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {res.author} · {res.chapters.length} chapters{isRecent ? ' · Recently read' : ''}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {res.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openReader(res)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 transition cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  Open Reader
                </button>
                <button
                  type="button"
                  onClick={() => void toggleDownloadOffline(res)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
                    isOffline
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {isOffline ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                  {isOffline ? 'Offline' : 'Save'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="card-3d rounded-3xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No library resources match this filter yet.
        </div>
      )}
    </div>
  );
};
