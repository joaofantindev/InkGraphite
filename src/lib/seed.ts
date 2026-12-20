import type { Note, Notebook, Tag } from '../types';
import { nowIso } from './utils';

const t = nowIso();
const earlier = new Date(Date.now() - 1000 * 60 * 45).toISOString();
const yesterday = new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString();

export const seedNotebooks: Notebook[] = [
  { id: 'nb_inbox', name: 'Inbox', parentId: null, icon: 'inbox', sortOrder: 0, createdAt: t, updatedAt: t },
  { id: 'nb_work', name: 'Work', parentId: null, icon: 'briefcase', sortOrder: 1, createdAt: t, updatedAt: t },
  { id: 'nb_projects', name: 'Projects', parentId: 'nb_work', icon: 'folder', sortOrder: 2, createdAt: t, updatedAt: t },
  { id: 'nb_personal', name: 'Personal', parentId: null, icon: 'user', sortOrder: 3, createdAt: t, updatedAt: t },
  { id: 'nb_ideas', name: 'Ideas', parentId: 'nb_personal', icon: 'lightbulb', sortOrder: 4, createdAt: t, updatedAt: t },
];

export const seedTags: Tag[] = [
  { id: 'tag_rust', name: 'rust', color: '#6bbf7a', createdAt: t },
  { id: 'tag_tauri', name: 'tauri', color: '#5fb3a2', createdAt: t },
  { id: 'tag_todo', name: 'todo', color: '#8aa3a1', createdAt: t },
  { id: 'tag_reading', name: 'reading', color: '#9aa5b1', createdAt: t },
];

export const seedNotes: Note[] = [
  {
    id: 'note_welcome',
    title: 'Welcome to Notes',
    content: `# Welcome to Notes

This is your local-first Markdown notes workspace.

## What works now

- **Three-pane layout** with resizable panels
- **Notebooks** with nesting
- **Tags** and quick filters
- **Markdown editor** with live preview
- **Auto-save** as you type

## Try this

1. Create a new note from the top bar.
2. Pick a notebook in the sidebar.
3. Write Markdown on the left and preview it on the right.

> Tip: Use the preview toggle in the editor toolbar.

### Code

\`\`\`ts
function hello(name: string) {
  return \`Hello, \${name}\`;
}
\`\`\`

### Checklist

- [x] Build the shell
- [ ] Wire up the database
- [ ] Add command palette
`,
    notebookId: 'nb_inbox',
    status: 'active',
    pinned: true,
    trashed: false,
    createdAt: yesterday,
    updatedAt: t,
    tags: [seedTags[1], seedTags[2]],
  },
  {
    id: 'note_tauri',
    title: 'Tauri 2 architecture notes',
    content: `# Tauri 2 architecture notes

Tauri keeps the UI in a webview and exposes native capabilities through commands.

## Commands

- Define commands in Rust with \`#[tauri::command]\`
- Register them in the invoke handler
- Call from React with \`invoke()\`

## Why it fits

- Small binaries
- Native OS integration
- Offline by default

\`\`\`rust
#[tauri::command]
fn save_note(id: String, content: String) -> Result<(), String> {
    Ok(())
}
\`\`\`
`,
    notebookId: 'nb_projects',
    status: 'active',
    pinned: false,
    trashed: false,
    createdAt: earlier,
    updatedAt: earlier,
    tags: [seedTags[0], seedTags[1]],
  },
  {
    id: 'note_reading',
    title: 'Reading list',
    content: `# Reading list

- [ ] The Rust Book
- [ ] Tauri v2 guides
- [x] CodeMirror 6 system guide

## Notes

Keep references close to the projects that need them.
`,
    notebookId: 'nb_personal',
    status: 'on_hold',
    pinned: false,
    trashed: false,
    createdAt: yesterday,
    updatedAt: yesterday,
    tags: [seedTags[3]],
  },
  {
    id: 'note_ideas',
    title: 'Product ideas',
    content: `# Product ideas

A calm writing app should feel invisible.

- Fast search
- Reliable local storage
- Keyboard-first navigation
- No clutter
`,
    notebookId: 'nb_ideas',
    status: 'active',
    pinned: false,
    trashed: false,
    createdAt: yesterday,
    updatedAt: yesterday,
    tags: [],
  },
];
