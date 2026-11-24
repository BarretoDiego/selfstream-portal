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
