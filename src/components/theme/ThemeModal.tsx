import { useRef } from 'react';
import { X, Palette, Image, Contrast, Sun, Moon, Sparkles } from 'lucide-react';
import { useTheme } from '../../lib/theme';
import './theme.css';

const PRESETS = ['#6fcf97', '#8bd17c', '#5ec4a8', '#6bb7e6', '#e2b86b', '#e08aa3', '#9aa8b5'];

export function ThemeModal() {
  const {
    theme, setTheme, glass, toggleGlass,
    primaryColor, setPrimaryColor,
    wallpaperEnabled, setWallpaperEnabled,
    wallpaperOpacity, setWallpaperOpacity,
    wallpaperContrast, setWallpaperContrast,
    customWallpaper, setCustomWallpaper,
    removeWallpaper,
    closeThemeModal,
    themeModalOpen,
  } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!themeModalOpen) return null;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setCustomWallpaper(dataUrl);
      setWallpaperEnabled(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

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
              <button className="wallpaper-preview" onClick={() => fileInputRef.current?.click()} title="Upload wallpaper">
                <Image size={20} />
                <span>{customWallpaper ? 'Change image' : 'Upload image'}</span>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleUpload} hidden />
              </button>
              <button
                className="mini-toggle"
                onClick={() => {
                  if (customWallpaper) removeWallpaper();
                  else setWallpaperEnabled(!wallpaperEnabled);
                }}
              >
                {wallpaperEnabled ? 'Hide wallpaper' : 'Show wallpaper'}
              </button>
            </div>
            <label className="theme-slider">
              <span><Contrast size={12} /> Contrast <b>{wallpaperContrast}%</b></span>
              <input type="range" min="50" max="150" value={wallpaperContrast} onChange={(e) => setWallpaperContrast(Number(e.target.value))} />
            </label>
            <label className="theme-slider">
              <span>Visibility <b>{wallpaperOpacity}%</b></span>
              <input type="range" min="0" max="100" value={wallpaperOpacity} onChange={(e) => setWallpaperOpacity(Number(e.target.value))} />
            </label>
            <div className="theme-wallpaper-hint">Wallpaper appears when glass is off. Upload your own image or hide it completely.</div>
          </section>
        </div>
      </div>
    </div>
  );
}
