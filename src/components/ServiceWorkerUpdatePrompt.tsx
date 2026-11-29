import React from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, Sparkles, X } from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { useServiceWorkerUpdate } from '../context/ServiceWorkerUpdateContext';

export const ServiceWorkerUpdatePrompt: React.FC = () => {
  const { profile } = useStudyHub();
  const { state, showPrompt, applyUpdate, dismissPrompt } = useServiceWorkerUpdate();

  if (!showPrompt) return null;

  const lang = profile?.language ?? 'en';
  const isUpdating = state.status === 'updating';
  const isError = state.status === 'error';
  const isUpdateNotice = state.needRefresh || isUpdating || isError;

  if (!isUpdateNotice && state.offlineReady) {
    return (
      <aside
        role="status"
        aria-live="polite"
        data-testid="sw-offline-ready-toast"
        className="fixed bottom-20 lg:bottom-5 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200/90 dark:border-emerald-800/80 shadow-xl shadow-slate-900/10 dark:shadow-slate-950/50 p-4 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {lang === 'bn' ? 'অফলাইন মোড প্রস্তুত' : 'Ready for offline study'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {lang === 'bn'
                ? 'STUDY HUB এখন ইন্টারনেট ছাড়াও চলবে।'
                : 'STUDY HUB is cached for offline access.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissPrompt}
          aria-label={lang === 'bn' ? 'বিজ্ঞপ্তি বন্ধ করুন' : 'Dismiss offline notification'}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </aside>
    );
  }

  return (
    <aside
      role="alertdialog"
      aria-live="polite"
      aria-labelledby="sw-update-title"
      aria-describedby="sw-update-desc"
      data-testid="sw-update-prompt"
      className="fixed bottom-20 lg:bottom-5 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200/90 dark:border-indigo-800/80 shadow-2xl shadow-indigo-950/15 dark:shadow-slate-950/70"
    >
      {/* Subtle top brand gradient bar */}
      <div
        aria-hidden="true"
        className={`h-1 w-full bg-gradient-to-r ${
          isError
            ? 'from-rose-500 via-amber-500 to-rose-500'
            : 'from-indigo-600 via-violet-500 to-sky-500'
        }`}
      />

      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isError
                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                : 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400'
            }`}
          >
            {isError ? (
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            ) : isUpdating ? (
              <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h2
                id="sw-update-title"
                className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug"
              >
                {isError
                  ? lang === 'bn'
                    ? 'আপডেট সম্পন্ন করা যায়নি'
                    : 'Update could not finish'
                  : lang === 'bn'
                    ? 'STUDY HUB-এর নতুন সংস্করণ উপলব্ধ'
                    : 'New version of STUDY HUB'}
              </h2>
              <button
                type="button"
                disabled={isUpdating}
                onClick={dismissPrompt}
                aria-label={lang === 'bn' ? 'আপডেট বিজ্ঞপ্তি বন্ধ করুন' : 'Dismiss update notification'}
                className="-mt-1 -mr-1 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p
              id="sw-update-desc"
              className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300"
            >
              {isError
                ? state.errorMessage ||
                  (lang === 'bn'
                    ? 'পৃষ্ঠাটি রিলোড করে আবার চেষ্টা করুন।'
                    : 'Please try updating again to load the latest version.')
                : lang === 'bn'
                  ? 'নতুন ফিচার, উন্নত পারফরম্যান্স ও বাগ ফিক্স পেতে এখনই অ্যাপটি রিফ্রেশ করুন।'
                  : 'Refresh now to get the latest study features, improvements, and fixes.'}
            </p>

            <div className="mt-3.5 flex items-center gap-2">
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => void applyUpdate()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white px-3.5 py-2 text-xs font-semibold shadow-sm transition cursor-pointer whitespace-nowrap"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isUpdating ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {isUpdating
                  ? lang === 'bn'
                    ? 'আপডেট হচ্ছে…'
                    : 'Updating…'
                  : isError
                    ? lang === 'bn'
                      ? 'আবার চেষ্টা করুন'
                      : 'Retry Update'
                    : lang === 'bn'
                      ? 'এখনই আপডেট করুন'
                      : 'Update Now'}
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={dismissPrompt}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-50 transition cursor-pointer whitespace-nowrap"
              >
                {lang === 'bn' ? 'পরে' : 'Later'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
