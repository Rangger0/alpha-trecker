// ALPHA TRACKER - Theme Context (9 themes: mocha / black / cream / matcha / matcha-dark / bloomberg / mono / pink / red)

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export type Theme = 'mocha' | 'black' | 'cream' | 'matcha' | 'matcha-dark' | 'bloomberg' | 'mono' | 'pink' | 'red';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_KEY = 'alpha-tracker-theme';
const THEME_KEY_NEW = 'alpha-theme';
const LEGACY_THEME_KEYS = ['alpha_tracker_theme', 'alpha_trecker_theme'];
const DEFAULT_THEME: Theme = 'mocha';

export const THEMES: Theme[] = ['mocha', 'black', 'cream', 'matcha', 'matcha-dark', 'bloomberg', 'mono', 'pink', 'red'];

/** Map legacy theme names (pre-redesign) onto the 9 current themes. */
const themeAliases: Record<string, Theme> = {
  mocha: 'mocha',
  black: 'black',
  cream: 'cream',
  matcha: 'matcha',
  'matcha-dark': 'matcha-dark',
  matchaDark: 'matcha-dark',
  matcha_dark: 'matcha-dark',
  bloomberg: 'bloomberg',
  mono: 'mono',
  pink: 'pink',
  red: 'red',
  obsidian: 'mocha',
  graphite: 'mocha',
  'deep-navy': 'mocha',
  deepNavy: 'mocha',
  deep_navy: 'mocha',
  telegram: 'mocha',
  dark: 'mocha',
  slate: 'cream',
  ivory: 'cream',
  sage: 'cream',
  light: 'cream',
  ocean: 'cream',
  sunset: 'mocha',
};

export const normalizeTheme = (value: string | null | undefined): Theme => {
  if (!value) return DEFAULT_THEME;
  return themeAliases[value] ?? DEFAULT_THEME;
};

export const isLightTheme = (value: Theme | string | null | undefined): boolean => {
  return ['cream', 'matcha'].includes(normalizeTheme(String(value ?? '')));
};

const readStoredTheme = (): Theme => {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  const stored =
    localStorage.getItem(THEME_KEY) ||
    localStorage.getItem(THEME_KEY_NEW) ||
    LEGACY_THEME_KEYS.map((key) => localStorage.getItem(key)).find(Boolean);
  return normalizeTheme(stored);
};

const applyThemeToDocument = (theme: Theme) => {
  const root = document.documentElement;
  const canonical = normalizeTheme(theme);
  const isLight = canonical === 'cream' || canonical === 'matcha';

  root.classList.remove(
    'dark', 'light', 'ocean', 'sunset',
    'obsidian', 'slate', 'graphite', 'deep-navy', 'telegram',
    'deepNavy', 'ivory', 'sage', 'matcha', 'matcha-dark', 'bloomberg', 'mono', 'pink', 'red',
  );
  root.classList.add(canonical);
  root.classList.toggle('dark', !isLight);
  root.classList.toggle('light', isLight);
  root.dataset.theme = canonical;
  root.style.colorScheme = isLight ? 'light' : 'dark';
};

const persistTheme = (theme: Theme) => {
  const canonical = normalizeTheme(theme);
  localStorage.setItem(THEME_KEY, canonical);
  localStorage.setItem(THEME_KEY_NEW, canonical);
  LEGACY_THEME_KEYS.forEach((key) => localStorage.removeItem(key));
};

const runThemeUpdate = (update: () => void) => {
  const startViewTransition = (document as Document & {
    startViewTransition?: (callback: () => void) => unknown;
  }).startViewTransition;

  if (startViewTransition) {
    startViewTransition.call(document, update);
    return;
  }

  update();
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readStoredTheme);
  const switchTimeoutRef = useRef<number | null>(null);

  const beginThemeSwitch = useCallback(() => {
    if (typeof window === 'undefined') return;

    const root = document.documentElement;
    root.classList.add('theme-switching');

    if (switchTimeoutRef.current !== null) {
      window.clearTimeout(switchTimeoutRef.current);
    }

    switchTimeoutRef.current = window.setTimeout(() => {
      root.classList.remove('theme-switching');
      switchTimeoutRef.current = null;
    }, 220);
  }, []);

  useLayoutEffect(() => {
    applyThemeToDocument(theme);
    persistTheme(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (switchTimeoutRef.current !== null) {
        window.clearTimeout(switchTimeoutRef.current);
      }
    };
  }, []);

  const setTheme = useCallback((nextTheme: Theme) => {
    beginThemeSwitch();
    const update = () => {
      const canonical = normalizeTheme(nextTheme);
      setThemeState((current) => (normalizeTheme(current) === canonical ? current : canonical));
    };

    runThemeUpdate(update);
  }, [beginThemeSwitch]);

  const toggleTheme = useCallback(() => {
    beginThemeSwitch();
    const update = () => {
      setThemeState((current) => {
        const canonical = normalizeTheme(current);
        const nextIndex = (THEMES.indexOf(canonical) + 1) % THEMES.length;
        return THEMES[nextIndex];
      });
    };

    runThemeUpdate(update);
  }, [beginThemeSwitch]);

  const value = useMemo(() => ({
    theme,
    setTheme,
    toggleTheme,
  }), [setTheme, theme, toggleTheme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
