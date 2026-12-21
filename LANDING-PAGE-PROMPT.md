# Prompt para Claude Code — Landing Page do Slate

> **Como usar:** copie este prompt e cole no Claude Code (ou em um chat com contexto de código). Ajuste o que quiser antes de enviar.

---

## Prompt (copiar daqui para baixo)

Crie uma **landing page de alto nível** para o **Slate**, um app desktop de notas em Markdown (local-first, inspirado no Inkdrop, com estética própria “nature/dark”).

Quero algo **bem diferente do comum** (nada de landing genérica de SaaS com hero branco + 3 cards). A página deve parecer um produto real, com personalidade visual forte, motion bem feito e acabamento de produto premium.

### Sobre o produto (use isso no copy/estrutura)
- Nome: **Slate**
- Tagline sugerida (pode refinar): “Notas Markdown. Calmas, locais, suas.”
- Proposta: app de notas **local-first/offline**, rápido, bonito, focado em escrita.
- Stack do app: Tauri 2 + React + TypeScript + SQLite local + editor CodeMirror 6 (Markdown).
- Diferenciais/funcionalidades para destacar:
  - Editor Markdown com modos **Edit / Split / Preview** (CodeMirror 6)
  - Organização por **Notebooks** (com hierarquia), **Tags** e **Status** (Active/On hold/Completed/Dropped)
  - Busca rápida, pin, lixeira, duplicar nota
  - **3 painéis redimensionáveis** (sidebar / lista / editor) — visual de app de verdade
  - Tema **Dark/Light** + modo **Glass** (transparência estilo vidro)
  - Tema **Nature** com cor principal personalizável
  - Wallpaper de fundo (nature) + sidebar com identidade visual
  - **Local-first**: dados no seu dispositivo (SQLite), sem nuvem obrigatória
  - Exportar/Importar notas em **JSON**
  - Leve (desktop nativo via Tauri) — Windows (MSI)
- CTA principal: **Download para Windows (.msi)** (use um link placeholder `#download` que eu troco depois)
- CTA secundário: **Ver no GitHub** (placeholder `https://github.com/joaofantindev/InkGraphite`)
- Ícone do app: existe em `public/icon.png` (use no hero/navbar/favicon quando fizer sentido).

### Direção visual (importante)
- Estética **nature + dark**, calma, “floresta/notas/vidro”. Verde como cor de destaque (mas sofisticado, não neon).
- Tipografia com personalidade (nada de Inter padrão sem intenção). Combine uma sans moderna com uma serif/editorial ou mono técnica em detalhes.
- Layout ousado: composição assimétrica, seções com ritmo, grids interessantes, sobreposição de camadas, textura/grain sutil, gradientes profundos, detalhes em “glass”.
- Motion: animações de entrada (stagger), micro-interações, scroll reveal suave, hover com intenção. Respeitar `prefers-reduced-motion`.
- A página deve ficar linda em mobile e desktop.

### Estrutura sugerida (pode adaptar se ficar melhor)
1. **Nav** minimal (logo Slate + links + Download)
2. **Hero** forte: headline, subcopy, CTAs, e um mock/screenshot estilizado do app (crie um mock em HTML/CSS fiel ao layout de 3 painéis do Slate — não use imagem genérica)
3. **Prova de produto**: strip com highlights (Local-first / Markdown / Rápido / Tauri)
4. **Features** em bento/grid assimétrico (não cards iguais)
5. **Seção “dentro do editor”** mostrando modos Edit/Split/Preview + bloco de markdown
6. **Personalização**: cor principal, dark/light/glass, wallpaper nature (visual interativo pequeno, se der)
7. **Privacidade/local-first** (SQLite, seus dados, export JSON) — seção com personalidade
8. **FAQ** curto
9. **CTA final** + footer

### Requisitos técnicos
- **Stack da landing:** Next.js (App Router) + TypeScript + Tailwind CSS.
- Use **várias libs de UI/componentes famosas** de forma intencional (não só instalar por instalar). Combine, por exemplo:
  - **shadcn/ui** (base)
  - **Origin UI (OriginKit / originui.com)** — use alguns componentes/patterns dele (ex.: inputs/buttons/badges/accordions) e mencione no código/README quais foram usados
  - **Radix UI** (primitivos)
  - **Magic UI** (efeitos/animated components)
  - **Aceternity UI** (um ou dois efeitos de hero/background, com parcimônia)
  - **Framer Motion** (animações)
  - **Lucide React** (ícones)
  - (Opcional, se ajudar) **React Bits** / **Motion Primitives** para um detalhe de motion
- Performance: sem libs pesadas desnecessárias, animações leves, imagens otimizadas.
- Acessibilidade: semântica, foco visível, contraste ok, navegação por teclado.
- Código limpo, componentes organizados (`components/`, `components/sections/`, `lib/`).

### Entregáveis
- Projeto rodando com `npm install` + `npm run dev`.
- Página em `/` completa.
- README rápido explicando as libs usadas e onde.
- Use o ícone `public/icon.png` (vou fornecer) e gere favicon/metadata.

### Restrições
- Não use template pronto de landing “SaaS genérico”.
- Não invente funcionalidades que o app não tem (ex.: sync em nuvem, colaboração, mobile app).
- Pode usar texto em **pt-BR** (ou bilingue pt-BR/en curto), mas mantenha o nome “Slate”.

Comece inicializando o projeto, instalando as dependências necessárias, e depois implemente a landing completa. Me mostre a estrutura e como rodar ao final.