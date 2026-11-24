# Portal da Suite — Site Oficial, Catálogo SEO e Documentação

Site institucional, catálogo otimizado para SEO e central de documentação da **Barreto Personal Suite** (GNU AGPL-3.0-or-later).

- Apresenta todos os 12 aplicativos da suite e seus papéis no ecossistema privado.
- Lista todas as dependências open source essenciais (Tailscale, Headscale, Caddy, Navidrome, FFmpeg, Ollama, Expo, Tauri, rclone, DAVx⁵, etc.) com créditos e links oficiais.
- Documentação clara cobrindo **Modo Easy (Tailscale)** e **Modo Full Self-Hosted (Headscale + Caddy)**, Pareamento v2, compartilhamento com amigos e deploy no homelab.

> Regras compartilhadas da suite: [../../AGENTS.md](../../AGENTS.md).

## Desenvolvimento

Requer Node.js 22 ou superior. Execute `npm ci` e `npm run verify` para checar tipos, gerar `dist/` e testar as páginas renderizadas. Use `npm run dev` para edição local.

## Publicação estática

O workflow manual de Cloudflare Pages valida e publica `dist/`. Crie um projeto Pages com branch de produção `main` e configure `SITE_URL` com a origem pública HTTPS e `CLOUDFLARE_PROJECT_NAME` com o nome do projeto. No ambiente `production` do GitHub, configure os segredos `CLOUDFLARE_ACCOUNT_ID` e `CLOUDFLARE_API_TOKEN` com acesso ao Pages. A URL pública alimenta canonicals, sitemap, robots, RSS e metadados sociais. O valor local padrão é provisório.

## Capturas dos aplicativos

Confira a origem e a versão de cada captura no app vizinho. Inspecione os arquivos e as legendas antes de importar. Use apenas interfaces executadas com dados sintéticos ou autorizados, sem identificadores privados nem credenciais ativas.

O manifesto `../<app>/docs/screenshots/manifest.json` lista `file`, `feature`, `platform`, `alt` e `caption`. Execute `npm run screenshots:import -- <app> <arquivo-revisado> [...]` com a lista completa de capturas aprovadas para esse app. Revise as variantes WebP geradas e versione `src/data/screenshots.json` e `public/screenshots/`. O build usa esses arquivos locais. Os guias selecionam apenas capturas que correspondem ao passo documentado.

A ficha do Núcleo no Portal servido localmente exibe seu catálogo, o pedido de pareamento e o formulário de convites. As três telas do app usam dados de demonstração.

![Galeria com as telas de catálogo, pareamento e convites do Núcleo](docs/portal-galeria.png)

### Origem das capturas importadas

| App | Origem | Capturas |
| --- | --- | ---: |
| Agenda | `2a04070` | 7 |
| Arquivoteca | `2c8e1b9` | 7 |
| Biblioteca | `11e2a54` | 2 |
| Caderno | `a77348b` | 4 |
| Cinemateca | `97abc23` | 6 |
| Discoteca | `aa80db6` | 8 |
| Dita | `c09de60` e `2cbcd6c` | 6 |
| Fototeca | `a80f999` | 7 |
| Hemeroteca | `e3a0f6d` | 3 |
| HomeLab | `1afc61e` | 2 |
| Network Console | `5d60046` | 16 |
| Núcleo | `352a05e` | 3 |
