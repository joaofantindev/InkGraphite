import { useRef } from 'react';
import {
  X, Palette, Image, Contrast,
  Sun, Moon,
} from 'lucide-react';
import { useTheme, ACCENTS, type AccentId } from '../../lib/theme';
import './theme.css';

export function ThemeModal() {
  const {
    theme, setTheme, glass, toggleGlass,
    accent, setAccent,
    primaryColor, setPrimaryColor,
    secondaryColor, setSecondaryColor,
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

  const accentIds: AccentId[] = Object.keys(ACCENTS) as AccentId[];

  return (
    <div className={`theme-modal-overlay ${customWallpaper ? 'has-wallpaper' : ''}`} onClick={closeThemeModal}>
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
            <h3 className="theme-section-label">Theme</h3>
            <div className="theme-mode-row">
              <button
                className={`theme-mode-btn ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => setTheme('dark')}
              >
                <Sun size={16} />
                <span>Dark</span>
              </button>
              <button
                className={`theme-mode-btn ${theme === 'light' ? 'active' : ''}`}
                onClick={() => setTheme('light')}
              >
                <Moon size={16} />
                <span>Light</span>
              </button>
            </div>
            <button
              className={`mini-toggle theme-glass ${glass ? 'active' : ''}`}
              onClick={toggleGlass}
            >
              {glass ? 'Glass: On' : 'Glass: Off'}
            </button>
          </section>

          <section className="theme-section">
            <h3 className="theme-section-label">Accent preset</h3>
            <div className="accent-grid">
              {accentIds.map((id) => (
                <button
                  key={id}
                  className={`accent-swatch ${accent === id ? 'active' : ''}`}
                  title={ACCENTS[id].label}
                  style={{ background: ACCENTS[id].accent }}
                  onClick={() => setAccent(id)}
                />
              ))}
            </div>
          </section>

          <section className="theme-section">
            <h3 className="theme-section-label">Custom colors</h3>
            <div className="color-row">
              <label className="color-field">
                <span className="color-field-label">Primary</span>
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                />
                <span className="color-field-hex">{primaryColor.toUpperCase()}</span>
              </label>
              <label className="color-field">
                <span className="color-field-label">Secondary</span>
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                />
                <span className="color-field-hex">{secondaryColor.toUpperCase()}</span>
              </label>
            </div>
          </section>

          <section className="theme-section">
            <h3 className="theme-section-label">Wallpaper</h3>
            <div className="wallpaper-picker">
              <button
                className="wallpaper-preview"
                onClick={() => fileInputRef.current?.click()}
                title="Upload wallpaper"
              >
                <Image size={20} />
                <span>{customWallpaper ? 'Change' : 'Upload'}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  hidden
                />
              </button>
              <button
                className="mini-toggle"
                onClick={() => (customWallpaper ? removeWallpaper() : fileInputRef.current?.click())}
                title="Remove custom wallpaper"
              >
                {customWallpaper ? 'Remove' : 'No custom'}
              </button>
            </div>
            <label className="theme-slider">
              <span><Contrast size={12} /> Contrast <b>{wallpaperContrast}%</b></span>
              <input
                type="range"
                min="50"
                max="150"
                value={wallpaperContrast}
                onChange={(e) => setWallpaperContrast(Number(e.target.value))}
              />
            </label>
            <label className="theme-slider">
              <span>Transparency <b>{wallpaperOpacity}%</b></span>
              <input
                type="range"
                min="0"
                max="100"
                value={wallpaperOpacity}
                onChange={(e) => setWallpaperOpacity(Number(e.target.value))}
              />
            </label>
            <div className="theme-wallpaper-options">
              <button
                className={`mini-toggle ${wallpaperEnabled ? 'active' : ''}`}
                onClick={() => setWallpaperEnabled(!wallpaperEnabled)}
              >
                <Image size={12} /> {wallpaperEnabled ? 'On' : 'Off'}
              </button>
              <span className="theme-wallpaper-hint">Applies to sidebar + app background</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
