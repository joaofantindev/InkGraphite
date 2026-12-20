import { useEffect, useMemo, useState } from 'react';
import {
  Book,
  Calendar,
  Check,
  Clock,
  Columns2,
  Copy,
  Eye,
  FileText,
  Hash,
  Moon,
  MoreHorizontal,
  Pencil,
  Pin,
  RotateCcw,
  Sun,
  Tag as TagIcon,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { useTheme } from '../../lib/theme';
import { formatDateLong, titleFromContent } from '../../lib/utils';
import type { NoteStatus } from '../../types';
import { MarkdownEditor } from './MarkdownEditor';
import { MarkdownPreview } from './MarkdownPreview';
import './editor.css';

type EditorMode = 'edit' | 'preview' | 'split';

const STATUS_OPTIONS: { value: NoteStatus; label: string; icon: React.ReactNode }[] = [
  { value: 'active', label: 'Active', icon: <span className="status-dot st-active" /> },
  { value: 'on_hold', label: 'On Hold', icon: <Clock size={13} /> },
  { value: 'completed', label: 'Completed', icon: <Check size={13} /> },
  { value: 'dropped', label: 'Dropped', icon: <X size={13} /> },
];

export function EditorPane() {
  const {
    selectedNote,
    notebooks,
    tags,
    updateNote,
    moveNoteToTrash,
    restoreNote,
    deleteNotePermanent,
    duplicateNote,
    togglePin,
    toggleNoteTag,
    addTagToNote,
    createTag,
    saveState,
    activeView,
  } = useStore();
  const { theme, setTheme, glass, toggleGlass } = useTheme();

  const [mode, setMode] = useState<EditorMode>('split');
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [showNotebookPicker, setShowNotebookPicker] = useState(false);
  const [showStatusPicker, setShowStatusPicker] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  // close popovers when note changes
  useEffect(() => {
    setShowTagPicker(false);
    setShowNotebookPicker(false);
    setShowStatusPicker(false);
    setMoreOpen(false);
    setTagInput('');
  }, [selectedNote?.id]);

  const notebookName = useMemo(() => {
    if (!selectedNote?.notebookId) return 'No notebook';
    return notebooks.find((n) => n.id === selectedNote.notebookId)?.name || 'Notebook';
  }, [selectedNote, notebooks]);

  if (!selectedNote) {
    return (
      <section className="editor-pane">
        <div className="pane-header editor-header">
          <div className="pane-header-left">
            <span className="pane-header-title">Editor</span>
          </div>
        </div>
        <div className="pane-body editor-empty">
          <div className="empty-state">
            <div className="empty-icon"><FileText size={34} strokeWidth={1.25} /></div>
            <div className="empty-title">No note selected</div>
            <div className="empty-desc">Select a note from the list or create a new one to start writing.</div>
          </div>
        </div>
      </section>
    );
  }

  const note = selectedNote;
  const isTrash = activeView.mode === 'trash' || note.trashed;

  const handleTitleChange = (value: string) => {
    updateNote(note.id, { title: value });
  };

  const handleContentChange = (value: string) => {
    // Auto-title: if title is empty/Untitled and content has a first line, derive it.
    const patch: { content: string; title?: string } = { content: value };
    if (!note.title || note.title === 'Untitled') {
      const derived = titleFromContent(value);
      if (derived && derived !== 'Untitled') patch.title = derived;
    }
    updateNote(note.id, patch);
  };

  const addTagByName = (name: string) => {
    const clean = name.trim().toLowerCase().replace(/\s+/g, '-');
    if (!clean) return;
    const existing = tags.find((t) => t.name === clean);
    if (existing) {
      if (!note.tags.some((t) => t.id === existing.id)) toggleNoteTag(note.id, existing.id);
      setTagInput('');
      return;
    }
    const created = createTag(clean);
    if (created) {
      addTagToNote(note.id, created);
    }
    setTagInput('');
  };

  const statusLabel = STATUS_OPTIONS.find((s) => s.value === note.status)?.label || 'Active';

  return (
    <section className="editor-pane">
      <div className="pane-header editor-header">
        <div className="pane-header-left editor-header-left">
          <div className="editor-breadcrumb">
            <button className="breadcrumb-btn" onClick={() => setShowNotebookPicker((v) => !v)} title="Move to notebook">
              <Book size={13} />
              <span>{notebookName}</span>
            </button>
            {showNotebookPicker && (
              <div className="popover popover-notebook">
                <div className="popover-title">Move to notebook</div>
                <button
                  className={`popover-item ${note.notebookId === null ? 'active' : ''}`}
                  onClick={() => { updateNote(note.id, { notebookId: null }); setShowNotebookPicker(false); }}
                >
                  <span className="popover-item-label">No notebook</span>
                </button>
                {notebooks.map((nb) => (
                  <button
                    key={nb.id}
                    className={`popover-item ${note.notebookId === nb.id ? 'active' : ''}`}
                    onClick={() => { updateNote(note.id, { notebookId: nb.id }); setShowNotebookPicker(false); }}
                  >
                    <span className="popover-item-label" style={{ paddingLeft: nb.parentId ? 12 : 0 }}>
                      {nb.parentId ? '↳ ' : ''}{nb.name}
                    </span>
                    {note.notebookId === nb.id && <Check size={13} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="breadcrumb-sep">/</span>
          <span className="editor-header-name">{note.title || 'Untitled'}</span>
        </div>

        <div className="pane-header-actions editor-actions">
          <div className="save-indicator" aria-live="polite">
            <span className={`save-dot ${saveState}`} />
            <span className="save-text">{saveState === 'saving' ? 'Saving...' : 'Saved'}</span>
          </div>

          <div className="appearance-controls" title="Appearance">
            <button className={`icon-btn ${glass ? 'active' : ''}`} onClick={toggleGlass} title={glass ? 'Disable glass effect' : 'Enable glass effect'}>
              {/* reuse Eye icon space via textless button; simple dot indicator */}
              <span className="glass-dot" aria-hidden="true" />
            </button>
            <div className="theme-segment" role="group" aria-label="Theme">
              <button className={`seg-btn ${theme === 'light' ? 'active' : ''}`} onClick={() => setTheme('light')} title="Light theme">
                <Sun size={13} />
              </button>
              <button className={`seg-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => setTheme('dark')} title="Dark theme">
                <Moon size={13} />
              </button>
            </div>
          </div>

          <div className="mode-switch">
            <button className={`mode-btn ${mode === 'edit' ? 'active' : ''}`} onClick={() => setMode('edit')} title="Editor only">
              <Pencil size={14} />
            </button>
            <button className={`mode-btn ${mode === 'split' ? 'active' : ''}`} onClick={() => setMode('split')} title="Split view">
              <Columns2 size={14} />
            </button>
            <button className={`mode-btn ${mode === 'preview' ? 'active' : ''}`} onClick={() => setMode('preview')} title="Preview only">
              <Eye size={14} />
            </button>
          </div>

          <button className={`icon-btn ${note.pinned ? 'active' : ''}`} title={note.pinned ? 'Unpin note' : 'Pin note'} onClick={() => togglePin(note.id)}>
            <Pin size={16} />
          </button>

          <div className="more-wrap">
            <button className="icon-btn" title="More actions" onClick={() => setMoreOpen((v) => !v)}>
              <MoreHorizontal size={16} />
            </button>
            {moreOpen && (
              <div className="popover popover-more">
                <button className="popover-item" onClick={() => { duplicateNote(note.id); setMoreOpen(false); }}>
                  <Copy size={14} /><span className="popover-item-label">Duplicate note</span>
                </button>
                {!isTrash ? (
                  <button className="popover-item danger" onClick={() => { moveNoteToTrash(note.id); setMoreOpen(false); }}>
                    <Trash2 size={14} /><span className="popover-item-label">Move to trash</span>
                  </button>
                ) : (
                  <>
                    <button className="popover-item" onClick={() => { restoreNote(note.id); setMoreOpen(false); }}>
                      <RotateCcw size={14} /><span className="popover-item-label">Restore note</span>
                    </button>
                    <button className="popover-item danger" onClick={() => { if (window.confirm('Delete this note permanently?')) { deleteNotePermanent(note.id); setMoreOpen(false); } }}>
                      <Trash2 size={14} /><span className="popover-item-label">Delete permanently</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="editor-meta-bar">
        <div className="meta-field meta-status">
          <button className="meta-trigger" onClick={() => { setShowStatusPicker((v) => !v); setShowTagPicker(false); setShowNotebookPicker(false); }}>
            <span className={`status-badge status-${note.status}`}>{statusLabel}</span>
          </button>
          {showStatusPicker && (
            <div className="popover popover-status">
              {STATUS_OPTIONS.map((opt) => (
                <button key={opt.value} className={`popover-item ${note.status === opt.value ? 'active' : ''}`} onClick={() => { updateNote(note.id, { status: opt.value }); setShowStatusPicker(false); }}>
                  <span className="popover-item-icon">{opt.icon}</span>
                  <span className="popover-item-label">{opt.label}</span>
                  {note.status === opt.value && <Check size={13} className="popover-check" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="meta-divider" />

        <div className="meta-field meta-tags">
          <TagIcon size={13} className="meta-icon" />
          <div className="tag-chips">
            {note.tags.map((t) => (
              <span key={t.id} className="tag-chip">
                <span className="tag-chip-hash" style={{ color: t.color }}>#</span>
                {t.name}
                <button className="tag-chip-remove" onClick={() => toggleNoteTag(note.id, t.id)} aria-label={`Remove ${t.name}`}>
                  <X size={11} />
                </button>
              </span>
            ))}
            <div className="tag-add-wrap">
              <button className="tag-add-btn" onClick={() => { setShowTagPicker((v) => !v); setShowStatusPicker(false); setShowNotebookPicker(false); }}>
                <Hash size={12} />
                <span>Add tag</span>
              </button>
              {showTagPicker && (
                <div className="popover popover-tags">
                  <div className="popover-title">Tags</div>
                  <input
                    className="popover-input"
                    placeholder="Add or find tag..."
                    value={tagInput}
                    autoFocus
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') { e.preventDefault(); addTagByName(tagInput); }
                      if (e.key === 'Escape') setShowTagPicker(false);
                    }}
                  />
                  <div className="popover-list">
                    {tags
                      .filter((t) => t.name.includes(tagInput.trim().toLowerCase()))
                      .map((t) => {
                        const attached = note.tags.some((x) => x.id === t.id);
                        return (
                          <button key={t.id} className={`popover-item ${attached ? 'active' : ''}`} onClick={() => toggleNoteTag(note.id, t.id)}>
                            <span className="tag-dot" style={{ background: t.color }} />
                            <span className="popover-item-label">{t.name}</span>
                            {attached && <Check size={13} className="popover-check" />}
                          </button>
                        );
                      })}
                    {tagInput.trim() && !tags.some((t) => t.name === tagInput.trim().toLowerCase()) && (
                      <button className="popover-item create-option" onClick={() => addTagByName(tagInput)}>
                        <span className="popover-item-label">Create "{tagInput.trim().toLowerCase()}"</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="meta-spacer" />

        <div className="meta-date" title={`Created: ${formatDateLong(note.createdAt)}\nUpdated: ${formatDateLong(note.updatedAt)}`}>
          <Calendar size={12} />
          <span>Edited {formatDateLong(note.updatedAt)}</span>
        </div>
      </div>

      <div className="editor-title-row">
        <input
          className="editor-title-input"
          value={note.title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Untitled"
          spellCheck={false}
        />
      </div>

      <div className={`editor-body mode-${mode}`}>
        {(mode === 'edit' || mode === 'split') && (
          <div className="editor-pane-editor">
            <MarkdownEditor
              key={note.id}
              value={note.content}
              onChange={handleContentChange}
              placeholderText="Start writing..."
            />
          </div>
        )}
        {mode === 'split' && <div className="editor-split-divider" />}
        {(mode === 'preview' || mode === 'split') && (
          <div className="editor-pane-preview">
            <div className="preview-scroll">
              <MarkdownPreview content={note.content} />
            </div>
          </div>
        )}
      </div>

      <div className="pane-footer editor-footer">
        <div className="editor-footer-left">
          <span>{note.content.length} chars</span>
          <span className="footer-sep">·</span>
          <span>{note.content.trim() ? note.content.trim().split(/\s+/).length : 0} words</span>
          <span className="footer-sep">·</span>
          <span>{note.content.split(/\r?\n/).length} lines</span>
        </div>
        <div className="editor-footer-right">
          <span className="muted">Markdown</span>
        </div>
      </div>
    </section>
  );
}
