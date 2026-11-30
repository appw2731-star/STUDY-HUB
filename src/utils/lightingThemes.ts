export type LightingThemeId =
  | 'cyber-rgb'
  | 'warm-lamp'
  | 'aurora-neon'
  | 'pastel-daylight'
  | 'pure-midnight';

export interface LightingThemeDefinition {
  id: LightingThemeId;
  nameEn: string;
  nameBn: string;
  shortEn: string;
  shortBn: string;
  isDark: boolean;
  themeColor: string;
  swatchGradient: string;
  deskGlowPrimary: string;
  deskGlowSecondary: string;
  deskAccent: string;
  penGlow: string;
  laptopAccent: string;
  lampRayColor: string;
}

export const LIGHTING_THEMES: Record<LightingThemeId, LightingThemeDefinition> = {
  'cyber-rgb': {
    id: 'cyber-rgb',
    nameEn: 'Cyber RGB Glow',
    nameBn: 'সাইবার RGB গ্লো',
    shortEn: 'Cyber RGB',
    shortBn: 'RGB গ্লো',
    isDark: true,
    themeColor: '#0b1024',
    swatchGradient: 'linear-gradient(135deg, #06b6d4, #8b5cf6, #ec4899)',
    deskGlowPrimary: '#22d3ee',
    deskGlowSecondary: '#c084fc',
    deskAccent: '#f472b6',
    penGlow: '#38bdf8',
    laptopAccent: '#a855f7',
    lampRayColor: 'rgba(56, 189, 248, 0.24)',
  },
  'warm-lamp': {
    id: 'warm-lamp',
    nameEn: 'Warm Desk Lamp',
    nameBn: 'ওয়ার্ম ডেস্ক ল্যাম্প',
    shortEn: 'Desk Lamp',
    shortBn: 'ডেস্ক ল্যাম্প',
    isDark: true,
    themeColor: '#1b140d',
    swatchGradient: 'linear-gradient(135deg, #f59e0b, #ea580c, #fde68a)',
    deskGlowPrimary: '#f59e0b',
    deskGlowSecondary: '#fb923c',
    deskAccent: '#fcd34d',
    penGlow: '#fbbf24',
    laptopAccent: '#f97316',
    lampRayColor: 'rgba(251, 191, 36, 0.28)',
  },
  'aurora-neon': {
    id: 'aurora-neon',
    nameEn: 'Aurora Neon',
    nameBn: 'অরোরা নিওন',
    shortEn: 'Aurora',
    shortBn: 'অরোরা',
    isDark: true,
    themeColor: '#07131e',
    swatchGradient: 'linear-gradient(135deg, #14b8a6, #38bdf8, #d946ef)',
    deskGlowPrimary: '#2dd4bf',
    deskGlowSecondary: '#a78bfa',
    deskAccent: '#e879f9',
    penGlow: '#2dd4bf',
    laptopAccent: '#38bdf8',
    lampRayColor: 'rgba(45, 212, 191, 0.24)',
  },
  'pastel-daylight': {
    id: 'pastel-daylight',
    nameEn: 'Pastel Daylight',
    nameBn: 'প্যাস্টেল ডে-লাইট',
    shortEn: 'Daylight',
    shortBn: 'ডে-লাইট',
    isDark: false,
    themeColor: '#4f46e5',
    swatchGradient: 'linear-gradient(135deg, #bae6fd, #ddd6fe, #fde68a)',
    deskGlowPrimary: '#6366f1',
    deskGlowSecondary: '#0ea5e9',
    deskAccent: '#8b5cf6',
    penGlow: '#4f46e5',
    laptopAccent: '#0284c7',
    lampRayColor: 'rgba(99, 102, 241, 0.16)',
  },
  'pure-midnight': {
    id: 'pure-midnight',
    nameEn: 'Pure Midnight',
    nameBn: 'পিওর মিডনাইট',
    shortEn: 'Midnight',
    shortBn: 'মিডনাইট',
    isDark: true,
    themeColor: '#02040a',
    swatchGradient: 'linear-gradient(135deg, #020617, #1e293b, #4f46e5)',
    deskGlowPrimary: '#818cf8',
    deskGlowSecondary: '#38bdf8',
    deskAccent: '#6366f1',
    penGlow: '#94a3b8',
    laptopAccent: '#6366f1',
    lampRayColor: 'rgba(129, 140, 248, 0.16)',
  },
};

export const LIGHTING_THEME_ORDER: LightingThemeId[] = [
  'cyber-rgb',
  'warm-lamp',
  'aurora-neon',
  'pastel-daylight',
  'pure-midnight',
];

export const LIGHTING_THEME_STORAGE_KEY = 'studyhub_lighting_theme_v1';
export const BATTERY_SAVER_STORAGE_KEY = 'studyhub_battery_saver_v1';

export function parseLightingTheme(
  value: unknown,
  fallback: LightingThemeId = 'pastel-daylight'
): LightingThemeId {
  if (typeof value === 'string' && value in LIGHTING_THEMES) {
    return value as LightingThemeId;
  }
  return fallback;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let val = bytes;
  let unitIdx = 0;
  while (val >= 1024 && unitIdx < units.length - 1) {
    val /= 1024;
    unitIdx += 1;
  }
  const decimals = unitIdx === 0 ? 0 : val >= 100 ? 0 : val >= 10 ? 1 : 2;
  return `${val.toFixed(decimals)} ${units[unitIdx]}`;
}

export interface InstallEnvironment {
  isStandalone: boolean;
  isIOS: boolean;
  isMacSafari: boolean;
  isAndroid: boolean;
  isFirefox: boolean;
  isInAppBrowser: boolean;
  isInIframe: boolean;
  recommendedPlatform: 'ios' | 'macos-safari' | 'android' | 'firefox' | 'desktop';
}

export function detectInstallEnvironment(
  userAgent: string,
  isStandalone: boolean,
  isInIframe = false
): InstallEnvironment {
  const ua = (userAgent || '').toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(ua) || (/macintosh/.test(ua) && /mobile/.test(ua));
  const isAndroid = /android/.test(ua);
  const isFirefox = /firefox|fxios/.test(ua);
  const isMac = /macintosh|mac os x/.test(ua) && !isIOS;
  const isSafariEngine = /safari/.test(ua) && !/chrome|chromium|crios|edg|opr|firefox|fxios/.test(ua);
  const isMacSafari = isMac && isSafariEngine;
  const isInAppBrowser =
    /fban|fbav|instagram|line\/|wv\)|micromessenger|messenger|tiktok|snapchat|twitter|linkedinapp/.test(ua);

  let recommendedPlatform: InstallEnvironment['recommendedPlatform'] = 'desktop';
  if (isIOS) {
    recommendedPlatform = 'ios';
  } else if (isMacSafari) {
    recommendedPlatform = 'macos-safari';
  } else if (isAndroid) {
    recommendedPlatform = 'android';
  } else if (isFirefox) {
    recommendedPlatform = 'firefox';
  }

  return {
    isStandalone,
    isIOS,
    isMacSafari,
    isAndroid,
    isFirefox,
    isInAppBrowser,
    isInIframe,
    recommendedPlatform,
  };
}

export function buildAppLauncherHtml(appUrl: string, appName = 'STUDY HUB'): string {
  const safeUrl = /^https?:\/\//i.test(appUrl) ? appUrl : 'https://studyhub.app/';
  const escapedUrl = safeUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escapedName = appName.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="refresh" content="0; url=${escapedUrl}" />
  <title>${escapedName} — Launching App</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #0b1024; color: #f8fafc; display: flex; min-height: 100vh; align-items: center; justify-content: center; margin: 0; padding: 24px; text-align: center; }
    .card { max-width: 420px; background: #111936; border: 1px solid rgba(56,189,248,0.3); border-radius: 20px; padding: 28px; box-shadow: 0 20px 50px rgba(0,0,0,0.45); }
    a { display: inline-block; margin-top: 16px; background: #4f46e5; color: #fff; text-decoration: none; padding: 12px 22px; border-radius: 12px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${escapedName}</h1>
    <p>Opening your offline-ready study workspace…</p>
    <a href="${escapedUrl}">Open ${escapedName}</a>
  </div>
  <script>window.location.replace(${JSON.stringify(safeUrl)});</script>
</body>
</html>`;
}

export interface StudyHubBackupPayload {
  version: number;
  exportedAt: string;
  app: 'STUDY HUB';
  data: {
    profile?: Record<string, unknown> | null;
    notes: Array<Record<string, unknown>>;
    flashcards: Array<Record<string, unknown>>;
    mindmaps: Array<Record<string, unknown>>;
    planner: Array<Record<string, unknown>>;
    quizzes: Array<Record<string, unknown>>;
    sessions: Array<Record<string, unknown>>;
    activityLogs: Array<Record<string, unknown>>;
  };
}

export interface BackupValidationResult {
  valid: boolean;
  error?: string;
  payload?: StudyHubBackupPayload;
  summary?: {
    notes: number;
    flashcards: number;
    tasks: number;
    quizzes: number;
    mindmaps: number;
  };
}

function asRecordArray(value: unknown): Array<Record<string, unknown>> {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object' && !Array.isArray(item));
}

export function validateBackupPayload(raw: unknown): BackupValidationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, error: 'Backup file must be a valid JSON object.' };
  }
  const obj = raw as Record<string, unknown>;
  const dataObj =
    obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)
      ? (obj.data as Record<string, unknown>)
      : null;

  if (!dataObj) {
    return { valid: false, error: 'Missing Study Hub backup data section.' };
  }

  const notes = asRecordArray(dataObj.notes);
  const flashcards = asRecordArray(dataObj.flashcards);
  const mindmaps = asRecordArray(dataObj.mindmaps);
  const planner = asRecordArray(dataObj.planner);
  const quizzes = asRecordArray(dataObj.quizzes);
  const sessions = asRecordArray(dataObj.sessions);
  const activityLogs = asRecordArray(dataObj.activityLogs);
  const profile =
    dataObj.profile && typeof dataObj.profile === 'object' && !Array.isArray(dataObj.profile)
      ? (dataObj.profile as Record<string, unknown>)
      : null;

  const totalItems =
    notes.length +
    flashcards.length +
    mindmaps.length +
    planner.length +
    quizzes.length +
    sessions.length +
    activityLogs.length +
    (profile ? 1 : 0);

  if (totalItems === 0) {
    return { valid: false, error: 'Backup file contains no Study Hub records to restore.' };
  }

  return {
    valid: true,
    payload: {
      version: typeof obj.version === 'number' ? obj.version : 1,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      app: 'STUDY HUB',
      data: {
        profile,
        notes,
        flashcards,
        mindmaps,
        planner,
        quizzes,
        sessions,
        activityLogs,
      },
    },
    summary: {
      notes: notes.length,
      flashcards: flashcards.length,
      tasks: planner.length,
      quizzes: quizzes.length,
      mindmaps: mindmaps.length,
    },
  };
}

/**
 * Deterministic-capable PRNG for unit testing procedural noise buffers without
 * using deprecated Web Audio ScriptProcessorNode.
 */
function createNoiseRandom(seed?: number): () => number {
  if (typeof seed !== 'number') {
    return () => Math.random();
  }
  let state = seed >>> 0 || 1;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

/**
 * Generates procedural Pink Noise using Paul Kellet's 7-stage filter.
 * Output is safely clamped to [-1, 1] for direct AudioBuffer playback.
 */
export function generatePinkNoiseSamples(length: number, seed?: number): Float32Array {
  const size = Math.max(0, Math.floor(length));
  const out = new Float32Array(size);
  const rand = createNoiseRandom(seed);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < size; i += 1) {
    const white = rand() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
    b6 = white * 0.115926;
    out[i] = Math.max(-1, Math.min(1, sample));
  }
  return out;
}

/**
 * Generates procedural Brown (Red/Brownian) Noise via a leaky integrator.
 * Output is safely clamped to [-1, 1] for direct AudioBuffer playback.
 */
export function generateBrownNoiseSamples(length: number, seed?: number): Float32Array {
  const size = Math.max(0, Math.floor(length));
  const out = new Float32Array(size);
  const rand = createNoiseRandom(seed);
  let lastOut = 0;

  for (let i = 0; i < size; i += 1) {
    const white = rand() * 2 - 1;
    lastOut = (lastOut + 0.02 * white) / 1.02;
    const sample = lastOut * 2.8;
    out[i] = Math.max(-1, Math.min(1, sample));
  }
  return out;
}
