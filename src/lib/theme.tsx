import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'dark' | 'light';

interface ThemeContextValue {
  theme: ThemeMode;
  glass: boolean;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  toggleGlass: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_KEY = 'slate-theme';
const GLASS_KEY = 'slate-glass';

function readInitial(): { theme: ThemeMode; glass: boolean } {
  try {
    const t = localStorage.getItem(THEME_KEY);
    const g = localStorage.getItem(GLASS_KEY);
    return {
      theme: t === 'light' ? 'light' : 'dark',
      glass: g === 'true',
    };
  } catch {
    return { theme: 'dark', glass: false };
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(readInitial, []);
  const [theme, setThemeState] = useState<ThemeMode>(initial.theme);
  const [glass, setGlass] = useState<boolean>(initial.glass);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.glass = glass ? 'true' : 'false';
    localStorage.setItem(GLASS_KEY, String(glass));
  }, [glass]);

  const value: ThemeContextValue = {
    theme,
    glass,
    setTheme: setThemeState,
    toggleTheme: () => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')),
    toggleGlass: () => setGlass((v) => !v),
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
