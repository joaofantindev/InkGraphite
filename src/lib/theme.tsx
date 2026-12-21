import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'dark' | 'light';

// Nature-forward default; the user can override with the primary color picker.
export const DEFAULT_PRIMARY = '#6fcf97';

interface ThemeContextValue {
  theme: ThemeMode;
  glass: boolean;
  primaryColor: string;
  wallpaperEnabled: boolean;
  sidebarOpen: boolean;
  themeModalOpen: boolean;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  toggleGlass: () => void;
  setPrimaryColor: (c: string) => void;
  setWallpaperEnabled: (v: boolean) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (v: boolean) => void;
  openThemeModal: () => void;
  closeThemeModal: () => void;
  toggleThemeModal: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_KEY = 'slate-theme';
const GLASS_KEY = 'slate-glass';
const PRIMARY_COLOR_KEY = 'slate-primary-color';
const WP_ENABLED_KEY = 'slate-wallpaper-enabled';
const SIDEBAR_KEY = 'slate-sidebar-open';
const TMODAL_KEY = 'slate-theme-modal-open';

function normalizeHex(color: string): string {
  const value = color.trim();
  const short = /^#([0-9a-f]{3})$/i.exec(value);
  if (short) return `#${short[1].split('').map((c) => c + c).join('').toLowerCase()}`;
  const full = /^#([0-9a-f]{6})$/i.exec(value);
  if (full) return `#${full[1].toLowerCase()}`;
  return DEFAULT_PRIMARY;
}

function hexToRgb(hex: string) {
  const clean = normalizeHex(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function mix(hex: string, target: { r: number; g: number; b: number }, amount: number) {
  const { r, g, b } = hexToRgb(hex);
  const ch = (from: number, to: number) => Math.round(from + (to - from) * amount);
  return `#${[ch(r, target.r), ch(g, target.g), ch(b, target.b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function rgba(hex: string, alpha: number) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function deriveAccent(primary: string, theme: ThemeMode) {
  const base = normalizeHex(primary);
  const isDark = theme === 'dark';
  return {
    accent: base,
    strong: mix(base, isDark ? { r: 255, g: 255, b: 255 } : { r: 0, g: 0, b: 0 }, isDark ? 0.28 : 0.18),
    soft: rgba(base, isDark ? 0.2 : 0.14),
    selection: mix(base, isDark ? { r: 17, g: 19, b: 21 } : { r: 255, g: 255, b: 255 }, isDark ? 0.72 : 0.82),
  };
}

function readInitial() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    const g = localStorage.getItem(GLASS_KEY);
    const pc = localStorage.getItem(PRIMARY_COLOR_KEY);
    // Migrate: if no explicit primary was saved, fall back to the old accent preset.
    const legacyAccent = localStorage.getItem('slate-accent');
    const legacyPrimaryMap: Record<string, string> = {
      green: '#7fb59a', moss: '#8aa86f', sage: '#9db7a5', ocean: '#7aaec2',
      amber: '#d2a86a', rose: '#c89a9a', slate: '#9aa8b5',
    };
    const we = localStorage.getItem(WP_ENABLED_KEY);
    const sb = localStorage.getItem(SIDEBAR_KEY);
    const tm = localStorage.getItem(TMODAL_KEY);
    return {
      theme: (t === 'light' ? 'light' : 'dark') as ThemeMode,
      glass: g === 'true',
      primaryColor: normalizeHex(pc || (legacyAccent && legacyPrimaryMap[legacyAccent]) || DEFAULT_PRIMARY),
      wallpaperEnabled: we === null ? true : we === 'true',
      sidebarOpen: sb === null ? true : sb === 'true',
      themeModalOpen: tm === 'true',
    };
  } catch {
    return { theme: 'dark' as ThemeMode, glass: false, primaryColor: DEFAULT_PRIMARY, wallpaperEnabled: true, sidebarOpen: true, themeModalOpen: false };
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(readInitial, []);
  const [theme, setThemeState] = useState<ThemeMode>(initial.theme);
  const [glass, setGlass] = useState<boolean>(initial.glass);
  const [primaryColor, setPrimaryColorState] = useState<string>(initial.primaryColor);
  const [wallpaperEnabled, setWallpaperEnabled] = useState<boolean>(initial.wallpaperEnabled);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(initial.sidebarOpen);
  const [themeModalOpen, setThemeModalOpen] = useState<boolean>(initial.themeModalOpen);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.glass = glass ? 'true' : 'false';
    localStorage.setItem(GLASS_KEY, String(glass));
  }, [glass]);

  useEffect(() => {
    const c = normalizeHex(primaryColor);
    const d = deriveAccent(c, theme);
    const root = document.documentElement;
    root.style.setProperty('--primary', c);
    root.style.setProperty('--accent', d.accent);
    root.style.setProperty('--accent-strong', d.strong);
    root.style.setProperty('--accent-soft', d.soft);
    root.style.setProperty('--selection', d.selection);
    localStorage.setItem(PRIMARY_COLOR_KEY, c);
  }, [primaryColor, theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.wallpaper = wallpaperEnabled ? 'true' : 'false';
    // fixed defaults: fully visible, no contrast filter, default wallpaper only
    root.style.setProperty('--wallpaper-opacity', '1');
    root.style.setProperty('--wallpaper-contrast', '1');
    root.style.removeProperty('--custom-wallpaper');
    localStorage.setItem(WP_ENABLED_KEY, String(wallpaperEnabled));
  }, [wallpaperEnabled]);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, String(sidebarOpen));
  }, [sidebarOpen]);

  useEffect(() => {
    localStorage.setItem(TMODAL_KEY, String(themeModalOpen));
  }, [themeModalOpen]);

  const value: ThemeContextValue = {
    theme,
    glass,
    primaryColor,
    wallpaperEnabled,
    sidebarOpen,
    themeModalOpen,
    setTheme: setThemeState,
    toggleTheme: () => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')),
    toggleGlass: () => setGlass((v) => !v),
    setPrimaryColor: (c: string) => setPrimaryColorState(normalizeHex(c)),
    setWallpaperEnabled,
    toggleSidebar: () => setSidebarOpen((v) => !v),
    setSidebarOpen,
    openThemeModal: () => setThemeModalOpen(true),
    closeThemeModal: () => setThemeModalOpen(false),
    toggleThemeModal: () => setThemeModalOpen((v) => !v),
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
