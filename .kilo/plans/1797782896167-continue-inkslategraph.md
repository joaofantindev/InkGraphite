# Plano: continuar `new-feature.md` no Slate/InkSlateGraph

## Objetivo

Continuar a implementação descrita em `../new-feature.md`, a partir do estado atual do trabalho não commitado do opencode, em uma branch nova chamada `feat/inkslategraph-pending`, sem perder alterações. Criar `kilo-changes/` com documentação do que foi encontrado e do que foi feito, incluindo o nome da branch em um `.md` dentro dessa pasta, para o opencode ler, revisar e aprovar.

## Estado atual verificado

- Repo: `C:\Users\joaof\OneDrive\Desktop\coisa\tauri\note\tauri-note-app`
- Branch: `main`; HEAD: `d7d2fc4` (`docs: refresh README with centered app icon`)
- Trabalho em aberto: modificações em README, package.json/lock, Cargo.toml/lock, ícones, `src-tauri/src/lib.rs`, `theme.tsx`, `Sidebar.tsx`, `sidebar.css`, `AppLayout.tsx`, `layout.css`, `editor.css`, `global.css`; untracked: `public/side-bar-wallpaper-fixed.png` e `src/lib/updater.ts`.
- `../new-feature.md` pede: novo tema, novo wallpaper, fechar/abrir sidebar, melhorar ícone, wallpaper da sidebar, tema principal nature e auto-update.
- Mapeamento provado pelo diff:
  - Tema/acentos: `src/lib/theme.tsx` (7 acentos), `Sidebar.tsx` (popover de aparência), `global.css`/`editor.css` (tokens de acento).
  - Wallpaper: `public/side-bar-wallpaper-fixed.png`, `layout.css`, `sidebar.css`, `theme.tsx`; modo glass esconde o wallpaper.
  - Sidebar: `AppLayout.tsx` (reabrir), `theme.tsx` (`sidebarOpen`), `Sidebar.tsx` (botão).
  - Auto-update: `src-tauri/src/lib.rs` (`check_for_update`, `install_update`), `src/lib/updater.ts`, `package.json` (`plugin-http`), `Cargo.toml` (`reqwest`), UI dentro do popover de aparência.
  - Ícone: `public/icon.png` e `src-tauri/icons/*` modificados; ainda precisa validar geração/consistência.
  - README atualizado com as features novas.
- Não validado: `npm run build`, `cargo check`, `tauri build` e teste manual. Nada foi commitado.

## Decisões e recomendações

- Criar branch `feat/inkslategraph-pending` a partir do working tree atual (`git switch -c ...`), preservando todas as alterações. Se existir, usar sufixo `-2`.
- Não executar `reset`, `checkout --`, `clean` ou stash descartável: o trabalho atual é o resultado do opencode anterior.
- Não commitar `node_modules`, `dist`, `target` ou outros artefatos.
- `kilo-changes/` na raiz do repo, com documentos curtos em português: `00-branch.md`, `00-found.md`, `01-actions.md` e `02-approval.md`. O arquivo `00-branch.md` deve deixar explícito o nome da branch ativa (`feat/inkslategraph-pending`, ou `-2` se já existir), o commit base `d7d2fc4` e que todo o trabalho deve ficar nessa branch. Repita o nome da branch em `00-found.md` e `02-approval.md`. Recomendo incluir os docs em commit para o opencode ver o estado exato, marcando-os como handoff.
- Fazer commits locais lógicos; sem push. Sugestão: `feat: theme/wallpaper/sidebar`, `feat: auto update`, `chore: icons/docs`. Se o usuário preferir revisar antes do commit, manter uncommitted e documentar.
- Não adicionar dependências novas; usar a implementação existente (`reqwest` + `@tauri-apps/plugin-http` + `msiexec`). Se faltar algo, propor antes de alterar escopo.
- Auto-update: validar seleção do `.msi` x64/en-US, erro de rede, mensagens e fluxo de instalação. Em teste, não clicar em instalar sem necessidade. Documentar limites: sem verificação de assinatura/rollback, pode exigir administrador e há rate limit do GitHub.
- Ícone: validar dimensões/formato de `public/icon.png` e `src-tauri/icons/*`; se houver ícones stale/inconsistentes, regenerar com o CLI do Tauri a partir do icon oficial e reconstruir. Não substituir por imagem arbitrária.

## Tarefas

1. Criar branch `feat/inkslategraph-pending` a partir do working tree atual e confirmar `git status` sem perda de alterações. Se a branch já existir, usar `feat/inkslategraph-pending-2` e atualizar os docs.
2. Criar `kilo-changes/00-branch.md` imediatamente, com o nome da branch, o commit base `d7d2fc4`, o estado do working tree e a instrução de que todo o trabalho deve ficar nessa branch.
3. Ler `../new-feature.md`, `../project.md`, `kilo-changes/00-branch.md` e `kilo-changes/00-found.md` (se existir), além do diff atual.
4. Criar `kilo-changes/00-found.md`: requisitos, mapa arquivo/implementação, gaps, riscos e como reproduzir. Registrar a hipótese de que o opencode parou depois de escrever os arquivos, antes de build/commit/docs.
5. Rodar `npm run build`; corrigir erros de TypeScript/Vite. Rodar `cargo check --manifest-path src-tauri/Cargo.toml` ou `npm run tauri build` para validar Rust/`reqwest`. Se o build for inviável pelo ambiente, documentar o blocker.
6. Validar funcionalidades: trocar acento, alterar wallpaper/intensidade/contraste, glass esconder wallpaper, fechar/abrir sidebar, checar atualização (sem instalar) e ícone.
7. Corrigir gaps encontrados (ícones, estado inicial, mensagens de erro, acessibilidade), mantendo o escopo de `new-feature.md`.
8. Criar/atualizar `kilo-changes/01-actions.md` com comandos, resultados, arquivos alterados, decisões e riscos residuais. Criar/atualizar `kilo-changes/02-approval.md` com checklist para o opencode: requisito -> implementação -> evidência -> pendências. Repetir o nome da branch em ambos.
9. Fazer commits locais lógicos; deixar `git status` coerente; reportar branch, SHAs, resultado dos builds e riscos remanescentes. Não fazer push.
10. Pedir aprovação ao opencode para ler `kilo-changes/` e `git diff main..HEAD`; ele aprova ou pede correções.

## Validação final

- `npm run build` passa.
- `cargo check` ou `tauri build` passa, ou blocker documentado com motivo.
- `02-approval.md` preenchido com evidências.
- Branch ativa é `feat/inkslategraph-pending` (ou `-2` se já existia), diferente de `main`, e o nome está escrito em `kilo-changes/00-branch.md` e repetido em `00-found.md`/`02-approval.md`.
- Histórico legível e sem push sem autorização.

## Fora de escopo

- Sincronização em nuvem, refatoração arquitetural, novas features além de `new-feature.md` e alterações de identidade/marketing.
