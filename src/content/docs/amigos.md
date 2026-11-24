---
title: "Compartilhamento Seguro com Amigos e Família"
description: "Compartilhe álbuns da Fototeca, sessões de Watch Party na Cinemateca, músicas na Discoteca, notas no Caderno e calendários na Agenda sem abrir portas na internet pública."
section: "Compartilhamento"
order: 6
readingTime: "6 min"
updatedAt: "2026-11-24"
keywords:
  - compartilhar homelab amigos
  - tailscale sharing grants
  - headscale acl amigos
  - watch party privado
---

## Defesa em duas camadas (sem portas públicas)

Compartilhar um serviço caseiro na internet aberta costuma expor seu servidor a varreduras constantes, bots e riscos de configuração. Na Barreto Personal Suite, o acesso de amigos e família usa **duas camadas independentes de segurança**:

1. **Camada de rede (Tailscale Sharing + Grants ou Headscale ACLs):** o amigo só consegue abrir conexões TCP nas portas explicitamente liberadas de cliente (por exemplo, `8480` da Fototeca ou `8490` da Cinemateca). Portas administrativas (`8471` Lidarr, `8472` Beets, `8473` FileBrowser, `8481–8482`, `8492`, SSH) ficam bloqueadas na camada de rede.
2. **Camada de aplicação (Convites escopados + Pareamento v2):** dentro do app, o amigo recebe uma conta/token individual com papel `friend`, limitado apenas aos álbuns, salas de Watch Party, pastas, notas ou calendários compartilhados.

## Passo a passo no Modo Easy (Tailscale)

1. No console do Tailscale, abra o nó `homelab` e clique em **Share** para enviar um link de convite à conta Tailscale gratuita do amigo.
2. Garanta que seus **Grants** em HuJSON limitem `autogroup:shared` apenas às portas de cliente desejadas (veja o modelo em [Modo Easy com Tailscale](/docs/tailscale-easy)).
3. No aplicativo (ou no [Núcleo](/apps/nucleo)), gere um **QR/link de convite de amigo** escolhendo o escopo (ex.: *Álbum Viagem 2026* ou *Sala Watch Party*).
4. Quando o amigo escanear o QR, aprove a conexão conferindo o código de 6 dígitos com o papel **`friend`**.

## Passo a passo no Modo Full Self-Hosted (Headscale)

1. Crie um usuário dedicado para amigos/família no seu servidor Headscale:

```bash
docker exec headscale headscale users create amigos
```

2. Gere uma chave pré-autenticada (`preauthkey`) de uso único com validade curta ou registre o aparelho do amigo no usuário `amigos`.
3. Aplique a política `policy.hujson` que restringe `group:amigos` exclusivamente às portas de cliente (veja o exemplo completo em [Modo Full Self-Hosted com Headscale](/docs/headscale-self-hosted)).
4. Conclua o Pareamento v2 no app com papel `friend`.

## Matriz de portas liberáveis vs. restritas

| Aplicativo | Porta para Amigos | O que o amigo pode ver | Portas que NUNCA devem ser abertas |
|---|---:|---|---|
| [Fototeca](/apps/fototeca) | `8480` | Álbuns compartilhados ou conta isolada | `8481` (Media Worker), `8482` (Redundância) |
| [Cinemateca](/apps/cinemateca) | `8490` | Catálogo liberado e Watch Party | `8491` (Streamer interno), `8492` (Cataloger) |
| [Discoteca](/apps/discoteca) | `8470` | Conta própria no Navidrome | `8471` (Lidarr), `8472` (Beets), `8473` (FileBrowser), `8474` (Importer) |
| [Biblioteca](/apps/biblioteca) | `8500` | Catálogo e leitura compartilhada | `8501–8502` (Workers internos) |
| [Arquivoteca](/apps/arquivoteca) | `8520` | Pastas compartilhadas / links com senha | `8521` (OCR), `8522` (rclone) |
| [Caderno](/apps/caderno) | `8530` | Notas/cadernos com permissão `read`/`write` | Rotas `/v1/admin/*` (bloqueadas no app) |
| [Hemeroteca](/apps/hemeroteca) | `8540` | Coleções temáticas compartilhadas | `8541–8542` (yt-dlp / exportador) |
| [Agenda](/apps/agenda) | `8550` | Calendários familiares CalDAV | `8551–8552` (Workers internos) |

## Self-host também para seus amigos

Como todos os builds públicos das lojas (App Store, Google Play, F-Droid e Homebrew) não contêm nenhum endereço pessoal hardcoded, qualquer amigo pode baixar o mesmo app oficial e apontá-lo para o **próprio computador ou homelab** usando o Pareamento v2.
