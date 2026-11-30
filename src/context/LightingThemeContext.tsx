import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BATTERY_SAVER_STORAGE_KEY,
  LIGHTING_THEMES,
  LIGHTING_THEME_STORAGE_KEY,
  parseLightingTheme,
  type LightingThemeDefinition,
  type LightingThemeId,
} from '../utils/lightingThemes';
import { useStudyHub } from './StudyHubContext';

interface LightingThemeContextValue {
  lightingTheme: LightingThemeId;
  themeConfig: LightingThemeDefinition;
  batterySaver: boolean;
  setLightingTheme: (id: LightingThemeId) => void;
  setBatterySaver: (enabled: boolean) => void;
  toggleBatterySaver: () => void;
  toggleQuickDayNight: () => void;
}

const LightingThemeContext = createContext<LightingThemeContextValue | null>(null);

function readStoredLightingTheme(): LightingThemeId | null {
  try {
    const raw = window.localStorage.getItem(LIGHTING_THEME_STORAGE_KEY);
    return raw ? parseLightingTheme(raw) : null;
  } catch {
    return null;
  }
}

function readStoredBatterySaver(): boolean {
  try {
    return window.localStorage.getItem(BATTERY_SAVER_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export const LightingThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, setTheme } = useStudyHub();
  const [lightingTheme, setLightingThemeState] = useState<LightingThemeId>(() => {
    const stored = readStoredLightingTheme();
    return stored ?? 'cyber-rgb';
  });
  const [batterySaver, setBatterySaverState] = useState<boolean>(() => readStoredBatterySaver());
  const lastDarkThemeRef = useRef<LightingThemeId>('cyber-rgb');

  useEffect(() => {
    if (LIGHTING_THEMES[lightingTheme].isDark) {
      lastDarkThemeRef.current = lightingTheme;
    }
  }, [lightingTheme]);

  // Apply lighting theme attributes, dark class polarity, and meta theme-color
  useEffect(() => {
    const cfg = LIGHTING_THEMES[lightingTheme];
    const root = document.documentElement;
    root.dataset.lightingTheme = lightingTheme;
    root.dataset.batterySaver = batterySaver || profile?.reducedMotion ? 'true' : 'false';

    if (cfg.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', cfg.themeColor);
    }
  }, [lightingTheme, batterySaver, profile?.reducedMotion]);

  const setLightingTheme = useCallback(
    (id: LightingThemeId) => {
      setLightingThemeState(id);
      try {
        window.localStorage.setItem(LIGHTING_THEME_STORAGE_KEY, id);
      } catch {
        // Ignore storage restrictions
      }
      const nextDark = LIGHTING_THEMES[id].isDark;
      const desiredProfileTheme = nextDark ? 'dark' : 'light';
      if (profile && profile.theme !== desiredProfileTheme) {
        void setTheme(desiredProfileTheme);
      }
    },
    [profile, setTheme]
  );

  const setBatterySaver = useCallback((enabled: boolean) => {
    setBatterySaverState(enabled);
    try {
      window.localStorage.setItem(BATTERY_SAVER_STORAGE_KEY, enabled ? '1' : '0');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const toggleBatterySaver = useCallback(() => {
    setBatterySaver(!batterySaver);
  }, [batterySaver, setBatterySaver]);

  const toggleQuickDayNight = useCallback(() => {
    if (LIGHTING_THEMES[lightingTheme].isDark) {
      setLightingTheme('pastel-daylight');
    } else {
      setLightingTheme(lastDarkThemeRef.current || 'cyber-rgb');
    }
  }, [lightingTheme, setLightingTheme]);

  const value = useMemo<LightingThemeContextValue>(
    () => ({
      lightingTheme,
      themeConfig: LIGHTING_THEMES[lightingTheme],
      batterySaver,
      setLightingTheme,
      setBatterySaver,
      toggleBatterySaver,
      toggleQuickDayNight,
    }),
    [lightingTheme, batterySaver, setLightingTheme, setBatterySaver, toggleBatterySaver, toggleQuickDayNight]
  );

  return <LightingThemeContext.Provider value={value}>{children}</LightingThemeContext.Provider>;
};

export function useLightingTheme(): LightingThemeContextValue {
  const ctx = useContext(LightingThemeContext);
  if (!ctx) {
    throw new Error('useLightingTheme must be used within LightingThemeProvider');
  }
  return ctx;
}
