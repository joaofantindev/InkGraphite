# Slate

Slate is a local-first, offline desktop Markdown notes app built with **Tauri 2 + React + TypeScript**.

The goal of this first iteration is to deliver an Inkdrop-inspired writing workflow (three-pane layout, notebooks/tags/statuses, Markdown editor with preview) while keeping a distinct dark visual identity and a simple, modular codebase.

## Current status

Implemented:

- Desktop 3-pane layout: **Sidebar / Note List / Editor** (resizable panes)
- Dark/light theme toggle + optional **glass mode** (aggressive transparency, GlassIt-style)
- Sidebar navigation: All Notes, Inbox, Pinned, Trash
- Notebooks with nesting (create/rename/delete/sub-notebook)
- Tags (create/delete/assign to notes) and status filters (Active / On Hold / Completed / Dropped)
- Note list with search, metadata, pin indicator, and empty states
- Note management: create, edit, duplicate, pin/unpin, move to notebook, change status, move to trash, restore, delete permanently
- Markdown editor using **CodeMirror 6** (GFM-friendly editing baseline)
- Preview mode + split mode (editor/preview) with a lightweight Markdown renderer
- Auto-save with debounce
- **SQLite persistence** via `@tauri-apps/plugin-sql` (local `slate.db`, migrations on startup, seed on first run)

## Tech stack

- **Desktop:** Tauri 2
- **Frontend:** React + TypeScript + Vite
- **Editor:** CodeMirror 6
- **Icons:** Lucide
- **Styling:** Plain CSS (modular files)
- **Planned persistence:** SQLite (local, offline)

## Project structure

```text
src/
  components/
    editor/    # CodeMirror editor, preview, editor pane
    layout/    # App shell + resizable panes
    notes/     # Notes list
    sidebar/   # Navigation, notebooks, tags, statuses
  lib/         # Store, utilities, seed data
  styles/      # Global theme/styles
  types/       # Shared TypeScript types
src-tauri/     # Tauri (Rust) app shell/config
```

## Run locally

### Prerequisites

- Node.js + npm
- Rust toolchain (stable)
- Tauri prerequisites for Windows (WebView2 / build tools)

### Development

```bat
cd tauri-note-app
npm install
npm run tauri dev
```

If PowerShell blocks `npm.ps1` (Execution Policy), run via `cmd`:

```bat
cmd /c npm install
cmd /c npm run tauri dev
```

### Frontend build only

```bat
npm run build
```

## Decisions taken (so far)

- **Name:** "Slate" (working product name) to keep a distinct identity while targeting an Inkdrop-like workflow.
- **Started from a clean Tauri 2 + React TS scaffold** because the workspace only contained the spec (`project.md`).
- **Modular UI split** (`layout/sidebar/notes/editor/lib/types/styles`) to avoid a monolithic frontend.
- **SQLite for persistence:** uses Tauri SQL plugin (`sqlite:slate.db`) with migration-based schema and first-run seed; store actions persist to DB.
- **Theme + glass mode:** theme/glass are stored in `localStorage` (UI preference) and applied via `data-theme`/`data-glass` attributes; glass mode uses transparent window + translucent surfaces (GlassIt-like aggressive transparency).
- **CodeMirror 6 for editing:** chosen for extensibility and Markdown-focused editing; theme reconfigured at runtime for light/dark/glass.
- **Windows GNU toolchain fix:** removed `cdylib` from `src-tauri/Cargo.toml` crate types (`staticlib`, `rlib` only) to avoid the MinGW linker error (`export ordinal too large`) when building the desktop app on `x86_64-pc-windows-gnu`.

## Next steps (planned)

1. Add real SQLite persistence in `src-tauri` (schema + migrations for notes/notebooks/tags/note_tags)
2. Expose Tauri commands for CRUD and replace the localStorage store with backend calls
3. Complete editor features (Mermaid/KaTeX rendering, command palette, richer shortcuts)
4. Polish, tests, and desktop build validation
