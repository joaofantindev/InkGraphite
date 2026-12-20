import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ActiveView, Note, Notebook, NoteStatus, Tag } from '../types';
import { seedNotes, seedNotebooks, seedTags } from './seed';
import { nowIso, uid } from './utils';

const STORAGE_KEY = 'notes-app-state-v1';

interface PersistedState {
  notes: Note[];
  notebooks: Notebook[];
  tags: Tag[];
}

interface Store {
  notes: Note[];
  notebooks: Notebook[];
  tags: Tag[];
  activeView: ActiveView;
  selectedNoteId: string | null;
  searchQuery: string;
  saveState: 'saved' | 'saving';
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

function loadInitial(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.notes) && Array.isArray(parsed.notebooks) && Array.isArray(parsed.tags)) {
        return parsed;
      }
    }
  } catch {
    // fall back to seed
  }
  return { notes: seedNotes, notebooks: seedNotebooks, tags: seedTags };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(loadInitial, []);
  const [notes, setNotes] = useState<Note[]>(initial.notes);
  const [notebooks, setNotebooks] = useState<Notebook[]>(initial.notebooks);
  const [tags, setTags] = useState<Tag[]>(initial.tags);
  const [activeView, setActiveView] = useState<ActiveView>({ mode: 'all' });
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(initial.notes.find((n) => !n.trashed)?.id ?? null);
  const [searchQuery, setSearchQuery] = useState('');
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const saveTimer = useRef<number | null>(null);
  const hydrated = useRef(false);

  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      return;
    }
    setSaveState('saving');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      const payload: PersistedState = { notes, notebooks, tags };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setSaveState('saved');
    }, 350);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [notes, notebooks, tags]);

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
  }, [activeView, tags]);

  const updateNote = useCallback((id: string, patch: Partial<Pick<Note, 'title' | 'content' | 'status' | 'pinned' | 'trashed' | 'notebookId'>>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: nowIso() } : n)),
    );
  }, []);

  const moveNoteToTrash = useCallback((id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, trashed: true, pinned: false, updatedAt: nowIso() } : n)));
  }, []);

  const restoreNote = useCallback((id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, trashed: false, updatedAt: nowIso() } : n)));
  }, []);

  const deleteNotePermanent = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setSelectedNoteId((cur) => (cur === id ? null : cur));
  }, []);

  const duplicateNote = useCallback((id: string) => {
    setNotes((prev) => {
      const src = prev.find((n) => n.id === id);
      if (!src) return prev;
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
      setSelectedNoteId(copy.id);
      return [copy, ...prev];
    });
  }, []);

  const togglePin = useCallback((id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned, updatedAt: nowIso() } : n)));
  }, []);

  const createNotebook = useCallback((name: string, parentId: string | null) => {
    const t = nowIso();
    const nb: Notebook = { id: uid('nb'), name: name.trim() || 'Untitled notebook', parentId, icon: parentId ? 'folder' : 'book', sortOrder: Date.now(), createdAt: t, updatedAt: t };
    setNotebooks((prev) => [...prev, nb]);
    setActiveView({ mode: 'notebook', notebookId: nb.id });
  }, []);

  const renameNotebook = useCallback((id: string, name: string) => {
    setNotebooks((prev) => prev.map((n) => (n.id === id ? { ...n, name: name.trim() || n.name, updatedAt: nowIso() } : n)));
  }, []);

  const deleteNotebook = useCallback((id: string) => {
    setNotebooks((prev) => {
      const toDelete = new Set<string>();
      const collect = (target: string) => {
        toDelete.add(target);
        prev.filter((n) => n.parentId === target).forEach((c) => collect(c.id));
      };
      collect(id);
      // Move notes from deleted notebooks to inbox
      setNotes((ns) => ns.map((n) => (n.notebookId && toDelete.has(n.notebookId) ? { ...n, notebookId: 'nb_inbox', updatedAt: nowIso() } : n)));
      if (activeView.mode === 'notebook' && activeView.notebookId && toDelete.has(activeView.notebookId)) {
        setActiveView({ mode: 'all' });
      }
      return prev.filter((n) => !toDelete.has(n.id));
    });
  }, [activeView]);

  const createTag = useCallback((name: string): Tag | null => {
    const clean = name.trim().toLowerCase().replace(/\s+/g, '-');
    if (!clean) return null;
    const existing = tags.find((t) => t.name === clean);
    if (existing) return existing;
    const tag: Tag = { id: uid('tag'), name: clean, color: '#7fb59a', createdAt: nowIso() };
    setTags((prev) => {
      if (prev.some((t) => t.name === clean)) return prev;
      return [...prev, tag];
    });
    return tag;
  }, [tags]);

  const deleteTag = useCallback((id: string) => {
    setTags((prev) => prev.filter((t) => t.id !== id));
    setNotes((prev) => prev.map((n) => ({ ...n, tags: n.tags.filter((t) => t.id !== id) })));
    if (activeView.mode === 'tag' && activeView.tagId === id) setActiveView({ mode: 'all' });
  }, [activeView]);

  const toggleNoteTag = useCallback((noteId: string, tagId: string) => {
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId) return n;
        const has = n.tags.some((t) => t.id === tagId);
        const tag = tags.find((t) => t.id === tagId);
        if (!tag) return n;
        return { ...n, tags: has ? n.tags.filter((t) => t.id !== tagId) : [...n.tags, tag], updatedAt: nowIso() };
      }),
    );
  }, [tags]);

  const addTagToNote = useCallback((noteId: string, tag: Tag) => {
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId) return n;
        if (n.tags.some((t) => t.id === tag.id)) return n;
        return { ...n, tags: [...n.tags, tag], updatedAt: nowIso() };
      }),
    );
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

  // Keep selection valid
  useEffect(() => {
    if (selectedNoteId && visibleNotes.some((n) => n.id === selectedNoteId)) return;
    setSelectedNoteId(visibleNotes[0]?.id ?? null);
  }, [visibleNotes, selectedNoteId]);

  const value: Store = {
    notes,
    notebooks,
    tags,
    activeView,
    selectedNoteId,
    searchQuery,
    saveState,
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
