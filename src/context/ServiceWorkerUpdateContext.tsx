import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import {
  INITIAL_SW_UPDATE_STATE,
  SWUpdateState,
  shouldPollForUpdate,
  shouldShowUpdatePrompt,
  swUpdateReducer,
} from '../utils/swUpdateManager';

const HOURLY_CHECK_MS = 60 * 60 * 1000;
const VISIBILITY_CHECK_THROTTLE_MS = 5 * 60 * 1000;
const OFFLINE_TOAST_DURATION_MS = 6000;

export interface ServiceWorkerUpdateContextValue {
  state: SWUpdateState;
  showPrompt: boolean;
  isSupported: boolean;
  checkForUpdates: () => Promise<boolean>;
  applyUpdate: () => Promise<void>;
  dismissPrompt: () => void;
  reopenPrompt: () => void;
}

const ServiceWorkerUpdateContext = createContext<ServiceWorkerUpdateContextValue | null>(null);

export const ServiceWorkerUpdateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(swUpdateReducer, INITIAL_SW_UPDATE_STATE);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const lastPollAtRef = useRef<number | null>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    'serviceWorker' in navigator;

  const {
    needRefresh: [swNeedRefresh, setSwNeedRefresh],
    offlineReady: [swOfflineReady, setSwOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      registrationRef.current = registration;
      lastPollAtRef.current = Date.now();

      // If an updated worker is already waiting when the app boots, notify immediately
      if (registration.waiting) {
        dispatch({ type: 'NEED_REFRESH' });
      }
    },
    onNeedRefresh() {
      dispatch({ type: 'NEED_REFRESH' });
    },
    onOfflineReady() {
      dispatch({ type: 'OFFLINE_READY' });
    },
    onRegisterError(error) {
      console.warn('Service worker registration error:', error);
    },
  });

  // Mirror reactive flags from vite-plugin-pwa into our state machine
  useEffect(() => {
    if (swNeedRefresh) {
      dispatch({ type: 'NEED_REFRESH' });
    }
  }, [swNeedRefresh]);

  useEffect(() => {
    if (swOfflineReady) {
      dispatch({ type: 'OFFLINE_READY' });
    }
  }, [swOfflineReady]);

  // Auto-clear the brief offline-ready confirmation toast so it never lingers
  useEffect(() => {
    if (!state.offlineReady || state.needRefresh) return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'CLEAR_OFFLINE_READY' });
      setSwOfflineReady(false);
    }, OFFLINE_TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [state.offlineReady, state.needRefresh, setSwOfflineReady]);

  // Listen for custom service-worker update notifications (useful for multi-tab sync & E2E verification)
  useEffect(() => {
    const handleCustomUpdate = () => {
      dispatch({ type: 'NEED_REFRESH' });
    };
    window.addEventListener('studyhub:sw-update-available', handleCustomUpdate);
    return () => {
      window.removeEventListener('studyhub:sw-update-available', handleCustomUpdate);
    };
  }, []);

  const checkForUpdates = useCallback(async (): Promise<boolean> => {
    const now = Date.now();
    lastPollAtRef.current = now;
    dispatch({ type: 'CHECK_START' });

    if (!isSupported) {
      dispatch({ type: 'CHECK_COMPLETE', hasUpdate: false, now });
      return false;
    }

    try {
      let reg = registrationRef.current;
      if (!reg) {
        reg = (await navigator.serviceWorker.getRegistration()) ?? null;
        registrationRef.current = reg;
      }

      if (!reg) {
        dispatch({ type: 'CHECK_COMPLETE', hasUpdate: false, now });
        return false;
      }

      await reg.update();

      const hasUpdate = Boolean(reg.waiting || swNeedRefresh);
      dispatch({ type: 'CHECK_COMPLETE', hasUpdate, now });
      return hasUpdate;
    } catch {
      dispatch({ type: 'CHECK_COMPLETE', hasUpdate: Boolean(swNeedRefresh), now });
      return Boolean(swNeedRefresh);
    }
  }, [isSupported, swNeedRefresh]);

  // Periodic background update check (hourly + when tab regains focus after >= 5 minutes)
  useEffect(() => {
    if (!isSupported) return;

    const runBackgroundCheck = (minIntervalMs: number) => {
      const reg = registrationRef.current;
      if (!reg) return;
      const shouldCheck = shouldPollForUpdate({
        now: Date.now(),
        lastCheckedAt: lastPollAtRef.current,
        minIntervalMs,
        isOnline: typeof navigator === 'undefined' ? true : navigator.onLine,
        isVisible: typeof document === 'undefined' ? true : document.visibilityState === 'visible',
      });
      if (!shouldCheck) return;
      lastPollAtRef.current = Date.now();
      void reg.update().catch(() => {
        // Ignore transient network errors during silent background checks
      });
    };

    const intervalId = window.setInterval(() => {
      runBackgroundCheck(HOURLY_CHECK_MS);
    }, HOURLY_CHECK_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        runBackgroundCheck(VISIBILITY_CHECK_THROTTLE_MS);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isSupported]);

  const applyUpdate = useCallback(async () => {
    dispatch({ type: 'APPLY_UPDATE_START' });
    try {
      const hadWaitingWorker = Boolean(registrationRef.current?.waiting);
      await updateServiceWorker(true);

      // If a real waiting worker was activated, wait briefly for controllerchange reload, then fallback
      if (hadWaitingWorker) {
        window.setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        // Reload to ensure the latest bundle is active when invoked manually
        window.location.reload();
      }
    } catch (err) {
      dispatch({
        type: 'APPLY_UPDATE_ERROR',
        message:
          err instanceof Error
            ? err.message
            : 'Could not activate the new version. Please reload the page.',
      });
    }
  }, [updateServiceWorker]);

  const dismissPrompt = useCallback(() => {
    dispatch({ type: 'DISMISS' });
    setSwOfflineReady(false);
    if (!registrationRef.current?.waiting) {
      setSwNeedRefresh(false);
    }
  }, [setSwNeedRefresh, setSwOfflineReady]);

  const reopenPrompt = useCallback(() => {
    dispatch({ type: 'REOPEN_PROMPT' });
  }, []);

  const showPrompt = useMemo(() => shouldShowUpdatePrompt(state), [state]);

  const value = useMemo<ServiceWorkerUpdateContextValue>(
    () => ({
      state,
      showPrompt,
      isSupported,
      checkForUpdates,
      applyUpdate,
      dismissPrompt,
      reopenPrompt,
    }),
    [state, showPrompt, isSupported, checkForUpdates, applyUpdate, dismissPrompt, reopenPrompt]
  );

  return (
    <ServiceWorkerUpdateContext.Provider value={value}>
      {children}
    </ServiceWorkerUpdateContext.Provider>
  );
};

export function useServiceWorkerUpdate(): ServiceWorkerUpdateContextValue {
  const ctx = useContext(ServiceWorkerUpdateContext);
  if (!ctx) {
    throw new Error('useServiceWorkerUpdate must be used within ServiceWorkerUpdateProvider');
  }
  return ctx;
}
