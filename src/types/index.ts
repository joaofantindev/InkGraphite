export type NoteStatus = 'active' | 'on_hold' | 'completed' | 'dropped';

export interface Notebook {
  id: string;
  name: string;
  parentId: string | null;
  icon: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  notebookId: string | null;
  status: NoteStatus;
  pinned: boolean;
  trashed: boolean;
  createdAt: string;
  updatedAt: string;
  tags: Tag[];
}

export type ViewMode = 'all' | 'inbox' | 'notebook' | 'tag' | 'pinned' | 'trash' | 'status';

export interface ActiveView {
  mode: ViewMode;
  notebookId?: string;
  tagId?: string;
  status?: NoteStatus;
}

export interface EditorMode {
  kind: 'edit' | 'preview' | 'split';
}
