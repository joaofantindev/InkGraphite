# 00-found — requisitos, mapa, gaps e riscos (português)

## Fonte da verdade
- `..\new-feature.md` (requisitos imediatos): tema, wallpaper, fechar/abrir sidebar, ícone, wallpaper da sidebar, tema nature (verde), auto-update.
- `..\project.md` (contexto): especificação Inkdrop-inspirada; diz "tema exclusivamente dark", código atual tem light/dark + 7 acentos. Seguir `new-feature.md`/código atual; não refatorar por causa desse conflito.

## Requisitos de new-feature.md e onde estão implementados
| Requisito | Arquivo / implementação |
|---|---|
| novo tema system | `src/lib/theme.tsx` (ACCENTS com 7: green, moss, sage, ocean, amber, rose, slate; CSS vars + data attrs + localStorage) |
| novo wallpaper system | `layout.css` (`.app-wallpaper`), `sidebar.css` (`::before`), `theme.tsx` (opts, glass esconde wallpaper) |
| fechar/abrir sidebar | `AppLayout.tsx` (reopen button, resizer usa `sidebarOpen`), `theme.tsx` (`sidebarOpen`), `Sidebar.tsx` (botão hide) |
| ícone | `public/icon.png`, `src-tauri/icons/*` (modificados; validar dimensões/regenerar se inconsistente) |
| wallpaper da sidebar | `public/side-bar-wallpaper-fixed.png` (untracked, obrigatório) + `sidebar.css` `::before` |
| tema nature | default accent `green` em `theme.tsx`; footer `Nature ? Local` (placeholder/typo) |
| auto-update | `src-tauri/src/lib.rs` (`check_for_update`, `install_update`, reqwest, msiexec), `src/lib/updater.ts` (useUpdater, hardcoded `0.1.0`), UI dentro do popover de aparência |

## Hipótese de parada
O opencode anterior parou depois de escrever os arquivos, antes de build/commit/docs. Nada foi commitado; `npm run build`, `cargo check` e `tauri build` ainda não rodaram.

## Gaps e riscos identificados

1. **Wallpaper duplicado (alto risco visual)** — `layout.css` `.app-wallpaper` (atrás dos panes) e `sidebar.css` `.sidebar::before` usam o mesmo `/side-bar-wallpaper-fixed.png`. O `::before` tem `z-index: -1` e pode ficar escondido atrás do fundo de `.pane-sidebar`, ou duplicar o wallpaper app-level. Verificar visualmente; considerar uma única fonte de wallpaper.

2. **plugin-http não configurado em `tauri.conf.json` / `capabilities/default.json`** — `@tauri-apps/plugin-http` está em `package.json` e `reqwest` em `Cargo.toml`, mas nem `tauri.conf.json` nem `default.json` foram modificados. O `updater.ts` usa `invoke` + Rust `reqwest` (não o plugin-http JS), então o check via comando deve funcionar em rede direta do Rust; o plugin-http JS está ocioso. Se alguém migrar para o plugin-http JS, faltará permissão/scope para `api.github.com`.

3. **`available` true sem `.msi`** — Rust define `available = true` quando a tag é nova, mesmo se nenhum asset `.msi` casar (`download_url = null`). O TS `install` guarda `if (!info.downloadUrl) return;`, mas o botão "Update now" aparece quando `available` é true e clicar em instalar sem URL não faz nada (silent fail). Considerar `available && downloadUrl` ou desabilitar o botão.

4. **`CURRENT_VERSION = '0.1.0'` hardcoded** — sempre reportará atualização se o GitHub tiver tag mais nova. Não lido com versão do `tauri.conf.json` dinamicamente.

5. **Seleção de MSI** — `.msi` contendo `x64`/`en-us`, fallback qualquer MSI (pode pegar arquitetura errada). Sem assinatura/checksum/rollback.

6. **`msiexec /i` sem esperar, app em execução** — instalação sobre app rodando pode falhar (arquivos em uso); pode exigir admin.

7. **Parsing de versão simplista** — `version_tuple` ignora sufixos não numéricos.

8. **Ícones** — `public/icon.png` encolheu ~2.37MB → ~623KB; `src-tauri/icons/*` modificados. Validar dimensões/formato; regenerar com Tauri icon CLI se inconsistente. `Sidebar` brand-mark usa `/icon.png`.

9. **Sem notificação visível de atualização** — status só aparece dentro do popover de aparência (ícone da paleta); não há toast/badge quando existe atualização.

10. **Footer texto `Nature ? Local`** — placeholder/typo provável.

## Como reproduzir
- `git switch feat/inkslategraph-pending` (a partir de `main`, HEAD `d7d2fc4`, árvore suja preservada)
- `npm run build` (= `tsc && vite build`)
- `cargo check --manifest-path src-tauri/Cargo.toml` ou `npm run tauri build`
- Rodar app: trocar acento, wallpaper/intensidade/contraste, glass, fechar/abrir sidebar, checar atualização (sem instalar), verificar ícone.

## Dependências novas (não adicionar mais)
- `@tauri-apps/plugin-http` (TS), `reqwest` (Rust); lockfiles já modificados.
