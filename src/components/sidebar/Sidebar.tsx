import { useMemo, useState } from 'react';
import {
  Book,
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  Folder,
  Hash,
  Image as ImageIcon,
  Inbox,
  Lightbulb,
  Palette,
  PanelLeftClose,
  Pin,
  Plus,
  RefreshCw,
  Trash2,
  User,
  CircleCheck,
  Clock,
  XCircle,
  Pencil,
  FolderPlus,
  Tag as TagIcon,
  Moon,
  Sun,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { ACCENTS, useTheme } from '../../lib/theme';
import { useUpdater } from '../../lib/updater';
import type { Notebook } from '../../types';
import './sidebar.css';

const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  inbox: Inbox,
  book: Book,
  briefcase: Briefcase,
  folder: Folder,
  user: User,
  lightbulb: Lightbulb,
};

function NotebookIcon({ icon, size = 15 }: { icon: string; size?: number }) {
  const Icon = ICONS[icon] || Book;
  return <Icon size={size} />;
}

export function Sidebar() {
  const {
    notebooks,
    tags,
    activeView,
    setActiveView,
    counts,
    createNotebook,
    renameNotebook,
    deleteNotebook,
    createTag,
    deleteTag,
  } = useStore();
  const {
    theme, toggleTheme, glass, toggleGlass,
    accent, setAccent,
    wallpaperEnabled, setWallpaperEnabled,
    wallpaperOpacity, setWallpaperOpacity,
    wallpaperContrast, setWallpaperContrast,
    toggleSidebar,
  } = useTheme();
  const updater = useUpdater();
  const { available: updateAvailable, downloadUrl: updateUrl, message: updateMessage } = updater;
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [creating, setCreating] = useState<{ parentId: string | null } | null>(null);
  const [creatingTag, setCreatingTag] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [tagDraft, setTagDraft] = useState('');
  const [editingNb, setEditingNb] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const roots = useMemo(() => notebooks.filter((n) => !n.parentId).sort((a, b) => a.sortOrder - b.sortOrder), [notebooks]);
  const childrenOf = (id: string) => notebooks.filter((n) => n.parentId === id).sort((a, b) => a.sortOrder - b.sortOrder);

  const navItem = (
    key: string,
    label: string,
    icon: React.ReactNode,
    count: number | undefined,
    active: boolean,
    onClick: () => void,
    indent = 0,
    extra?: React.ReactNode,
  ) => (
    <button
      key={key}
      className={`nav-item ${active ? 'active' : ''}`}
      style={{ paddingLeft: 12 + indent }}
      onClick={onClick}
      title={label}
    >
      <span className="nav-icon">{icon}</span>
      <span className="nav-label">{label}</span>
      {extra}
      {typeof count === 'number' && <span className="nav-count">{count}</span>}
    </button>
  );

  const renderNotebook = (nb: Notebook, depth: number) => {
    const kids = childrenOf(nb.id);
    const isCollapsed = collapsed[nb.id];
    const active = activeView.mode === 'notebook' && activeView.notebookId === nb.id;
    return (
      <div key={nb.id} className="nav-group">
        <div className={`nav-item-row ${active ? 'active' : ''}`}>
          <button
            className="nav-disclosure"
            onClick={(e) => {
              e.stopPropagation();
              if (kids.length > 0) setCollapsed((p) => ({ ...p, [nb.id]: !p[nb.id] }));
            }}
            aria-label={isCollapsed ? 'Expand' : 'Collapse'}
            style={{ visibility: kids.length > 0 ? 'visible' : 'hidden' }}
          >
            {isCollapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
          </button>
          <button
            className={`nav-item nav-item-main ${active ? 'active' : ''}`}
            style={{ paddingLeft: 4 + depth * 14 }}
            onClick={() => setActiveView({ mode: 'notebook', notebookId: nb.id })}
            onDoubleClick={() => {
              setEditingNb(nb.id);
              setEditName(nb.name);
            }}
          >
            <span className="nav-icon"><NotebookIcon icon={nb.icon} /></span>
            {editingNb === nb.id ? (
              <input
                className="inline-rename"
                autoFocus
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={() => {
                  if (editName.trim()) renameNotebook(nb.id, editName);
                  setEditingNb(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { if (editName.trim()) renameNotebook(nb.id, editName); setEditingNb(null); }
                  if (e.key === 'Escape') setEditingNb(null);
                }}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span className="nav-label">{nb.name}</span>
            )}
            <span className="nav-count">{counts.byNotebook[nb.id] || 0}</span>
          </button>
          <div className="nav-row-actions">
            <button
              className="icon-btn nav-action-btn"
              title="New sub-notebook"
              onClick={(e) => { e.stopPropagation(); setCreating({ parentId: nb.id }); setDraftName(''); setCollapsed((p) => ({ ...p, [nb.id]: false })); }}
            >
              <FolderPlus size={13} />
            </button>
            <button
              className="icon-btn nav-action-btn"
              title="Rename"
              onClick={(e) => { e.stopPropagation(); setEditingNb(nb.id); setEditName(nb.name); }}
            >
              <Pencil size={13} />
            </button>
            {nb.id !== 'nb_inbox' && (
              <button
                className="icon-btn nav-action-btn danger"
                title="Delete notebook"
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm(`Delete "${nb.name}" and its sub-notebooks? Notes will be moved to Inbox.`)) {
                    deleteNotebook(nb.id);
                  }
                }}
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>
        {!isCollapsed && kids.length > 0 && (
          <div className="nav-children">
            {kids.map((k) => renderNotebook(k, depth + 1))}
          </div>
        )}
        {!isCollapsed && creating?.parentId === nb.id && renderCreateInput(depth + 1)}
      </div>
    );
  };

  const renderCreateInput = (depth: number) => (
    <div className="nav-create-row" style={{ paddingLeft: 28 + depth * 14 }}>
      <Folder size={14} className="muted" />
      <input
        className="inline-rename"
        autoFocus
        placeholder="Notebook name..."
        value={draftName}
        onChange={(e) => setDraftName(e.target.value)}
        onBlur={() => {
          if (draftName.trim()) createNotebook(draftName, creating?.parentId ?? null);
          setCreating(null);
          setDraftName('');
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            if (draftName.trim()) createNotebook(draftName, creating?.parentId ?? null);
            setCreating(null);
            setDraftName('');
          }
          if (e.key === 'Escape') { setCreating(null); setDraftName(''); }
        }}
      />
    </div>
  );

  return (
    <aside className="sidebar">
      <div className="pane-header sidebar-header">
        <div className="pane-header-left">
          <div className="app-brand">
            <span className="brand-mark">S</span>
            <span className="brand-name">Slate</span>
          </div>
        </div>
      </div>

      <div className="pane-body sidebar-body">
        <div className="nav-section">
          {navItem('all', 'All Notes', <FileText size={15} />, counts.all, activeView.mode === 'all', () => setActiveView({ mode: 'all' }))}
          {navItem('inbox', 'Inbox', <Inbox size={15} />, counts.inbox, activeView.mode === 'inbox', () => setActiveView({ mode: 'inbox' }))}
          {navItem('pinned', 'Pinned', <Pin size={15} />, counts.pinned, activeView.mode === 'pinned', () => setActiveView({ mode: 'pinned' }))}
          {navItem('trash', 'Trash', <Trash2 size={15} />, counts.trash, activeView.mode === 'trash', () => setActiveView({ mode: 'trash' }))}
        </div>

        <div className="section-label">
          <span>Notebooks</span>
          <button className="icon-btn section-add" title="New notebook" onClick={() => { setCreating({ parentId: null }); setDraftName(''); }}>
            <Plus size={14} />
          </button>
        </div>
        <div className="nav-section">
          {roots.map((nb) => renderNotebook(nb, 0))}
          {creating?.parentId === null && renderCreateInput(0)}
          {roots.length === 0 && !creating && (
            <div className="nav-empty">No notebooks yet.</div>
          )}
        </div>

        <div className="section-label">
          <span>Status</span>
        </div>
        <div className="nav-section">
          {navItem('status-active', 'Active', <BookOpen size={15} />, counts.byStatus.active, activeView.mode === 'status' && activeView.status === 'active', () => setActiveView({ mode: 'status', status: 'active' }))}
          {navItem('status-onhold', 'On Hold', <Clock size={15} />, counts.byStatus.on_hold, activeView.mode === 'status' && activeView.status === 'on_hold', () => setActiveView({ mode: 'status', status: 'on_hold' }))}
          {navItem('status-completed', 'Completed', <CircleCheck size={15} />, counts.byStatus.completed, activeView.mode === 'status' && activeView.status === 'completed', () => setActiveView({ mode: 'status', status: 'completed' }))}
          {navItem('status-dropped', 'Dropped', <XCircle size={15} />, counts.byStatus.dropped, activeView.mode === 'status' && activeView.status === 'dropped', () => setActiveView({ mode: 'status', status: 'dropped' }))}
        </div>

        <div className="section-label">
          <span>Tags</span>
          <button className="icon-btn section-add" title="New tag" onClick={() => { setCreatingTag(true); setTagDraft(''); }}>
            <Plus size={14} />
          </button>
        </div>
        <div className="nav-section">
          {tags.map((tag) => (
            <div key={tag.id} className={`nav-item-row ${activeView.mode === 'tag' && activeView.tagId === tag.id ? 'active' : ''}`}>
              <button
                className={`nav-item nav-item-main ${activeView.mode === 'tag' && activeView.tagId === tag.id ? 'active' : ''}`}
                style={{ paddingLeft: 26 }}
                onClick={() => setActiveView({ mode: 'tag', tagId: tag.id })}
              >
                <span className="nav-icon tag-hash" style={{ color: tag.color }}><Hash size={14} /></span>
                <span className="nav-label">{tag.name}</span>
                <span className="nav-count">{counts.byTag[tag.id] || 0}</span>
              </button>
              <div className="nav-row-actions">
                <button className="icon-btn nav-action-btn danger" title="Delete tag" onClick={() => deleteTag(tag.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
          {creatingTag && (
            <div className="nav-create-row" style={{ paddingLeft: 26 }}>
              <TagIcon size={14} className="muted" />
              <input
                className="inline-rename"
                autoFocus
                placeholder="tag-name..."
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onBlur={() => { if (tagDraft.trim()) createTag(tagDraft); setCreatingTag(false); setTagDraft(''); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { if (tagDraft.trim()) createTag(tagDraft); setCreatingTag(false); setTagDraft(''); }
                  if (e.key === 'Escape') { setCreatingTag(false); setTagDraft(''); }
                }}
              />
            </div>
          )}
          {tags.length === 0 && !creatingTag && <div className="nav-empty">No tags yet.</div>}
        </div>
      </div>

      <div className="pane-footer sidebar-footer">
        <button className="sidebar-footer-status" onClick={() => setAppearanceOpen((v) => !v)}>
          {updateAvailable && <span className="footer-update-dot" title="Update available" />}
          <span className="muted">Nature</span>
          <span className="footer-status-dot" />
        </button>
        <div className="sidebar-footer-actions">
          <button
            className={`icon-btn ${wallpaperEnabled && !glass ? 'active' : ''}`}
            title={wallpaperEnabled ? 'Hide wallpaper' : 'Show wallpaper'}
            onClick={() => setWallpaperEnabled(!wallpaperEnabled)}
          >
            <ImageIcon size={14} />
          </button>
          <button
            className={`icon-btn ${glass ? 'active' : ''}`}
            title={glass ? 'Disable glass effect' : 'Enable glass effect'}
            onClick={toggleGlass}
          >
            <Sparkles size={14} />
          </button>
          <button className="icon-btn" title="Appearance settings" onClick={() => setAppearanceOpen((v) => !v)}>
            <Palette size={14} />
          </button>
          <button
            className="icon-btn"
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <button className="icon-btn" title="Hide sidebar" onClick={toggleSidebar}>
            <PanelLeftClose size={14} />
          </button>
        </div>
      </div>

      {appearanceOpen && (
        <div className="appearance-popover sidebar-appearance">
          <div className="appearance-title">Appearance</div>

          <div className="appearance-row">
            <span>Accent</span>
            <div className="accent-grid">
              {(Object.keys(ACCENTS) as (keyof typeof ACCENTS)[]).map((id) => (
                <button
                  key={id}
                  className={`accent-swatch ${accent === id ? 'active' : ''}`}
                  title={ACCENTS[id].label}
                  style={{ background: ACCENTS[id].accent }}
                  onClick={() => setAccent(id)}
                />
              ))}
            </div>
          </div>

          <div className="appearance-row">
            <span>Wallpaper</span>
            <button
              className={`mini-toggle ${wallpaperEnabled ? 'active' : ''}`}
              onClick={() => setWallpaperEnabled(!wallpaperEnabled)}
            >
              {wallpaperEnabled ? 'On' : 'Off'}
            </button>
          </div>
          <label className="appearance-slider">
            <span>Intensity <b>{wallpaperOpacity}%</b></span>
            <input type="range" min="0" max="100" value={wallpaperOpacity} onChange={(e) => setWallpaperOpacity(Number(e.target.value))} />
          </label>
          <label className="appearance-slider">
            <span>Contrast <b>{wallpaperContrast}%</b></span>
            <input type="range" min="50" max="150" value={wallpaperContrast} onChange={(e) => setWallpaperContrast(Number(e.target.value))} />
          </label>

          <div className="appearance-row updater-row">
            <span>Updates</span>
            <button className="mini-toggle" disabled={updater.checking} onClick={updater.check}>
              {updater.checking ? <RefreshCw size={12} className="spin" /> : <Download size={12} />}
              Check
            </button>
          </div>
          {updateMessage && <div className={`update-message ${updateAvailable ? 'available' : ''}`}>{updateMessage}</div>}
          {updateAvailable && updateUrl && (
            <button className="btn primary update-install" onClick={updater.install} disabled={updater.installing}>
              {updater.installing ? <RefreshCw size={13} className="spin" /> : <Download size={13} />}
              {updater.installing ? 'Installing...' : 'Update now'}
            </button>
          )}
          <div className="appearance-hint">Glass mode hides the wallpaper automatically.</div>
        </div>
      )}
    </aside>
  );
}
