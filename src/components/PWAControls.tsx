import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  HardDriveDownload,
  Laptop,
  Monitor,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useStudyHub } from '../context/StudyHubContext';
import { usePWAInstall } from '../context/PWAInstallContext';
import { getSyncStatusDescriptor } from '../utils/swUpdateManager';
import { buildAppLauncherHtml } from '../utils/lightingThemes';

export { usePWAInstall };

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
  fullWidth?: boolean;
  langOverride?: 'en' | 'bn';
}> = ({ compact = false, fullWidth = false, langOverride }) => {
  const { profile, libraryResources, downloadedResourceIds, downloadAllResourcesOffline } = useStudyHub();
  const { isInstallable, isInstalled, env, appUrl, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [savingOffline, setSavingOffline] = useState(false);
  const [offlineSavedMsg, setOfflineSavedMsg] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadedLauncher, setDownloadedLauncher] = useState(false);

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

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const handleDownloadLauncherFile = () => {
    const html = buildAppLauncherHtml(appUrl, 'STUDY HUB');
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'STUDY-HUB-App.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloadedLauncher(true);
    window.setTimeout(() => setDownloadedLauncher(false), 3500);
  };

  // Hide automatically when running in standalone installed PWA mode
  if (isInstalled) {
    return compact || fullWidth ? null : (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        {lang === 'bn' ? 'অ্যাপ ইনস্টল আছে' : 'App Installed'}
      </span>
    );
  }

  const buttonLabel =
    lang === 'bn'
      ? compact
        ? 'অ্যাপ ডাউনলোড'
        : 'অ্যাপ ডাউনলোড করুন'
      : compact
        ? 'Download App'
        : 'Download App (Offline)';

  return (
    <>
      <button
        type="button"
        data-testid={
          fullWidth
            ? 'pwa-install-btn-sidebar'
            : compact
              ? 'pwa-install-btn-header'
              : 'pwa-install-btn-settings'
        }
        onClick={() => {
          if (isInstallable) {
            void install();
          } else {
            setOfflineSavedMsg(null);
            setShowGuide(true);
          }
        }}
        aria-label={lang === 'bn' ? 'STUDY HUB অ্যাপ ডাউনলোড করুন' : 'Download STUDY HUB App'}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition whitespace-nowrap shrink-0 cursor-pointer bg-gradient-to-r from-indigo-600 to-violet-600 hover:brightness-110 text-white shadow-sm ${
          fullWidth
            ? 'w-full px-3.5 py-2.5 text-xs'
            : compact
              ? 'px-3 py-1.5 text-xs'
              : 'px-3.5 py-2 text-xs'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {compact ? (
          <>
            <span className="sm:hidden">{lang === 'bn' ? 'ডাউনলোড' : 'Get App'}</span>
            <span className="hidden sm:inline">{buttonLabel}</span>
          </>
        ) : (
          <span>{buttonLabel}</span>
        )}
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            data-testid="pwa-install-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3
                    id="pwa-install-title"
                    className="font-display text-lg font-bold text-slate-900 dark:text-white"
                  >
                    {lang === 'bn' ? 'STUDY HUB অ্যাপ ডাউনলোড ও ইনস্টল' : 'Download & Install STUDY HUB App'}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'bn'
                      ? 'ফোন, ম্যাক বা কম্পিউটারে ডাউনলোড করে ইন্টারনেট ছাড়াই পড়াশোনা করুন।'
                      : 'Install directly on Android, iPhone, Mac, or PC to launch fullscreen and study offline.'}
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

              {/* Direct Quick Download Actions (Browser Pop-Out for Iframe + Direct Launcher File) */}
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/70 dark:bg-indigo-950/40 p-3.5 space-y-2.5">
                {env.isInIframe && (
                  <p className="text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
                    {lang === 'bn'
                      ? 'আপনি প্রিভিউ বক্সের ভেতরে আছেন। এক ক্লিকে ফোনে/পিসিতে অ্যাপ ইনস্টল করতে নিচের বাটনে ক্লিক করে সরাসরি ব্রাউজারে খুলুন:'
                      : 'You are viewing inside an embedded preview. Open Study Hub directly in your browser tab to trigger one-tap native App Install:'}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <a
                    href={appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="open-in-browser-install-link"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 text-xs font-semibold transition text-center"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'ব্রাউজারে খুলে ইনস্টল' : 'Open in Browser'}</span>
                  </a>

                  <button
                    type="button"
                    data-testid="download-launcher-file-btn"
                    onClick={handleDownloadLauncherFile}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-800 px-3 py-2 text-xs font-semibold transition cursor-pointer"
                  >
                    {downloadedLauncher ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
                    ) : (
                      <FileDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {downloadedLauncher
                        ? lang === 'bn'
                          ? 'ডাউনলোড হয়েছে!'
                          : 'Launcher Saved!'
                        : lang === 'bn'
                          ? 'অ্যাপ শর্টকাট ডাউনলোড'
                          : 'Download Launcher'}
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-600 dark:text-slate-400">
                  <span className="truncate font-mono-num">{appUrl}</span>
                  <button
                    type="button"
                    onClick={() => void handleCopyUrl()}
                    className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" aria-hidden="true" />
                        {lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        {lang === 'bn' ? 'লিঙ্ক কপি' : 'Copy Link'}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* In-App Browser Notice */}
              {env.isInAppBrowser && (
                <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="leading-relaxed">
                    {lang === 'bn'
                      ? 'আপনি ইন-অ্যাপ ব্রাউজারে আছেন। অ্যাপ ইনস্টল করতে উপরের মেনু থেকে "Open in Safari" বা "Open in Chrome" সিলেক্ট করুন।'
                      : 'You are viewing inside an in-app browser. Open this link in Safari (iOS) or Chrome (Android) to install the app.'}
                  </p>
                </div>
              )}

              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {/* Android Chrome / Samsung Internet */}
                <div
                  className={`rounded-xl p-3 border ${
                    env.recommendedPlatform === 'android'
                      ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/45'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60'
                  }`}
                >
                  <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    {lang === 'bn' ? 'অ্যান্ড্রয়েড (Chrome / Samsung Internet)' : 'Android (Chrome / Samsung Internet)'}
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {lang === 'bn'
                      ? 'Chrome-এর উপরের ডানদিকে মেনু (⋮) ট্যাপ করে "Install app" বা "Add to Home screen" সিলেক্ট করুন।'
                      : 'Tap the browser menu (⋮) in the top right and select "Install app" or "Add to Home screen".'}
                  </p>
                </div>

                {/* iOS Safari */}
                <div
                  className={`rounded-xl p-3 border ${
                    env.recommendedPlatform === 'ios'
                      ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/45'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60'
                  }`}
                >
                  <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    {lang === 'bn' ? 'আইফোন / আইপ্যাড (iOS Safari)' : 'iPhone / iPad (iOS Safari)'}
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {lang === 'bn'
                      ? 'Safari-তে খুলে নিচের Share আইকনে (↑) ট্যাপ করুন এবং "Add to Home Screen" সিলেক্ট করুন।'
                      : 'Open in Safari, tap Share (↑), and select "Add to Home Screen".'}
                  </p>
                </div>

                {/* macOS Safari */}
                <div
                  className={`rounded-xl p-3 border ${
                    env.recommendedPlatform === 'macos-safari'
                      ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/45'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60'
                  }`}
                >
                  <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Laptop className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                    {lang === 'bn' ? 'ম্যাক (macOS Safari)' : 'macOS (Safari)'}
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {lang === 'bn'
                      ? 'Safari মেনু বারে File → "Add to Dock…" অথবা Share বাটন থেকে "Add to Dock" ক্লিক করুন।'
                      : 'In Safari, click File → "Add to Dock…" or Share → "Add to Dock".'}
                  </p>
                </div>

                {/* Desktop Chrome / Edge / Firefox */}
                <div
                  className={`rounded-xl p-3 border ${
                    env.recommendedPlatform === 'desktop' || env.recommendedPlatform === 'firefox'
                      ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/45'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60'
                  }`}
                >
                  <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
                    {lang === 'bn' ? 'কম্পিউটার (Chrome / Edge / Firefox)' : 'Desktop (Chrome / Edge / Firefox)'}
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {lang === 'bn'
                      ? 'Chrome/Edge-এ অ্যাড্রেস বারের Install আইকনে ক্লিক করুন, অথবা উপরের "অ্যাপ শর্টকাট ডাউনলোড" ফাইলটি সেভ করুন।'
                      : 'In Chrome or Edge, click the Install icon in the address bar, or save the "Download Launcher" shortcut above.'}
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

/**
 * Compact, prominent Download App CTA Banner for the Dashboard so learners
 * always spot the Download App option immediately (auto-hides once installed).
 */
export const PWAInstallBanner: React.FC = () => {
  const { profile } = useStudyHub();
  const { isInstalled } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || dismissed) return null;
  const lang = profile?.language ?? 'en';

  return (
    <div
      data-testid="pwa-install-banner"
      className="card-3d rounded-2xl border border-indigo-200/80 dark:border-indigo-800/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm">
          <Download className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
            {lang === 'bn'
              ? 'STUDY HUB অ্যাপ ডাউনলোড করুন (অফলাইন সাপোর্ট)'
              : 'Download STUDY HUB App (Works 100% Offline)'}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {lang === 'bn'
              ? 'ফোন বা কম্পিউটারে ইনস্টল করে ইন্টারনেট ছাড়াই নোট, ফ্ল্যাশকার্ড ও বই পড়ুন।'
              : 'Install on Android, iPhone, Mac, or PC for instant offline access & launcher shortcut.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <PWAInstallButton />
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={lang === 'bn' ? 'ব্যানার বন্ধ করুন' : 'Dismiss download banner'}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const HeaderSyncStatusIcon: React.FC = () => {
  const { profile, firebaseUser } = useStudyHub();
  const isOnline = useOnlineStatus();
  const lang = profile?.language ?? 'en';
  const isCloudSignedIn = Boolean(firebaseUser && firebaseUser.emailVerified);

  const descriptor = getSyncStatusDescriptor({
    isOnline,
    isCloudSignedIn,
    lang,
  });

  const isAmber = descriptor.tone === 'amber';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={descriptor.label}
      title={descriptor.label}
      data-testid="cloud-sync-status"
      data-online={String(isOnline)}
      data-sync-mode={descriptor.mode}
      className={`relative inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors shrink-0 ${
        isAmber
          ? 'border-amber-200 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
          : 'border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
      }`}
    >
      {isOnline ? (
        <Cloud className="w-4 h-4" aria-hidden="true" />
      ) : (
        <CloudOff className="w-4 h-4" aria-hidden="true" />
      )}
      <span
        aria-hidden="true"
        className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ring-white dark:ring-slate-900 ${
          isAmber ? 'bg-amber-500' : 'bg-emerald-500'
        }`}
      />
    </div>
  );
};

export const OfflineIndicator: React.FC = () => {
  const { profile, pendingSyncCount } = useStudyHub();
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  const lang = profile?.language ?? 'en';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-indicator"
      className="fixed bottom-20 lg:bottom-5 left-4 lg:left-72 z-50 flex items-center gap-2 rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>
        {lang === 'bn'
          ? 'অফলাইন মোড — পরিবর্তনগুলো লোকালে সংরক্ষিত হচ্ছে'
          : 'Offline Mode — Changes saved locally'}
        {pendingSyncCount > 0 ? ` (${pendingSyncCount} queued)` : ''}
      </span>
    </div>
  );
};
