import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Download, HardDriveDownload, Monitor, Smartphone, WifiOff, X } from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));
    setIsAndroid(/android/.test(ua));

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return { isInstallable: !!deferredPrompt, isInstalled, isIOS, isAndroid, install };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const PWAInstallButton: React.FC<{
  compact?: boolean;
  langOverride?: 'en' | 'bn';
}> = ({ compact = false, langOverride }) => {
  const { profile, libraryResources, downloadedResourceIds, downloadAllResourcesOffline } = useStudyHub();
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [savingOffline, setSavingOffline] = useState(false);
  const [offlineSavedMsg, setOfflineSavedMsg] = useState<string | null>(null);

  const lang = langOverride ?? profile?.language ?? 'en';
  const allSavedOffline =
    libraryResources.length > 0 && downloadedResourceIds.length >= libraryResources.length;

  const handleSaveAllOffline = async () => {
    setSavingOffline(true);
    try {
      const count = await downloadAllResourcesOffline();
      setOfflineSavedMsg(
        lang === 'bn'
          ? `${count}টি বই ও আপনার সব নোট অফলাইনের জন্য সংরক্ষিত হয়েছে!`
          : `All ${count} study books & your workspace data are saved for offline use!`
      );
    } finally {
      setSavingOffline(false);
    }
  };

  if (isInstalled) {
    return compact ? null : (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        {lang === 'bn' ? 'অ্যাপ ইনস্টল আছে' : 'App Installed'}
      </span>
    );
  }

  const buttonLabel = isInstallable
    ? lang === 'bn'
      ? 'অ্যাপ ডাউনলোড'
      : 'Download App'
    : lang === 'bn'
      ? 'অ্যাপ ডাউনলোড'
      : compact
        ? 'Download App'
        : 'Download App (Offline)';

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (isInstallable) {
            void install();
          } else {
            setOfflineSavedMsg(null);
            setShowGuide(true);
          }
        }}
        aria-label={lang === 'bn' ? 'STUDY HUB অ্যাপ ডাউনলোড করুন' : 'Download STUDY HUB App'}
        className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
          compact
            ? 'bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 text-xs shadow-sm'
            : 'bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 text-xs shadow-sm'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{buttonLabel}</span>
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            data-testid="pwa-install-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
            onClick={() => setShowGuide(false)}
          >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="pwa-install-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  {lang === 'bn' ? 'STUDY HUB অ্যাপ ডাউনলোড ও অফলাইন সেটআপ' : 'Download STUDY HUB App'}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'bn'
                    ? 'ফোন বা কম্পিউটারে ইনস্টল করে ইন্টারনেট ছাড়াই পড়াশোনা করুন।'
                    : 'Install on your phone or computer and study anytime without internet.'}
                </p>
              </div>
              <button
                type="button"
                aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Close download dialog'}
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div
                className={`rounded-xl p-3.5 border ${
                  isAndroid || (!isIOS && !isAndroid)
                    ? 'border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60'
                }`}
              >
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  {lang === 'bn' ? 'অ্যান্ড্রয়েড (Chrome)' : 'Android (Chrome)'}
                </p>
                <p className="mt-1 leading-relaxed">
                  {lang === 'bn'
                    ? 'ব্রাউজারের উপরের ডানদিকে মেনু (⋮) ট্যাপ করে "Install app" বা "Add to Home screen" সিলেক্ট করুন।'
                    : 'Tap the Chrome menu (⋮) in the top right and select "Install app" or "Add to Home screen".'}
                </p>
              </div>

              <div
                className={`rounded-xl p-3.5 border ${
                  isIOS
                    ? 'border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60'
                }`}
              >
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  {lang === 'bn' ? 'আইফোন / আইপ্যাড (Safari)' : 'iPhone / iPad (Safari)'}
                </p>
                <p className="mt-1 leading-relaxed">
                  {lang === 'bn'
                    ? 'Safari-এর নিচে Share বাটনে ট্যাপ করুন, তারপর "Add to Home Screen" সিলেক্ট করুন।'
                    : 'Tap the Share button in Safari, then scroll down and tap "Add to Home Screen".'}
                </p>
              </div>

              <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
                  {lang === 'bn' ? 'কম্পিউটার (Chrome / Edge)' : 'Desktop (Chrome / Edge)'}
                </p>
                <p className="mt-1 leading-relaxed">
                  {lang === 'bn'
                    ? 'অ্যাড্রেস বারের ডানদিকের Install আইকনে ক্লিক করে সরাসরি অ্যাপ হিসেবে সেভ করুন।'
                    : 'Click the Install icon in the right side of the browser address bar to install as a desktop app.'}
                </p>
              </div>
            </div>

            {/* One-Click Full Offline Storage Preparation */}
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                    <HardDriveDownload className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    {lang === 'bn' ? 'অফলাইন ব্যবহারের প্রস্তুতি' : 'Offline Access Ready'}
                  </p>
                  <p className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                    {lang === 'bn'
                      ? `${downloadedResourceIds.length}/${libraryResources.length}টি লাইব্রেরি বই ও সব নোট অফলাইনে সেভ আছে`
                      : `${downloadedResourceIds.length}/${libraryResources.length} library books & notes cached locally`}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingOffline}
                  onClick={() => void handleSaveAllOffline()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {allSavedOffline ? (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {savingOffline
                    ? lang === 'bn'
                      ? 'সেভ হচ্ছে…'
                      : 'Saving…'
                    : allSavedOffline
                      ? lang === 'bn'
                        ? 'সব সেভ আছে'
                        : 'All Saved'
                      : lang === 'bn'
                        ? 'সব অফলাইনে সেভ'
                        : 'Save All Offline'}
                </button>
              </div>
              {offlineSavedMsg && (
                <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {offlineSavedMsg}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 py-2.5 text-xs font-semibold hover:opacity-90 transition cursor-pointer"
            >
              {lang === 'bn' ? 'ঠিক আছে' : 'Done'}
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const { profile } = useStudyHub();
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  const lang = profile?.language ?? 'en';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-indicator"
      className="fixed bottom-20 lg:bottom-5 left-4 lg:left-72 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>
        {lang === 'bn'
          ? 'অফলাইন মোড — নোট, ফ্ল্যাশকার্ড ও বই অফলাইনে চালু আছে'
          : 'Offline Mode — Notes, Flashcards & Library ready offline'}
      </span>
    </div>
  );
};
