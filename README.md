# Portal do SelfStream Hub — Site Oficial, Catálogo SEO e Documentação

Site institucional, catálogo otimizado para SEO e central de documentação do **SelfStream Hub** (GNU AGPL-3.0-or-later).

- Apresenta todos os 19 aplicativos da suite e seus papéis no ecossistema privado.
- Lista todas as dependências open source essenciais (Tailscale, Headscale, Caddy, Navidrome, FFmpeg, Ollama, Expo, Tauri, rclone, DAVx⁵, etc.) com créditos e links oficiais.
- Documentação clara cobrindo **Modo Easy (Tailscale)** e **Modo Full Self-Hosted (Headscale + Caddy)**, Pareamento, compartilhamento com amigos e deploy no homelab.

> Regras compartilhadas da suite: [../../AGENTS.md](../../AGENTS.md).

## Desenvolvimento

Requer Node.js 22.23.4 ou superior. Execute `npm ci` e `npm run verify` para checar tipos, gerar `dist/` e testar as páginas renderizadas. Use `npm run dev` para edição local.

Para rodar as interações em navegador, instale o Chromium com `npx playwright install chromium` e execute `npm run test:browser` após o build. O Playwright abre um preview local do `dist/` na porta 4391 e o encerra após o teste. O CI usa o mesmo fluxo.

## Marca e identidade visual

O nome da suite fica só em `BRAND`, em `src/data/site.ts` (`name`, `short`, `tagline`, `byline`). Componentes usam `SITE.brand`. Guias em Markdown e frontmatter usam os marcadores `{{marca}}`, `{{marca-curta}}` e `{{marca-minuscula}}`, que o build troca pelo valor de `BRAND`. O teste `tests/brand.test.mjs` falha se o nome aparecer escrito fora de `site.ts`.

Os ícones são SVG próprios em `src/data/icons.ts`, renderizados inline por `Icon.astro` e `AppIcon.astro`. A cor de cada app, as prateleiras dos filtros e a linha curta de cada app ficam em `src/lib/catalog.ts`, assim como o ícone de cada recurso das fichas (`FEATURE_ICONS`). Os tokens de cor dos temas claro e escuro ficam em `src/styles/tokens.css`.

## Publicação estática

O workflow manual de Cloudflare Pages valida e publica `dist/`. Crie um projeto Pages com branch de produção `main` e configure `SITE_URL` com a origem pública HTTPS e `CLOUDFLARE_PROJECT_NAME` com o nome do projeto. No ambiente `production` do GitHub, configure os segredos `CLOUDFLARE_ACCOUNT_ID` e `CLOUDFLARE_API_TOKEN` com acesso ao Pages. A URL pública alimenta canonicals, sitemap, robots, RSS e metadados sociais. O valor local padrão é provisório.

## Capturas dos aplicativos

Confira a origem e a versão de cada captura no app vizinho. Inspecione os arquivos e as legendas antes de importar. Use apenas interfaces executadas com dados sintéticos ou autorizados, sem identificadores privados nem credenciais ativas.

O manifesto `../<pasta>/docs/screenshots/manifest.json` lista `file`, `feature`, `platform`, `alt` e `caption`. Execute `npm run screenshots:import -- <slug> <arquivo-revisado> [...]` com a lista completa de capturas aprovadas para esse app. Revise as variantes WebP geradas e versione `src/data/screenshots.json` e `public/screenshots/`. O build usa esses arquivos locais. Os guias selecionam apenas capturas que correspondem ao passo documentado.

A ficha do Lobby no Portal servido localmente exibe seu catálogo, o pedido de pareamento e o formulário de convites. As três telas do app usam dados de demonstração.

![Galeria com as telas de catálogo, pareamento e convites do Lobby](docs/portal-galeria.png)

### Origem das capturas importadas

| App | Origem | Capturas |
| --- | --- | ---: |
| Almanaque | `2a04070` | 7 |
| Baú Drive | `2c8e1b9` | 7 |
| Lume Books | `11e2a54` | 2 |
| Nota Bene | `a77348b` | 4 |
| Matinê | `97abc23` | 6 |
| Vitrola | `aa80db6` | 8 |
| Dita Keyboard | `c09de60` e `2cbcd6c` | 6 |
| Revela Photos | `a80f999` | 7 |
| Folio | `e3a0f6d` | 3 |
| Engine Room | `1afc61e` | 2 |
| Enxame | sem captura real ainda | 0 |
| Lobby | `352a05e` | 3 |
| Obtura | `4797125` | 6 |
| Cadência | cópia local (sem repositório público) | 5 |
