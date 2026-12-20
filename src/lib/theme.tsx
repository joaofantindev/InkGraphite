import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'dark' | 'light';

export type AccentId = 'green' | 'moss' | 'sage' | 'ocean' | 'amber' | 'rose' | 'slate';

export const ACCENTS: Record<AccentId, { label: string; accent: string; soft: string; strong: string; selectionDark: string; selectionLight: string }> = {
  green: { label: 'Green', accent: '#7fb59a', soft: 'rgba(127, 181, 154, 0.14)', strong: '#98cbb2', selectionDark: '#2e4a3d', selectionLight: '#d7e9df' },
  moss:  { label: 'Moss',  accent: '#8aa86f', soft: 'rgba(138, 168, 111, 0.14)', strong: '#a6c48d', selectionDark: '#394a2f', selectionLight: '#e1ead8' },
  sage:  { label: 'Sage',  accent: '#9db7a5', soft: 'rgba(157, 183, 165, 0.14)', strong: '#b8d3c2', selectionDark: '#33453c', selectionLight: '#deebe5' },
  ocean: { label: 'Ocean', accent: '#7aaec2', soft: 'rgba(122, 174, 194, 0.14)', strong: '#9ac7d8', selectionDark: '#2c424d', selectionLight: '#d9ebf1' },
  amber: { label: 'Amber', accent: '#d2a86a', soft: 'rgba(210, 168, 106, 0.14)', strong: '#e3c28f', selectionDark: '#4a3f2a', selectionLight: '#f2e8d5' },
  rose:  { label: 'Rose',  accent: '#c89a9a', soft: 'rgba(200, 154, 154, 0.14)', strong: '#ddb4b4', selectionDark: '#4a3436', selectionLight: '#f3e3e3' },
  slate: { label: 'Slate', accent: '#9aa8b5', soft: 'rgba(154, 168, 181, 0.14)', strong: '#b8c5d1', selectionDark: '#36404a', selectionLight: '#e3e8ee' },
};

interface ThemeContextValue {
  theme: ThemeMode;
  glass: boolean;
  accent: AccentId;
  primaryColor: string;
  secondaryColor: string;
  wallpaperEnabled: boolean;
  wallpaperOpacity: number; // 0-100 (visual intensity)
  wallpaperContrast: number; // 50-150
  customWallpaper: string | null;
  sidebarOpen: boolean;
  themeModalOpen: boolean;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  toggleGlass: () => void;
  setAccent: (a: AccentId) => void;
  setPrimaryColor: (c: string) => void;
  setSecondaryColor: (c: string) => void;
  setWallpaperEnabled: (v: boolean) => void;
  setWallpaperOpacity: (v: number) => void;
  setWallpaperContrast: (v: number) => void;
  setCustomWallpaper: (url: string | null) => void;
  removeWallpaper: () => void;
  toggleSidebar: () => void;
  setSidebarOpen: (v: boolean) => void;
  openThemeModal: () => void;
  closeThemeModal: () => void;
  toggleThemeModal: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_KEY = 'slate-theme';
const GLASS_KEY = 'slate-glass';
const ACCENT_KEY = 'slate-accent';
const PRIMARY_COLOR_KEY = 'slate-primary-color';
const SECONDARY_COLOR_KEY = 'slate-secondary-color';
const WP_ENABLED_KEY = 'slate-wallpaper-enabled';
const WP_OPACITY_KEY = 'slate-wallpaper-opacity';
const WP_CONTRAST_KEY = 'slate-wallpaper-contrast';
const WP_CUSTOM_KEY = 'slate-custom-wallpaper';
const SIDEBAR_KEY = 'slate-sidebar-open';
const TMODAL_KEY = 'slate-theme-modal-open';

function clamp(n: number, min: number, max: number) { return Math.min(max, Math.max(min, n)); }

function readInitial() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    const g = localStorage.getItem(GLASS_KEY);
    const a = localStorage.getItem(ACCENT_KEY) as AccentId | null;
    const pc = localStorage.getItem(PRIMARY_COLOR_KEY);
    const sc = localStorage.getItem(SECONDARY_COLOR_KEY);
    const we = localStorage.getItem(WP_ENABLED_KEY);
    const wo = localStorage.getItem(WP_OPACITY_KEY);
    const wc = localStorage.getItem(WP_CONTRAST_KEY);
    const cw = localStorage.getItem(WP_CUSTOM_KEY);
    const sb = localStorage.getItem(SIDEBAR_KEY);
    const tm = localStorage.getItem(TMODAL_KEY);
    return {
      theme: (t === 'light' ? 'light' : 'dark') as ThemeMode,
      glass: g === 'true',
      accent: (a && a in ACCENTS ? a : 'green') as AccentId,
      primaryColor: pc || ACCENTS.green.accent,
      secondaryColor: sc || ACCENTS.green.strong,
      wallpaperEnabled: we === null ? true : we === 'true',
      wallpaperOpacity: wo === null ? 35 : clamp(Number(wo), 0, 100),
      wallpaperContrast: wc === null ? 100 : clamp(Number(wc), 50, 150),
      customWallpaper: cw || null,
      sidebarOpen: sb === null ? true : sb === 'true',
      themeModalOpen: tm === 'true',
    };
  } catch {
    return { theme: 'dark' as ThemeMode, glass: false, accent: 'green' as AccentId, primaryColor: ACCENTS.green.accent, secondaryColor: ACCENTS.green.strong, wallpaperEnabled: true, wallpaperOpacity: 35, wallpaperContrast: 100, customWallpaper: null, sidebarOpen: true, themeModalOpen: false };
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(readInitial, []);
  const [theme, setThemeState] = useState<ThemeMode>(initial.theme);
  const [glass, setGlass] = useState<boolean>(initial.glass);
  const [accent, setAccentState] = useState<AccentId>(initial.accent);
  const [primaryColor, setPrimaryColorState] = useState<string>(initial.primaryColor);
  const [secondaryColor, setSecondaryColorState] = useState<string>(initial.secondaryColor);
  const [wallpaperEnabled, setWallpaperEnabled] = useState<boolean>(initial.wallpaperEnabled);
  const [wallpaperOpacity, setWallpaperOpacity] = useState<number>(initial.wallpaperOpacity);
  const [wallpaperContrast, setWallpaperContrast] = useState<number>(initial.wallpaperContrast);
  const [customWallpaper, setCustomWallpaperState] = useState<string | null>(initial.customWallpaper);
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
    const def = ACCENTS[accent] || ACCENTS.green;
    const root = document.documentElement;
    root.style.setProperty('--accent', def.accent);
    root.style.setProperty('--accent-soft', def.soft);
    root.style.setProperty('--accent-strong', def.strong);
    root.style.setProperty('--selection', theme === 'dark' ? def.selectionDark : def.selectionLight);
    root.dataset.accent = accent;
    localStorage.setItem(ACCENT_KEY, accent);
  }, [accent, theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary', primaryColor);
    root.style.setProperty('--secondary', secondaryColor);
    root.style.setProperty('--accent', primaryColor);
    localStorage.setItem(PRIMARY_COLOR_KEY, primaryColor);
    localStorage.setItem(SECONDARY_COLOR_KEY, secondaryColor);
  }, [primaryColor, secondaryColor]);

  useEffect(() => {
    document.documentElement.dataset.wallpaper = wallpaperEnabled ? 'true' : 'false';
    localStorage.setItem(WP_ENABLED_KEY, String(wallpaperEnabled));
  }, [wallpaperEnabled]);

  useEffect(() => {
    document.documentElement.style.setProperty('--wallpaper-opacity', String(wallpaperOpacity / 100));
    localStorage.setItem(WP_OPACITY_KEY, String(wallpaperOpacity));
  }, [wallpaperOpacity]);

  useEffect(() => {
    document.documentElement.style.setProperty('--wallpaper-contrast', String(wallpaperContrast / 100));
    localStorage.setItem(WP_CONTRAST_KEY, String(wallpaperContrast));
  }, [wallpaperContrast]);

  useEffect(() => {
    if (customWallpaper) {
      document.documentElement.style.setProperty('--custom-wallpaper', `url('${customWallpaper}')`);
    } else {
      document.documentElement.style.removeProperty('--custom-wallpaper');
    }
    localStorage.setItem(WP_CUSTOM_KEY, customWallpaper ?? '');
  }, [customWallpaper]);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, String(sidebarOpen));
  }, [sidebarOpen]);

  useEffect(() => {
    localStorage.setItem(TMODAL_KEY, String(themeModalOpen));
  }, [themeModalOpen]);

  const value: ThemeContextValue = {
    theme,
    glass,
    accent,
    primaryColor,
    secondaryColor,
    wallpaperEnabled,
    wallpaperOpacity,
    wallpaperContrast,
    customWallpaper,
    sidebarOpen,
    themeModalOpen,
    setTheme: setThemeState,
    toggleTheme: () => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')),
    toggleGlass: () => setGlass((v) => !v),
    setAccent: setAccentState,
    setPrimaryColor: setPrimaryColorState,
    setSecondaryColor: setSecondaryColorState,
    setWallpaperEnabled,
    setWallpaperOpacity,
    setWallpaperContrast,
    setCustomWallpaper: setCustomWallpaperState,
    removeWallpaper: () => setCustomWallpaperState(null),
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
