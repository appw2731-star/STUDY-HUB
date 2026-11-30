export type SWUpdateStatus =
  | 'idle'
  | 'checking'
  | 'update-available'
  | 'updating'
  | 'up-to-date'
  | 'offline-ready'
  | 'error';

export interface SWUpdateState {
  status: SWUpdateStatus;
  needRefresh: boolean;
  offlineReady: boolean;
  dismissed: boolean;
  lastCheckedAt: number | null;
  errorMessage: string | null;
}

export type SWUpdateAction =
  | { type: 'NEED_REFRESH' }
  | { type: 'OFFLINE_READY' }
  | { type: 'CLEAR_OFFLINE_READY' }
  | { type: 'CHECK_START' }
  | { type: 'CHECK_COMPLETE'; hasUpdate: boolean; now: number }
  | { type: 'APPLY_UPDATE_START' }
  | { type: 'APPLY_UPDATE_ERROR'; message: string }
  | { type: 'DISMISS' }
  | { type: 'REOPEN_PROMPT' };

export const INITIAL_SW_UPDATE_STATE: SWUpdateState = {
  status: 'idle',
  needRefresh: false,
  offlineReady: false,
  dismissed: false,
  lastCheckedAt: null,
  errorMessage: null,
};

export function swUpdateReducer(
  state: SWUpdateState,
  action: SWUpdateAction
): SWUpdateState {
  switch (action.type) {
    case 'NEED_REFRESH':
      return {
        ...state,
        status: 'update-available',
        needRefresh: true,
        dismissed: false,
        errorMessage: null,
      };

    case 'OFFLINE_READY':
      return {
        ...state,
        offlineReady: true,
        dismissed: state.needRefresh ? state.dismissed : false,
        status: state.needRefresh ? state.status : 'offline-ready',
        errorMessage: null,
      };

    case 'CLEAR_OFFLINE_READY':
      return {
        ...state,
        offlineReady: false,
        status: state.status === 'offline-ready' ? 'idle' : state.status,
      };

    case 'CHECK_START':
      if (state.status === 'updating') return state;
      return {
        ...state,
        status: 'checking',
        errorMessage: null,
      };

    case 'CHECK_COMPLETE': {
      const hasUpdate = action.hasUpdate || state.needRefresh;
      return {
        ...state,
        status: hasUpdate ? 'update-available' : 'up-to-date',
        needRefresh: hasUpdate,
        dismissed: action.hasUpdate ? false : state.dismissed,
        lastCheckedAt: action.now,
        errorMessage: null,
      };
    }

    case 'APPLY_UPDATE_START':
      return {
        ...state,
        status: 'updating',
        dismissed: false,
        errorMessage: null,
      };

    case 'APPLY_UPDATE_ERROR':
      return {
        ...state,
        status: 'error',
        needRefresh: true,
        dismissed: false,
        errorMessage: action.message,
      };

    case 'DISMISS':
      return {
        ...state,
        dismissed: true,
        offlineReady: false,
        status: state.status === 'offline-ready' ? 'idle' : state.status,
      };

    case 'REOPEN_PROMPT':
      if (!state.needRefresh) return state;
      return {
        ...state,
        dismissed: false,
        status: 'update-available',
        errorMessage: null,
      };

    default:
      return state;
  }
}

export function shouldShowUpdatePrompt(state: SWUpdateState): boolean {
  if (state.dismissed) return false;
  return (
    state.needRefresh ||
    state.offlineReady ||
    state.status === 'updating' ||
    state.status === 'error'
  );
}

export function shouldPollForUpdate(params: {
  now: number;
  lastCheckedAt: number | null;
  minIntervalMs: number;
  isOnline: boolean;
  isVisible: boolean;
}): boolean {
  if (!params.isOnline || !params.isVisible) return false;
  if (params.lastCheckedAt === null) return true;
  return params.now - params.lastCheckedAt >= params.minIntervalMs;
}

export interface SyncStatusDescriptor {
  mode: 'cloud-sync' | 'online-local' | 'offline';
  tone: 'emerald' | 'amber';
  label: string;
}

export function getSyncStatusDescriptor(params: {
  isOnline: boolean;
  isCloudSignedIn: boolean;
  lang: 'en' | 'bn';
}): SyncStatusDescriptor {
  if (!params.isOnline) {
    return {
      mode: 'offline',
      tone: 'amber',
      label:
        params.lang === 'bn'
          ? 'অফলাইন মোড — লোকাল স্টোরেজে কাজ চলছে'
          : 'Offline mode — working locally',
    };
  }

  if (params.isCloudSignedIn) {
    return {
      mode: 'cloud-sync',
      tone: 'emerald',
      label:
        params.lang === 'bn'
          ? 'অনলাইন — ক্লাউডের সাথে সিঙ্ক হচ্ছে'
          : 'Online — syncing with cloud',
    };
  }

  return {
    mode: 'online-local',
    tone: 'emerald',
    label:
      params.lang === 'bn'
        ? 'অনলাইন — ক্লাউড সংযোগ প্রস্তুত'
        : 'Online — cloud sync available',
  };
}

