import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ActiveView, Note, Notebook, NoteStatus, Tag } from '../types';
import { nowIso, uid } from './utils';
import {
  seedIfEmpty,
  fetchAllData,
  dbCreateNote,
  dbUpdateNote,
  dbDeleteNotePermanent,
  dbCreateNotebook,
  dbRenameNotebook,
  dbDeleteNotebook,
  dbCreateTag,
  dbDeleteTag,
  dbAttachTag,
  dbDetachTag,
  exportWorkspace,
  importWorkspace,
} from './db';

interface Store {
  notes: Note[];
  notebooks: Notebook[];
  tags: Tag[];
  activeView: ActiveView;
  selectedNoteId: string | null;
  searchQuery: string;
  saveState: 'saved' | 'saving';
  loading: boolean;
  setActiveView: (view: ActiveView) => void;
  setSearchQuery: (q: string) => void;
  selectNote: (id: string) => void;
  createNote: () => void;
  updateNote: (id: string, patch: Partial<Pick<Note, 'title' | 'content' | 'status' | 'pinned' | 'trashed' | 'notebookId'>>) => void;
  deleteNotePermanent: (id: string) => void;
  moveNoteToTrash: (id: string) => void;
  restoreNote: (id: string) => void;
  duplicateNote: (id: string) => void;
  togglePin: (id: string) => void;
  createNotebook: (name: string, parentId: string | null) => void;
  renameNotebook: (id: string, name: string) => void;
  deleteNotebook: (id: string) => void;
  createTag: (name: string) => Tag | null;
  deleteTag: (id: string) => void;
  toggleNoteTag: (noteId: string, tagId: string) => void;
  addTagToNote: (noteId: string, tag: Tag) => void;
  exportData: () => Promise<void>;
  importData: (file: File) => Promise<{ notes: number; notebooks: number; tags: number }>;
  counts: {
    all: number;
    inbox: number;
    pinned: number;
    trash: number;
    byNotebook: Record<string, number>;
    byTag: Record<string, number>;
    byStatus: Record<NoteStatus, number>;
  };
  visibleNotes: Note[];
  selectedNote: Note | null;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [activeView, setActiveView] = useState<ActiveView>({ mode: 'all' });
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [loading, setLoading] = useState(true);
  const saveTimer = useRef<number | null>(null);

  const markSaving = useCallback(() => {
    setSaveState('saving');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => setSaveState('saved'), 400);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await seedIfEmpty();
        const data = await fetchAllData();
        if (!mounted) return;
        setNotes(data.notes);
        setNotebooks(data.notebooks);
        setTags(data.tags);
        const first = data.notes.find((n) => !n.trashed) ?? data.notes[0] ?? null;
        setSelectedNoteId(first?.id ?? null);
      } catch (err) {
        console.error('Failed to load database', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const selectNote = useCallback((id: string) => {
    setSelectedNoteId(id);
  }, []);

  const createNote = useCallback(() => {
    const t = nowIso();
    const targetNotebook =
      activeView.mode === 'notebook'
        ? activeView.notebookId ?? null
        : activeView.mode === 'inbox'
          ? 'nb_inbox'
          : null;
    const note: Note = {
      id: uid('note'),
      title: 'Untitled',
      content: '',
      notebookId: targetNotebook,
      status: 'active',
      pinned: false,
      trashed: false,
      createdAt: t,
      updatedAt: t,
      tags: activeView.mode === 'tag' && activeView.tagId ? tags.filter((tg) => tg.id === activeView.tagId) : [],
    };
    setNotes((prev) => [note, ...prev]);
    setSelectedNoteId(note.id);
    if (activeView.mode === 'trash') setActiveView({ mode: 'all' });
    markSaving();
    void dbCreateNote(note).then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
  }, [activeView, tags, markSaving]);

  const updateNote = useCallback((id: string, patch: Partial<Pick<Note, 'title' | 'content' | 'status' | 'pinned' | 'trashed' | 'notebookId'>>) => {
    const updatedAt = nowIso();
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt } : n)));
    markSaving();
    void dbUpdateNote(id, { ...patch, updatedAt }).then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
  }, [markSaving]);

  const moveNoteToTrash = useCallback((id: string) => {
    updateNote(id, { trashed: true, pinned: false });
  }, [updateNote]);

  const restoreNote = useCallback((id: string) => {
    updateNote(id, { trashed: false });
  }, [updateNote]);

  const deleteNotePermanent = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setSelectedNoteId((cur) => (cur === id ? null : cur));
    markSaving();
    void dbDeleteNotePermanent(id).then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
  }, [markSaving]);

  const duplicateNote = useCallback((id: string) => {
    const src = notes.find((n) => n.id === id);
    if (!src) return;
    const t = nowIso();
    const copy: Note = {
      ...src,
      id: uid('note'),
      title: `${src.title || 'Untitled'} (copy)`,
      pinned: false,
      trashed: false,
      createdAt: t,
      updatedAt: t,
      tags: [...src.tags],
    };
    setNotes((prev) => [copy, ...prev]);
    setSelectedNoteId(copy.id);
    markSaving();
    void dbCreateNote(copy).then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
  }, [notes, markSaving]);

  const togglePin = useCallback((id: string) => {
    const note = notes.find((n) => n.id === id);
    if (!note) return;
    updateNote(id, { pinned: !note.pinned });
  }, [notes, updateNote]);

  const createNotebook = useCallback((name: string, parentId: string | null) => {
    const t = nowIso();
    const nb: Notebook = { id: uid('nb'), name: name.trim() || 'Untitled notebook', parentId, icon: parentId ? 'folder' : 'book', sortOrder: Date.now(), createdAt: t, updatedAt: t };
    setNotebooks((prev) => [...prev, nb]);
    setActiveView({ mode: 'notebook', notebookId: nb.id });
    markSaving();
    void dbCreateNotebook(nb).then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
  }, [markSaving]);

  const renameNotebook = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const updatedAt = nowIso();
    setNotebooks((prev) => prev.map((n) => (n.id === id ? { ...n, name: trimmed, updatedAt } : n)));
    markSaving();
    void dbRenameNotebook(id, trimmed, updatedAt).then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
  }, [markSaving]);

  const deleteNotebook = useCallback((id: string) => {
    // compute descendants locally for immediate UI
    setNotebooks((prev) => {
      const toDelete = new Set<string>();
      const collect = (target: string) => {
        toDelete.add(target);
        prev.filter((n) => n.parentId === target).forEach((c) => collect(c.id));
      };
      collect(id);
      setNotes((ns) => ns.map((n) => (n.notebookId && toDelete.has(n.notebookId) ? { ...n, notebookId: 'nb_inbox', updatedAt: nowIso() } : n)));
      if (activeView.mode === 'notebook' && activeView.notebookId && toDelete.has(activeView.notebookId)) {
        setActiveView({ mode: 'all' });
      }
      return prev.filter((n) => !toDelete.has(n.id));
    });
    markSaving();
    void dbDeleteNotebook(id).then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
  }, [activeView, markSaving]);

  const createTag = useCallback((name: string): Tag | null => {
    const clean = name.trim().toLowerCase().replace(/\s+/g, '-');
    if (!clean) return null;
    const existing = tags.find((t) => t.name === clean);
    if (existing) return existing;
    const tag: Tag = { id: uid('tag'), name: clean, color: '#7fb59a', createdAt: nowIso() };
    setTags((prev) => (prev.some((t) => t.name === clean) ? prev : [...prev, tag]));
    markSaving();
    void dbCreateTag(tag).then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
    return tag;
  }, [tags, markSaving]);

  const deleteTag = useCallback((id: string) => {
    setTags((prev) => prev.filter((t) => t.id !== id));
    setNotes((prev) => prev.map((n) => ({ ...n, tags: n.tags.filter((t) => t.id !== id) })));
    if (activeView.mode === 'tag' && activeView.tagId === id) setActiveView({ mode: 'all' });
    markSaving();
    void dbDeleteTag(id).then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
  }, [activeView, markSaving]);

  const toggleNoteTag = useCallback((noteId: string, tagId: string) => {
    const tag = tags.find((t) => t.id === tagId);
    if (!tag) return;
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;
    const has = note.tags.some((t) => t.id === tagId);
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId) return n;
        return { ...n, tags: has ? n.tags.filter((t) => t.id !== tagId) : [...n.tags, tag], updatedAt: nowIso() };
      }),
    );
    markSaving();
    const op = has ? dbDetachTag(noteId, tagId) : dbAttachTag(noteId, tagId);
    void op.then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
  }, [tags, notes, markSaving]);

  const addTagToNote = useCallback((noteId: string, tag: Tag) => {
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId) return n;
        if (n.tags.some((t) => t.id === tag.id)) return n;
        return { ...n, tags: [...n.tags, tag], updatedAt: nowIso() };
      }),
    );
    markSaving();
    void dbAttachTag(noteId, tag.id).then(() => setSaveState('saved')).catch((e) => { console.error(e); setSaveState('saved'); });
  }, [markSaving]);

  const exportData = useCallback(async () => {
    const payload = await exportWorkspace();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    a.href = url;
    a.download = `slate-notes-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, []);

  const importData = useCallback(async (file: File) => {
    const text = await file.text();
    const payload = JSON.parse(text) as unknown;
    const result = await importWorkspace(payload);
    const data = await fetchAllData();
    setNotes(data.notes);
    setNotebooks(data.notebooks);
    setTags(data.tags);
    setSelectedNoteId((cur) => (cur && data.notes.some((n) => n.id === cur) ? cur : (data.notes.find((n) => !n.trashed)?.id ?? data.notes[0]?.id ?? null)));
    return result;
  }, []);

  const counts = useMemo(() => {
    const active = notes.filter((n) => !n.trashed);
    const byNotebook: Record<string, number> = {};
    const byTag: Record<string, number> = {};
    const byStatus: Record<NoteStatus, number> = { active: 0, on_hold: 0, completed: 0, dropped: 0 };
    for (const n of active) {
      if (n.notebookId) byNotebook[n.notebookId] = (byNotebook[n.notebookId] || 0) + 1;
      for (const t of n.tags) byTag[t.id] = (byTag[t.id] || 0) + 1;
      byStatus[n.status]++;
    }
    return {
      all: active.length,
      inbox: active.filter((n) => n.notebookId === 'nb_inbox').length,
      pinned: active.filter((n) => n.pinned).length,
      trash: notes.filter((n) => n.trashed).length,
      byNotebook,
      byTag,
      byStatus,
    };
  }, [notes]);

  const visibleNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = notes.slice();
    if (activeView.mode === 'trash') {
      list = list.filter((n) => n.trashed);
    } else {
      list = list.filter((n) => !n.trashed);
      if (activeView.mode === 'inbox') list = list.filter((n) => n.notebookId === 'nb_inbox');
      if (activeView.mode === 'notebook' && activeView.notebookId) list = list.filter((n) => n.notebookId === activeView.notebookId);
      if (activeView.mode === 'tag' && activeView.tagId) list = list.filter((n) => n.tags.some((t) => t.id === activeView.tagId));
      if (activeView.mode === 'pinned') list = list.filter((n) => n.pinned);
      if (activeView.mode === 'status' && activeView.status) list = list.filter((n) => n.status === activeView.status);
    }
    if (q) {
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.name.toLowerCase().includes(q)),
      );
    }
    list.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
    return list;
  }, [notes, activeView, searchQuery]);

  const selectedNote = useMemo(() => notes.find((n) => n.id === selectedNoteId) ?? null, [notes, selectedNoteId]);

  useEffect(() => {
    if (loading) return;
    if (selectedNoteId && visibleNotes.some((n) => n.id === selectedNoteId)) return;
    setSelectedNoteId(visibleNotes[0]?.id ?? null);
  }, [visibleNotes, selectedNoteId, loading]);

  const value: Store = {
    notes,
    notebooks,
    tags,
    activeView,
    selectedNoteId,
    searchQuery,
    saveState,
    loading,
    setActiveView,
    setSearchQuery,
    selectNote,
    createNote,
    updateNote,
    deleteNotePermanent,
    moveNoteToTrash,
    restoreNote,
    duplicateNote,
    togglePin,
    createNotebook,
    renameNotebook,
    deleteNotebook,
    createTag,
    deleteTag,
    toggleNoteTag,
    addTagToNote,
    exportData,
    importData,
    counts,
    visibleNotes,
    selectedNote,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
