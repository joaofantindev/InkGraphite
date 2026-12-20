import { FilePlus2, Pin, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useStore } from '../../lib/store';
import { formatDate, notePreview } from '../../lib/utils';
import type { ActiveView } from '../../types';
import './notes.css';

function viewTitle(view: ActiveView, notebookName?: string, tagName?: string): string {
  switch (view.mode) {
    case 'all': return 'All Notes';
    case 'inbox': return 'Inbox';
    case 'pinned': return 'Pinned';
    case 'trash': return 'Trash';
    case 'notebook': return notebookName || 'Notebook';
    case 'tag': return tagName ? `#${tagName}` : 'Tag';
    case 'status': {
      const labels: Record<string, string> = { active: 'Active', on_hold: 'On Hold', completed: 'Completed', dropped: 'Dropped' };
      return labels[view.status || 'active'] || 'Status';
    }
    default: return 'Notes';
  }
}

export function NoteList() {
  const {
    visibleNotes,
    selectedNoteId,
    selectNote,
    createNote,
    activeView,
    notebooks,
    tags,
    searchQuery,
    setSearchQuery,
    moveNoteToTrash,
  } = useStore();

  const notebookName = activeView.mode === 'notebook' ? notebooks.find((n) => n.id === activeView.notebookId)?.name : undefined;
  const tagName = activeView.mode === 'tag' ? tags.find((t) => t.id === activeView.tagId)?.name : undefined;
  const title = viewTitle(activeView, notebookName, tagName);

  return (
    <section className="note-list-pane">
      <div className="pane-header note-list-header">
        <div className="pane-header-left note-list-title-wrap">
          <div className="note-list-title-block">
            <span className="pane-header-title note-list-title">{title}</span>
            <span className="note-list-count">{visibleNotes.length} {visibleNotes.length === 1 ? 'note' : 'notes'}</span>
          </div>
        </div>
        <div className="pane-header-actions">
          <button className="icon-btn" title="New note" onClick={createNote}>
            <FilePlus2 size={16} />
          </button>
        </div>
      </div>

      <div className="note-list-search">
        <Search size={14} className="note-search-icon" />
        <input
          className="note-search-input"
          placeholder="Search notes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          spellCheck={false}
        />
        {searchQuery && (
          <button className="note-search-clear" onClick={() => setSearchQuery('')} aria-label="Clear search">×</button>
        )}
      </div>

      <div className="pane-body note-list-body">
        {visibleNotes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              {searchQuery ? <Search size={28} strokeWidth={1.5} /> : <SlidersHorizontal size={28} strokeWidth={1.5} />}
            </div>
            <div className="empty-title">{searchQuery ? 'No matching notes' : 'No notes here'}</div>
            <div className="empty-desc">
              {searchQuery
                ? 'Try a different search term or clear the current filter.'
                : activeView.mode === 'trash'
                  ? 'Deleted notes will appear here.'
                  : 'Create a new note to get started.'}
            </div>
            {!searchQuery && activeView.mode !== 'trash' && (
              <button className="btn primary" style={{ marginTop: 8 }} onClick={createNote}>
                <FilePlus2 size={14} />
                New note
              </button>
            )}
          </div>
        ) : (
          <ul className="note-list">
            {visibleNotes.map((note) => {
              const selected = note.id === selectedNoteId;
              return (
                <li key={note.id}>
                  <button
                    className={`note-item ${selected ? 'selected' : ''}`}
                    onClick={() => selectNote(note.id)}
                  >
                    <div className="note-item-top">
                      <span className="note-item-title">{note.title || 'Untitled'}</span>
                      <span className="note-item-time">{formatDate(note.updatedAt)}</span>
                    </div>
                    <div className="note-item-preview">{notePreview(note.content) || 'No additional text'}</div>
                    <div className="note-item-meta">
                      {note.pinned && <span className="meta-pill pin-pill"><Pin size={10} /> Pinned</span>}
                      {note.status !== 'active' && <span className={`meta-pill status-pill status-${note.status}`}>{note.status.replace('_', ' ')}</span>}
                      {note.tags.slice(0, 2).map((t) => (
                        <span key={t.id} className="meta-pill tag-pill">#{t.name}</span>
                      ))}
                      {note.tags.length > 2 && <span className="meta-pill tag-pill">+{note.tags.length - 2}</span>}
                    </div>
                  </button>
                  {activeView.mode !== 'trash' && selected && (
                    <button
                      className="note-item-delete"
                      title="Move to trash"
                      onClick={(e) => { e.stopPropagation(); moveNoteToTrash(note.id); }}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
