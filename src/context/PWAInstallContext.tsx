import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { detectInstallEnvironment, type InstallEnvironment } from '../utils/lightingThemes';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PWAInstallContextValue {
  isInstallable: boolean;
  isInstalled: boolean;
  env: InstallEnvironment;
  appUrl: string;
  install: () => Promise<boolean>;
}

const PWAInstallContext = createContext<PWAInstallContextValue | null>(null);

function checkStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function checkInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/**
 * Mounted ONCE at the application root so `beforeinstallprompt` is captured
 * cleanly by a single listener and shared across Header, Sidebar, Dashboard, and Settings.
 */
export const PWAInstallProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => checkStandalone());
  const [env, setEnv] = useState<InstallEnvironment>(() =>
    detectInstallEnvironment(
      typeof navigator !== 'undefined' ? navigator.userAgent : '',
      checkStandalone(),
      checkInIframe()
    )
  );
  const [appUrl, setAppUrl] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.origin + '/' : '/'
  );

  useEffect(() => {
    const standalone = checkStandalone();
    const inIframe = checkInIframe();
    setIsInstalled(standalone);
    setAppUrl(window.location.origin + '/');
    setEnv(detectInstallEnvironment(window.navigator.userAgent, standalone, inIframe));

    const displayQuery = window.matchMedia('(display-mode: standalone)');
    const onDisplayChange = (ev: MediaQueryListEvent) => {
      setIsInstalled(ev.matches);
      setEnv(detectInstallEnvironment(window.navigator.userAgent, ev.matches, checkInIframe()));
    };

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setEnv(detectInstallEnvironment(window.navigator.userAgent, true, checkInIframe()));
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    displayQuery.addEventListener?.('change', onDisplayChange);

    // Proactively request persistent storage so IndexedDB notes & offline books survive eviction
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      void navigator.storage.persist().catch(() => {});
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      displayQuery.removeEventListener?.('change', onDisplayChange);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const value = useMemo<PWAInstallContextValue>(
    () => ({
      isInstallable: Boolean(deferredPrompt),
      isInstalled,
      env,
      appUrl,
      install,
    }),
    [deferredPrompt, isInstalled, env, appUrl, install]
  );

  return <PWAInstallContext.Provider value={value}>{children}</PWAInstallContext.Provider>;
};

export function usePWAInstall(): PWAInstallContextValue {
  const ctx = useContext(PWAInstallContext);
  if (!ctx) {
    throw new Error('usePWAInstall must be used within PWAInstallProvider');
  }
  return ctx;
}
