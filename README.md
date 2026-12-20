<p align="center">
  <img src="public/icon.png" alt="Slate icon" width="140" />
</p>

<h1 align="center">Slate</h1>

<p align="center">
  A local-first, offline Markdown notes app for desktop.<br/>
  Built with <b>Tauri 2 + React + TypeScript</b>.
</p>

<p align="center">
  <img alt="Tauri 2" src="https://img.shields.io/badge/Tauri-2-24C8DB?style=flat-square&logo=tauri&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-local-003B57?style=flat-square&logo=sqlite&logoColor=white" />
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20desktop-5b7c6b?style=flat-square" />
</p>

<p align="center">
  Inkdrop-inspired workflow, with a distinct dark identity, theme switching, and an aggressive glass mode.
</p>

---

## ? Features

- **3-pane workspace** ? Sidebar / Note list / Editor (resizable)
- **Markdown editing** with **CodeMirror 6** (GFM-friendly baseline)
- **Edit / Split / Preview** modes with lightweight Markdown rendering
- **Local-first SQLite** persistence (`slate.db`) via Tauri SQL plugin + migrations
- **Notebooks** with nesting (create / rename / delete / sub-notebook)
- **Tags & statuses** (Active, On Hold, Completed, Dropped)
- **Note actions** ? create, edit, duplicate, pin, move, trash, restore, delete
- **Search & filters** across notes
- **Light / Dark theme** toggle
- **Glass mode** (aggressive transparency, GlassIt-style) for a translucent editor/window look
- **Auto-save** with debounce

## ?? Tech stack

| Layer | Tech |
|---|---|
| Desktop shell | Tauri 2 |
| Frontend | React + TypeScript + Vite |
| Editor | CodeMirror 6 |
| Database | SQLite (`@tauri-apps/plugin-sql`) |
| Icons | Lucide |
| Styling | Modular plain CSS (theme tokens) |

## ?? Project structure

```text
src/
  components/
    editor/    # CodeMirror editor, preview, editor pane
    layout/    # App shell + resizable panes
    notes/     # Notes list
    sidebar/   # Navigation, notebooks, tags, statuses
  lib/         # Store, db access, theme, utilities, seed data
  styles/      # Global theme/styles
  types/       # Shared TypeScript types
src-tauri/     # Tauri (Rust) app shell/config + SQL migrations
public/        # Static assets (app icon source)
```

## ?? Run locally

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

> On PowerShell, if `npm.ps1` is blocked by Execution Policy, run via `cmd`:

```bat
cmd /c npm install
cmd /c npm run tauri dev
```

### Frontend build only

```bat
npm run build
```

### Desktop build (installer + executable)

```bat
cmd /c npm run tauri build
```

Build outputs (Windows):
- `src-tauri/target/release/tauri-note-app.exe`
- `src-tauri/target/release/bundle/msi/Slate_0.1.0_x64_en-US.msi`
- `src-tauri/target/release/bundle/nsis/Slate_0.1.0_x64-setup.exe`

## ?? Notes & decisions

- **Local-first:** notes are stored locally in SQLite (no cloud dependency).
- **Theme & glass preferences** are saved in `localStorage` (`slate-theme`, `slate-glass`).
- **Glass mode** uses a transparent Tauri window + translucent surfaces to achieve an aggressive "GlassIt-like" look.
- **Name:** *Slate* ? a working product name with a distinct identity.

## ??? Next steps

- Richer Markdown (Mermaid / KaTeX) and command palette
- More editor shortcuts and polishing
- Packaging/versioning polish (bundle identifier, app metadata)
- Tests and further UX refinements

---

<p align="center">
  <sub>Built as an Inkdrop-inspired personal notes app prototype.</sub>
</p>
