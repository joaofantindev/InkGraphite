import Database from '@tauri-apps/plugin-sql';
import type { Note, Notebook, NoteStatus, Tag } from '../types';
import { seedNotebooks, seedNotes, seedTags } from './seed';
import { nowIso, uid } from './utils';

type DbNoteRow = {
  id: string;
  title: string;
  content: string;
  notebook_id: string | null;
  status: NoteStatus;
  pinned: number;
  trashed: number;
  created_at: string;
  updated_at: string;
};

type DbNotebookRow = {
  id: string;
  name: string;
  parent_id: string | null;
  icon: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type DbTagRow = {
  id: string;
  name: string;
  color: string;
  created_at: string;
};

type DbNoteTagRow = {
  note_id: string;
  tag_id: string;
  name: string;
  color: string;
  created_at: string;
};

let dbPromise: Promise<Database> | null = null;

export async function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = Database.load('sqlite:slate.db');
  }
  return dbPromise;
}

function mapNotebook(r: DbNotebookRow): Notebook {
  return {
    id: r.id,
    name: r.name,
    parentId: r.parent_id,
    icon: r.icon,
    sortOrder: r.sort_order,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function mapTag(r: DbTagRow): Tag {
  return { id: r.id, name: r.name, color: r.color, createdAt: r.created_at };
}

function mapNote(r: DbNoteRow, tags: Tag[]): Note {
  return {
    id: r.id,
    title: r.title,
    content: r.content,
    notebookId: r.notebook_id,
    status: r.status,
    pinned: !!r.pinned,
    trashed: !!r.trashed,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    tags,
  };
}

export async function fetchAllData(): Promise<{ notes: Note[]; notebooks: Notebook[]; tags: Tag[] }> {
  const db = await getDb();
  const [noteRows, notebookRows, tagRows, noteTagRows] = await Promise.all([
    db.select<DbNoteRow[]>('SELECT id, title, content, notebook_id, status, pinned, trashed, created_at, updated_at FROM notes ORDER BY updated_at DESC'),
    db.select<DbNotebookRow[]>('SELECT id, name, parent_id, icon, sort_order, created_at, updated_at FROM notebooks ORDER BY sort_order ASC, name ASC'),
    db.select<DbTagRow[]>('SELECT id, name, color, created_at FROM tags ORDER BY name ASC'),
    db.select<DbNoteTagRow[]>(`
      SELECT nt.note_id, t.id as tag_id, t.name, t.color, t.created_at
      FROM note_tags nt
      JOIN tags t ON t.id = nt.tag_id
      ORDER BY t.name ASC
    `),
  ]);

  const tags = tagRows.map(mapTag);
  const tagsById = new Map(tags.map((t) => [t.id, t]));
  const tagsByNote = new Map<string, Tag[]>();
  for (const row of noteTagRows) {
    const list = tagsByNote.get(row.note_id) || [];
    const tag = tagsById.get(row.tag_id) || { id: row.tag_id, name: row.name, color: row.color, createdAt: row.created_at };
    list.push(tag);
    tagsByNote.set(row.note_id, list);
  }

  return {
    notes: noteRows.map((r) => mapNote(r, tagsByNote.get(r.id) || [])),
    notebooks: notebookRows.map(mapNotebook),
    tags,
  };
}

export async function seedIfEmpty(): Promise<void> {
  const db = await getDb();
  const rows = await db.select<{ count: number }[]>('SELECT COUNT(*) as count FROM notes');
  const count = rows[0]?.count ?? 0;
  if (count > 0) return;

  // Seed notebooks first (parents before children), then tags, then notes + relations
  for (const nb of seedNotebooks) {
    await db.execute(
      'INSERT OR IGNORE INTO notebooks (id, name, parent_id, icon, sort_order, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [nb.id, nb.name, nb.parentId, nb.icon, nb.sortOrder, nb.createdAt, nb.updatedAt],
    );
  }
  for (const tag of seedTags) {
    await db.execute(
      'INSERT OR IGNORE INTO tags (id, name, color, created_at) VALUES ($1,$2,$3,$4)',
      [tag.id, tag.name, tag.color, tag.createdAt],
    );
  }
  for (const note of seedNotes) {
    await db.execute(
      `INSERT OR IGNORE INTO notes (id, title, content, notebook_id, status, pinned, trashed, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [note.id, note.title, note.content, note.notebookId, note.status, note.pinned ? 1 : 0, note.trashed ? 1 : 0, note.createdAt, note.updatedAt],
    );
    for (const tag of note.tags) {
      await db.execute('INSERT OR IGNORE INTO note_tags (note_id, tag_id) VALUES ($1,$2)', [note.id, tag.id]);
    }
  }
}

export async function dbCreateNote(note: Note): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT INTO notes (id, title, content, notebook_id, status, pinned, trashed, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [note.id, note.title, note.content, note.notebookId, note.status, note.pinned ? 1 : 0, note.trashed ? 1 : 0, note.createdAt, note.updatedAt],
  );
  for (const tag of note.tags) {
    await db.execute('INSERT OR IGNORE INTO note_tags (note_id, tag_id) VALUES ($1,$2)', [note.id, tag.id]);
  }
}

export async function dbUpdateNote(id: string, patch: Partial<Pick<Note, 'title' | 'content' | 'status' | 'pinned' | 'trashed' | 'notebookId'>> & { updatedAt: string }): Promise<void> {
  const db = await getDb();
  const fields: string[] = [];
  const values: unknown[] = [];
  let i = 1;
  const push = (col: string, val: unknown) => { fields.push(`${col} = $${i++}`); values.push(val); };
  if (patch.title !== undefined) push('title', patch.title);
  if (patch.content !== undefined) push('content', patch.content);
  if (patch.notebookId !== undefined) push('notebook_id', patch.notebookId);
  if (patch.status !== undefined) push('status', patch.status);
  if (patch.pinned !== undefined) push('pinned', patch.pinned ? 1 : 0);
  if (patch.trashed !== undefined) push('trashed', patch.trashed ? 1 : 0);
  push('updated_at', patch.updatedAt);
  values.push(id);
  await db.execute(`UPDATE notes SET ${fields.join(', ')} WHERE id = $${i}`, values);
}

export async function dbDeleteNotePermanent(id: string): Promise<void> {
  const db = await getDb();
  await db.execute('DELETE FROM notes WHERE id = $1', [id]);
}

export async function dbCreateNotebook(nb: Notebook): Promise<void> {
  const db = await getDb();
  await db.execute(
    'INSERT INTO notebooks (id, name, parent_id, icon, sort_order, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7)',
    [nb.id, nb.name, nb.parentId, nb.icon, nb.sortOrder, nb.createdAt, nb.updatedAt],
  );
}

export async function dbRenameNotebook(id: string, name: string, updatedAt: string): Promise<void> {
  const db = await getDb();
  await db.execute('UPDATE notebooks SET name = $1, updated_at = $2 WHERE id = $3', [name, updatedAt, id]);
}

export async function dbDeleteNotebook(id: string): Promise<void> {
  const db = await getDb();
  // Gather descendants
  const all = await db.select<DbNotebookRow[]>('SELECT id, parent_id FROM notebooks');
  const toDelete = new Set<string>();
  const collect = (target: string) => {
    toDelete.add(target);
    for (const n of all) if (n.parent_id === target) collect(n.id);
  };
  collect(id);
  const ids = Array.from(toDelete);
  const placeholders = ids.map((_, idx) => `$${idx + 1}`).join(',');
  // Move notes to inbox
  await db.execute(`UPDATE notes SET notebook_id = 'nb_inbox', updated_at = $${ids.length + 1} WHERE notebook_id IN (${placeholders})`, [...ids, new Date().toISOString()]);
  await db.execute(`DELETE FROM notebooks WHERE id IN (${placeholders})`, ids);
}

export async function dbCreateTag(tag: Tag): Promise<void> {
  const db = await getDb();
  await db.execute('INSERT OR IGNORE INTO tags (id, name, color, created_at) VALUES ($1,$2,$3,$4)', [tag.id, tag.name, tag.color, tag.createdAt]);
}

export async function dbDeleteTag(id: string): Promise<void> {
  const db = await getDb();
  await db.execute('DELETE FROM tags WHERE id = $1', [id]);
}

export async function dbAttachTag(noteId: string, tagId: string): Promise<void> {
  const db = await getDb();
  await db.execute('INSERT OR IGNORE INTO note_tags (note_id, tag_id) VALUES ($1,$2)', [noteId, tagId]);
}

export async function dbDetachTag(noteId: string, tagId: string): Promise<void> {
  const db = await getDb();
  await db.execute('DELETE FROM note_tags WHERE note_id = $1 AND tag_id = $2', [noteId, tagId]);
}

export interface WorkspaceExport {
  version: 1;
  exportedAt: string;
  app: 'slate';
  notebooks: Notebook[];
  tags: Tag[];
  notes: Note[];
}

export async function exportWorkspace(): Promise<WorkspaceExport> {
  const data = await fetchAllData();
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    app: 'slate',
    notebooks: data.notebooks,
    tags: data.tags,
    notes: data.notes,
  };
}

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}
function asBool(v: unknown, fallback = false): boolean {
  return typeof v === 'boolean' ? v : fallback;
}
function asStatus(v: unknown): NoteStatus {
  return v === 'active' || v === 'on_hold' || v === 'completed' || v === 'dropped' ? v : 'active';
}

export async function importWorkspace(payload: unknown): Promise<{ notes: number; notebooks: number; tags: number }> {
  if (!payload || typeof payload !== 'object') throw new Error('Invalid file format.');
  const p = payload as Record<string, unknown>;
  const notebooksRaw = Array.isArray(p.notebooks) ? p.notebooks : [];
  const tagsRaw = Array.isArray(p.tags) ? p.tags : [];
  const notesRaw = Array.isArray(p.notes) ? p.notes : [];
  if (!Array.isArray(p.notes) && !Array.isArray(p.notebooks) && !Array.isArray(p.tags)) {
    throw new Error('No notes/notebooks/tags found in file.');
  }

  const db = await getDb();

  const notebooks: Notebook[] = notebooksRaw
    .filter((n): n is Record<string, unknown> => !!n && typeof n === 'object')
    .map((n) => ({
      id: asString(n.id) || uid('nb'),
      name: asString(n.name, 'Untitled notebook'),
      parentId: typeof n.parentId === 'string' ? n.parentId : null,
      icon: asString(n.icon, 'book'),
      sortOrder: typeof n.sortOrder === 'number' ? n.sortOrder : 0,
      createdAt: asString(n.createdAt, nowIso()),
      updatedAt: asString(n.updatedAt, nowIso()),
    }));

  const tags: Tag[] = tagsRaw
    .filter((t): t is Record<string, unknown> => !!t && typeof t === 'object')
    .map((t) => ({
      id: asString(t.id) || uid('tag'),
      name: asString(t.name, 'tag').trim().toLowerCase() || 'tag',
      color: asString(t.color, '#7fb59a'),
      createdAt: asString(t.createdAt, nowIso()),
    }));

  const notes: Note[] = notesRaw
    .filter((n): n is Record<string, unknown> => !!n && typeof n === 'object')
    .map((n) => {
      const rawTags = Array.isArray(n.tags) ? n.tags : [];
      const noteTags: Tag[] = rawTags
        .filter((t): t is Record<string, unknown> => !!t && typeof t === 'object')
        .map((t) => ({
          id: asString(t.id) || uid('tag'),
          name: asString(t.name, 'tag').trim().toLowerCase() || 'tag',
          color: asString(t.color, '#7fb59a'),
          createdAt: asString(t.createdAt, nowIso()),
        }));
      return {
        id: asString(n.id) || uid('note'),
        title: asString(n.title, 'Untitled'),
        content: asString(n.content, ''),
        notebookId: typeof n.notebookId === 'string' ? n.notebookId : null,
        status: asStatus(n.status),
        pinned: asBool(n.pinned, false),
        trashed: asBool(n.trashed, false),
        createdAt: asString(n.createdAt, nowIso()),
        updatedAt: asString(n.updatedAt, nowIso()),
        tags: noteTags,
      };
    });

  // Upsert in safe order: notebooks, tags, notes, note_tags
  for (const nb of notebooks) {
    await db.execute(
      `INSERT INTO notebooks (id, name, parent_id, icon, sort_order, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT(id) DO UPDATE SET name=excluded.name, parent_id=excluded.parent_id, icon=excluded.icon, sort_order=excluded.sort_order, updated_at=excluded.updated_at`,
      [nb.id, nb.name, nb.parentId, nb.icon, nb.sortOrder, nb.createdAt, nb.updatedAt],
    );
  }
  for (const tag of tags) {
    await db.execute(
      `INSERT INTO tags (id, name, color, created_at) VALUES ($1,$2,$3,$4)
       ON CONFLICT(id) DO UPDATE SET name=excluded.name, color=excluded.color`,
      [tag.id, tag.name, tag.color, tag.createdAt],
    );
  }
  // also ensure tags referenced only inside notes exist
  for (const note of notes) {
    for (const tag of note.tags) {
      await db.execute(
        `INSERT INTO tags (id, name, color, created_at) VALUES ($1,$2,$3,$4)
         ON CONFLICT(id) DO UPDATE SET name=excluded.name, color=excluded.color`,
        [tag.id, tag.name, tag.color, tag.createdAt],
      );
    }
  }
  for (const note of notes) {
    await db.execute(
      `INSERT INTO notes (id, title, content, notebook_id, status, pinned, trashed, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT(id) DO UPDATE SET title=excluded.title, content=excluded.content, notebook_id=excluded.notebook_id, status=excluded.status, pinned=excluded.pinned, trashed=excluded.trashed, updated_at=excluded.updated_at`,
      [note.id, note.title, note.content, note.notebookId, note.status, note.pinned ? 1 : 0, note.trashed ? 1 : 0, note.createdAt, note.updatedAt],
    );
    await db.execute('DELETE FROM note_tags WHERE note_id = $1', [note.id]);
    for (const tag of note.tags) {
      await db.execute('INSERT OR IGNORE INTO note_tags (note_id, tag_id) VALUES ($1,$2)', [note.id, tag.id]);
    }
  }

  return { notes: notes.length, notebooks: notebooks.length, tags: tags.length };
}
