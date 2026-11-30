import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  Globe,
  Info,
  Landmark,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Phone,
  RotateCw,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import {
  filterGovtPortals,
  GOVT_PORTAL_CATEGORIES,
  GOVT_STUDENT_PORTALS,
  type GovtPortalCategory,
  type GovtPortalItem,
} from '../data/govtPortals';
import { toBengaliDigits } from '../utils/clockAlarmEngine';
import { GovtExamCalendarModule } from './GovtExamCalendarModule';

const FEATURED_PORTAL_IDS = [
  'ministry-of-education',
  'bteb-portal',
  'dte-techedu',
  'tmed-technical-division',
  'education-board-results',
  'nctb-books',
];

function buildInAppProxyUrl(portalUrl: string, lang: 'en' | 'bn', reloadKey: number): string {
  return `/api/govt-portal/view?url=${encodeURIComponent(portalUrl)}&lang=${lang}&_r=${reloadKey}`;
}

export const GovtServicesView: React.FC = () => {
  const { profile } = useStudyHub();
  const lang = profile?.language ?? 'bn';

  const [category, setCategory] = useState<GovtPortalCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedPortalId, setExpandedPortalId] = useState<string | null>(null);
  const [expandedTall, setExpandedTall] = useState(false);
  const [loadingPortalId, setLoadingPortalId] = useState<string | null>(null);
  const [iframeReloadKeys, setIframeReloadKeys] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visiblePortals = useMemo(
    () => filterGovtPortals(GOVT_STUDENT_PORTALS, category, searchQuery),
    [category, searchQuery]
  );

  const featuredPortals = useMemo(
    () =>
      FEATURED_PORTAL_IDS.map((id) => GOVT_STUDENT_PORTALS.find((p) => p.id === id)).filter(
        (p): p is GovtPortalItem => Boolean(p)
      ),
    []
  );

  const handleTogglePreview = (portalId: string) => {
    setExpandedPortalId((prev) => {
      const next = prev === portalId ? null : portalId;
      setLoadingPortalId(next);
      return next;
    });
  };

  const handleOpenPortalInViewer = (portalId: string) => {
    setCategory('all');
    setSearchQuery('');
    setExpandedPortalId(portalId);
    setLoadingPortalId(portalId);
    window.setTimeout(() => {
      const target = document.querySelector(`[data-testid="govt-portal-card-${portalId}"]`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleRetryIframe = (portalId: string) => {
    setLoadingPortalId(portalId);
    setIframeReloadKeys((prev) => ({
      ...prev,
      [portalId]: (prev[portalId] ?? 0) + 1,
    }));
  };

  const handleShareOrCopy = async (portal: GovtPortalItem) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: lang === 'bn' ? portal.titleBn : portal.titleEn,
          url: portal.url,
        });
        return;
      }
    } catch {
      // Fall back to clipboard copy
    }
    try {
      await navigator.clipboard.writeText(portal.url);
      setCopiedId(portal.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === portal.id ? null : cur)), 2000);
    } catch {
      // Graceful fallback
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#121622] p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Landmark className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {lang === 'bn' ? 'সরকারি সেবা' : 'Government Student Services'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                {lang === 'bn'
                  ? '৬ষ্ঠ–১২শ শ্রেণি ও ডিপ্লোমা শিক্ষার্থীদের সকল সরকারি ওয়েবসাইট, পরীক্ষার ক্যালেন্ডার ও রেজাল্ট সরাসরি অ্যাপ থেকেই দেখুন।'
                  : 'Browse official Bangladesh education portals, exam schedules, and board results directly inside the app or in a new tab.'}
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="govt-portal-search"
              placeholder={
                lang === 'bn'
                  ? 'মন্ত্রণালয়, বোর্ড, রেজাল্ট বা বই খুঁজুন…'
                  : 'Search Ministry, BTEB, DTE, results…'
              }
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </section>

      {/* Government Exam Calendar (Prioritized for Diploma Students) */}
      <GovtExamCalendarModule
        searchQuery={searchQuery}
        onOpenPortalInViewer={handleOpenPortalInViewer}
      />

      {/* Centralized Govt Portal Section */}
      <section
        data-testid="govt-portal-section"
        aria-label={lang === 'bn' ? 'সরকারি পোর্টাল' : 'Govt Portal'}
        className="space-y-4"
      >
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#121622] p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {lang === 'bn' ? 'সরকারি পোর্টাল' : 'Govt Portal'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {lang === 'bn'
                    ? 'শিক্ষা মন্ত্রণালয়, বাকাশিবো (BTEB), ডিটিই (DTE), বোর্ড রেজাল্ট ও এনসিটিবি — অ্যাপের ভেতরেই লাইভ দেখুন অথবা নতুন ট্যাবে খুলুন।'
                    : 'Curated official Bangladesh education websites — view live right inside Study Hub or open directly in a new tab.'}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
              {lang === 'bn'
                ? `মোট ${toBengaliDigits(visiblePortals.length)}টি অফিশিয়াল পোর্টাল`
                : `${visiblePortals.length} official portals`}
            </span>
          </div>

          {/* Quick-Launch Essential Education Links (New Tab + Instant In-App View) */}
          <div
            data-testid="govt-portal-quick-links"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
          >
            {featuredPortals.map((portal) => (
              <div
                key={portal.id}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-900/75 px-3.5 py-2.5 flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {lang === 'bn' ? portal.titleBn : portal.titleEn}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num truncate">
                    {portal.domain}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenPortalInViewer(portal.id)}
                    data-testid={`quick-view-inapp-${portal.id}`}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition cursor-pointer whitespace-nowrap"
                  >
                    {lang === 'bn' ? 'অ্যাপে দেখুন' : 'View'}
                  </button>
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`quick-external-${portal.id}`}
                    aria-label={
                      lang === 'bn'
                        ? `${portal.titleBn} নতুন ট্যাবে খুলুন`
                        : `Open ${portal.titleEn} in new tab`
                    }
                    className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label={lang === 'bn' ? 'সরকারি পোর্টালের বিভাগ' : 'Govt portal categories'}
            className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 border-t border-slate-100 dark:border-slate-800/80"
          >
            {GOVT_PORTAL_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                  }`}
                >
                  {lang === 'bn' ? cat.labelBn : cat.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Portal Cards */}
        {visiblePortals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#121622] p-10 text-center">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {lang === 'bn'
                ? 'আপনার খোঁজা নামের কোনো সরকারি ওয়েবসাইট পাওয়া যায়নি।'
                : 'No government portal matched your search.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {visiblePortals.map((portal) => {
              const isOpen = expandedPortalId === portal.id;
              const reloadKey = iframeReloadKeys[portal.id] ?? 0;
              const isLoading = loadingPortalId === portal.id;
              const isCopied = copiedId === portal.id;
              const title = lang === 'bn' ? portal.titleBn : portal.titleEn;
              const department = lang === 'bn' ? portal.departmentBn : portal.departmentEn;
              const description = lang === 'bn' ? portal.descriptionBn : portal.descriptionEn;
              const services = lang === 'bn' ? portal.servicesBn : portal.servicesEn;
              const hotline = lang === 'bn' ? portal.hotlineBn : portal.hotlineEn;
              const proxiedSrc = buildInAppProxyUrl(portal.url, lang, reloadKey);

              return (
                <div
                  key={portal.id}
                  data-testid={`govt-portal-card-${portal.id}`}
                  className={`space-y-3 scroll-mt-20 ${isOpen ? 'lg:col-span-2' : ''}`}
                >
                  {/* Official Govt Service Card */}
                  <article className="rounded-2xl border border-slate-200/90 dark:border-slate-800/95 bg-white dark:bg-[#141720] p-5 shadow-xs space-y-4">
                    {/* Top Emblem + Title + Blue Ministry Subtitle */}
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/12 dark:bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0">
                        <Landmark className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                          {title}
                        </h3>
                        <p className="text-xs sm:text-sm font-semibold text-sky-600 dark:text-sky-400 mt-0.5">
                          {department}
                        </p>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {description}
                    </p>

                    {/* 3 Checkmark Highlights */}
                    <ul className="space-y-1.5">
                      {services.map((line, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-sky-500 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Official Hotline Strip */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50 dark:bg-slate-900/80 px-4 py-2.5 flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {lang === 'bn' ? 'অফিসিয়াল হটলাইন' : 'Official Hotline'}
                      </span>
                      <a
                        href={`tel:${portal.hotlineEn.replace(/[^0-9+]/g, '')}`}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:underline font-mono-num"
                      >
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{hotline}</span>
                      </a>
                    </div>

                    {/* 3-Button Action Row */}
                    <div className="flex items-center gap-2.5 pt-0.5">
                      <a
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 transition whitespace-nowrap"
                      >
                        <span>{lang === 'bn' ? 'সরাসরি ব্রাউজারে' : 'Open New Tab'}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={() => void handleShareOrCopy(portal)}
                        aria-label={
                          lang === 'bn'
                            ? 'ওয়েবসাইটের লিংক কপি বা শেয়ার করুন'
                            : 'Copy or share portal link'
                        }
                        title={
                          isCopied
                            ? lang === 'bn'
                              ? 'লিংক কপি হয়েছে'
                              : 'Link copied'
                            : lang === 'bn'
                              ? 'লিংক শেয়ার/কপি করুন'
                              : 'Share or copy link'
                        }
                        className={`p-2.5 rounded-xl border transition shrink-0 cursor-pointer ${
                          isCopied
                            ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                            : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {isCopied ? (
                          <Check className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Share2 className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePreview(portal.id)}
                        data-testid={`govt-portal-toggle-${portal.id}`}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white transition whitespace-nowrap cursor-pointer ${
                          isOpen
                            ? 'bg-rose-600 hover:bg-rose-500'
                            : 'bg-emerald-600 hover:bg-emerald-500'
                        }`}
                      >
                        {isOpen ? (
                          <>
                            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{lang === 'bn' ? 'বন্ধ' : 'Close'}</span>
                          </>
                        ) : (
                          <>
                            <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{lang === 'bn' ? 'অ্যাপেই দেখুন' : 'View In App'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>

                  {/* Embedded In-App Browser Frame powered by Secure Allowlisted Proxy */}
                  {isOpen && (
                    <div
                      data-testid={`govt-portal-frame-${portal.id}`}
                      className="rounded-2xl border border-slate-300 dark:border-slate-800 bg-slate-900 text-white overflow-hidden shadow-lg"
                    >
                      {/* Browser Chrome Bar */}
                      <div className="px-3.5 py-2.5 bg-[#161923] border-b border-slate-800 flex items-center gap-2.5">
                        {/* Traffic Light Dots */}
                        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                          <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                          <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                        </div>

                        {/* URL Pill */}
                        <div className="flex-1 min-w-0 flex items-center justify-between gap-2 rounded-lg bg-[#0d1017] border border-slate-800 px-3 py-1.5">
                          <span className="inline-flex items-center gap-1.5 min-w-0 text-xs text-slate-300 font-mono-num truncate">
                            <Lock
                              className="w-3.5 h-3.5 text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">{portal.domain}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRetryIframe(portal.id)}
                            aria-label={lang === 'bn' ? 'পুনরায় লোড করুন' : 'Reload page'}
                            className="text-slate-400 hover:text-white transition cursor-pointer shrink-0"
                          >
                            <RotateCw
                              className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-400' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        {/* Toolbar Actions */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setExpandedTall((prev) => !prev)}
                            aria-label={
                              lang === 'bn'
                                ? expandedTall
                                  ? 'স্বাভাবিক মাপ'
                                  : 'বড় স্ক্রিন'
                                : expandedTall
                                  ? 'Compact view'
                                  : 'Expand height'
                            }
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                          >
                            {expandedTall ? (
                              <Minimize2 className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Maximize2 className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                          <a
                            href={portal.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={lang === 'bn' ? 'নতুন ট্যাবে খুলুন' : 'Open in new tab'}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                          >
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedPortalId(null);
                              setLoadingPortalId(null);
                            }}
                            aria-label={lang === 'bn' ? 'প্রিভিউ বন্ধ করুন' : 'Close preview'}
                            className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 cursor-pointer"
                          >
                            <X className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Proxied Sandboxed Iframe Viewport (renders X-Frame-Options blocked govt sites cleanly inside the app!) */}
                      <div
                        className={`bg-white relative w-full transition-all ${
                          expandedTall ? 'h-[620px] sm:h-[700px]' : 'h-[420px] sm:h-[520px]'
                        }`}
                      >
                        {isLoading && (
                          <div className="absolute inset-0 z-10 bg-slate-900/90 flex flex-col items-center justify-center gap-2.5 text-center p-4">
                            <Loader2 className="w-7 h-7 animate-spin text-emerald-400" aria-hidden="true" />
                            <p className="text-xs sm:text-sm font-medium text-slate-200">
                              {lang === 'bn'
                                ? `${portal.domain} অ্যাপের ভেতরে লোড হচ্ছে…`
                                : `Loading ${portal.domain} inside Study Hub…`}
                            </p>
                          </div>
                        )}
                        <iframe
                          key={`${portal.id}-${reloadKey}-${lang}`}
                          src={proxiedSrc}
                          title={title}
                          onLoad={() =>
                            setLoadingPortalId((cur) => (cur === portal.id ? null : cur))
                          }
                          className="w-full h-full border-0 bg-white"
                          sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Footer Notice + Retry / Open in Browser Buttons */}
                      <div className="p-3.5 bg-[#161923] border-t border-slate-800 space-y-3">
                        <p className="flex items-center justify-center gap-2 text-xs text-slate-300 text-center">
                          <Info className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
                          <span>
                            {lang === 'bn'
                              ? 'অফিশিয়াল পোর্টালটি সরাসরি অ্যাপের ভেতরেই দেখানো হচ্ছে — প্রয়োজনে নতুন ট্যাবেও খুলতে পারবেন'
                              : 'Viewing official portal live inside Study Hub — you can also open it in a new browser tab'}
                          </span>
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleRetryIframe(portal.id)}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs sm:text-sm font-semibold text-slate-100 transition cursor-pointer"
                          >
                            <RotateCw className="w-4 h-4" aria-hidden="true" />
                            <span>{lang === 'bn' ? 'আবার চেষ্টা' : 'Reload Page'}</span>
                          </button>
                          <a
                            href={portal.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs sm:text-sm font-semibold text-white transition"
                          >
                            <span>{lang === 'bn' ? 'ব্রাউজারে খুলুন' : 'Open in New Tab'}</span>
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
