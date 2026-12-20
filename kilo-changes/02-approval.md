# 02-approval — checklist para aprovação do opencode (português)

## Branch (repetida em todos os docs)
`feat/inkslategraph-pending` (base `d7d2fc4`, main)

## Checklist requisito → implementação → evidência → pendências

| Requisito (new-feature.md) | Implementação | Evidência | Pendências |
|---|---|---|---|
| novo tema system (7 acentos, verde default) | `src/lib/theme.tsx` (ACCENTS: green, moss, sage, ocean, amber, rose, slate; CSS vars + localStorage) | build passou; `theme.tsx` inalterado na sessão | nenhuma |
| novo wallpaper (opacidade/contraste, glass esconde) | `layout.css` (`.app-wallpaper`), `theme.tsx` (opts) | build passou | renderização visual não verificada (não rodei o app) |
| fechar/abrir sidebar | `AppLayout.tsx` (reopen), `theme.tsx` (`sidebarOpen`), `Sidebar.tsx` (botão hide) | build passou | nenhuma |
| ícone melhorado | `public/icon.png`, `src-tauri/icons/*` modificados na árvore suja | arquivos presentes; build passou | validar dimensões/formatos com Tauri icon CLI |
| wallpaper da sidebar | `public/side-bar-wallpaper-fixed.png` (untracked obrigatório) + app-wallpaper | arquivo presente | renderização visual não verificada |
| tema nature | default accent `green`; footer `Nature` | `Sidebar.tsx` footer editado | nenhuma |
| auto-update (check no boot, instalar .msi) | `src-tauri/src/lib.rs` (check_for_update/install_update), `src/lib/updater.ts` (useUpdater), UI no popover | `cargo check` passou; `npm run build` passou | `available && downloadUrl` agora gateia o botão; `CURRENT_VERSION` hardcoded; sem assinatura/rollback |

## Gaps corrigidos nesta sessão
1. `useUpdater` expõe `version` e `downloadUrl` (`src/lib/updater.ts`).
2. Botão "Update now" só renderiza quando `available && downloadUrl` (`Sidebar.tsx`).
3. Indicador visível de atualização (`.footer-update-dot`) no rodapé da sidebar (`Sidebar.tsx` + `sidebar.css`).
4. Footer texto `Nature ? Local` → `Nature` (`Sidebar.tsx`).
5. Wallpaper de fonte única: removido `url(...)` do `.sidebar::before` (duplicação com app-wallpaper) (`sidebar.css`).

## Builds
- `npm run build` (tsc && vite build): **passou** (apenas aviso de chunk > 500 kB).
- `cargo check`: **passou**.
- `npm run tauri build`: não executado (opcional).

## Aprovação
O opencode deve ler `kilo-changes/` (00-branch, 00-found, 01-actions, 02-approval) e `git diff main..HEAD` na branch `feat/inkslategraph-pending`, então aprovar ou pedir correções. Sem push sem autorização.
