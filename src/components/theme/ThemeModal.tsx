import { X, Palette, Image, Sun, Moon, Sparkles } from 'lucide-react';
import { useTheme } from '../../lib/theme';
import './theme.css';

const PRESETS = ['#6fcf97', '#8bd17c', '#5ec4a8', '#6bb7e6', '#e2b86b', '#e08aa3', '#9aa8b5'];

export function ThemeModal() {
  const {
    theme, setTheme, glass, toggleGlass,
    primaryColor, setPrimaryColor,
    wallpaperEnabled, setWallpaperEnabled,
    closeThemeModal,
    themeModalOpen,
  } = useTheme();

  if (!themeModalOpen) return null;

  return (
    <div className="theme-modal-overlay" onClick={closeThemeModal}>
      <div
        className="theme-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Appearance"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="theme-modal-header">
          <div className="theme-modal-title">
            <Palette size={18} />
            <span>Appearance</span>
          </div>
          <button className="icon-btn theme-modal-close" onClick={closeThemeModal} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="theme-modal-body">
          <section className="theme-section">
            <h3 className="theme-section-label">Mode</h3>
            <div className="theme-mode-row">
              <button className={`theme-mode-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => setTheme('dark')}>
                <Moon size={16} />
                <span>Dark</span>
              </button>
              <button className={`theme-mode-btn ${theme === 'light' ? 'active' : ''}`} onClick={() => setTheme('light')}>
                <Sun size={16} />
                <span>Light</span>
              </button>
              <button className={`theme-mode-btn ${glass ? 'active' : ''}`} onClick={toggleGlass}>
                <Sparkles size={16} />
                <span>Glass</span>
              </button>
            </div>
          </section>

          <section className="theme-section">
            <h3 className="theme-section-label">Main color</h3>
            <div className="accent-grid">
              {PRESETS.map((c) => (
                <button
                  key={c}
                  className={`accent-swatch ${primaryColor.toLowerCase() === c ? 'active' : ''}`}
                  title={c}
                  style={{ background: c }}
                  onClick={() => setPrimaryColor(c)}
                />
              ))}
              <label className="accent-swatch custom" title="Custom color" style={{ background: primaryColor }}>
                <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} />
              </label>
            </div>
            <div className="color-value">Current: <b>{primaryColor.toUpperCase()}</b></div>
          </section>

          <section className="theme-section">
            <h3 className="theme-section-label">Wallpaper</h3>
            <div className="wallpaper-picker">
              <button className={`theme-mode-btn ${wallpaperEnabled ? 'active' : ''}`} onClick={() => setWallpaperEnabled(!wallpaperEnabled)}>
                <Image size={16} />
                <span>{wallpaperEnabled ? 'Wallpaper: On' : 'Wallpaper: Off'}</span>
              </button>
            </div>
            <div className="theme-wallpaper-hint">Sidebar wallpaper stays visible (even in glass mode). The main background wallpaper hides when glass is on. You can hide wallpapers here.</div>
          </section>
        </div>
      </div>
    </div>
  );
}
