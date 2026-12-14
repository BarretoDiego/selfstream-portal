---
title: "Início Rápido — Visão Geral e Escolha do Modo de Rede"
description: "Requisitos de hardware, filosofia de segurança sem portas públicas, tabela canônica de portas e como escolher entre Modo Easy (Tailscale) e Modo Full Self-Hosted (Headscale + Caddy)."
section: "Fundamentos"
order: 1
readingTime: "5 min"
updatedAt: "2026-12-13"
keywords:
  - inicio rapido {{marca-minuscula}}
  - homelab linux raspberry pi
  - tailscale vs headscale
  - portas tailscale serve
---

## O que você precisa para começar

O **{{marca}}** foi projetado para rodar em hardware comum que você já possui — sem exigir cluster Kubernetes nem servidores caros na nuvem.

- **Servidor / Homelab:** qualquer PC Linux (`x86_64`), mini-PC, Raspberry Pi 4/5 (`arm64`) ou Mac ligado na sua casa.
- **Armazenamento:** SSD/NVMe para bancos SQLite/FTS5 e previews + HD/NAS para originais de fotos, músicas lossless e filmes.
- **Runtime:** executáveis nativos prontos para **macOS, Windows e Linux** na [Central de Downloads](/downloads), Docker + Docker Compose (recomendado para homelab) ou código-fonte via Git submodules (`git clone --recurse-submodules https://github.com/BarretoDiego/selfstream-hub.git`).
- **Rede privada:** **Tailscale** (Modo Easy) ou **Headscale + Caddy** (Modo Full Self-Hosted).

> **Regra fundamental de segurança:** os servidores da suite fazem bind em `127.0.0.1` e chegam à malha pelo `tailscale serve` ou pelo Caddy. As exceções são declaradas: o agente do Engine Room escuta em `:7420` com o firewall restrito à interface `tailscale0`, e o Dita Keyboard pode abrir HTTPS na rede local (porta `3141`, com fingerprint no QR). Você **nunca** precisa abrir portas no roteador doméstico (port forwarding) nem expor painéis administrativos na internet pública.

## Escolha o seu modo de rede

Os 17 aplicativos da suite operam de forma idêntica nos dois modos. A diferença está apenas em quem coordena a troca de chaves WireGuard e emite os certificados HTTPS:

| Aspecto | Modo Easy (Tailscale) | Modo Full Self-Hosted (Headscale + Caddy) |
|---|---|---|
| **Tempo de setup** | ~5 minutos | ~25–40 minutos |
| **Exige domínio próprio?** | Não (`*.sua-tailnet.ts.net`) | Sim (`*.mesh.seudominio.com`) |
| **Exige VPS ou IP fixo?** | Não | Sim, para hospedar o coordenador Headscale |
| **HTTPS / TLS** | Automático via `tailscale serve` | Automático via **Caddy** + Let’s Encrypt |
| **Dependência de terceiros** | Plano gratuito da Tailscale (controle) | Coordenação própria, com DNS e emissão de certificados conforme sua configuração |
| **Guia completo** | [Modo Easy com Tailscale](/docs/tailscale-easy) | [Modo Full Self-Hosted com Headscale](/docs/headscale-self-hosted) |

Você pode começar no **Modo Easy** hoje e migrar para o **Headscale** no futuro sem reinstalar seus bancos nem perder dados — basta apontar os clientes para `--login-server` e publicar os blocos no Caddy.

## Arquitetura em 3 passos

### 1. Conecte o Homelab e seus aparelhos à malha

No **Modo Easy**, instale o Tailscale no homelab e no celular e execute:

```bash
tailscale up
```

No **Modo Full Self-Hosted**, aponte para o seu servidor Headscale:

```bash
tailscale up --login-server https://headscale.seudominio.com
```

### 2. Baixe os executáveis (macOS, Windows ou Linux) ou suba via Docker em `127.0.0.1`

Você não precisa subir os 17 apps de uma vez. Comece pelo [Lobby](/apps/lobby) (o hub central que descobre e pareia os outros serviços) e pelos apps mais úteis no seu dia a dia (por exemplo, [Revela Photos](/apps/revela-photos), [Nota Bene](/apps/nota-bene) ou [Vitrola](/apps/vitrola)):

- **Executáveis prontos:** baixe para **macOS, Windows ou Linux** na [Central de Downloads](/downloads) e rode o binário diretamente.
- **Docker Compose ou código-fonte completo (submódulos):**

```bash
# Clonar a suíte inteira com todos os 17 apps + Portal como submódulos
git clone --recurse-submodules https://github.com/BarretoDiego/selfstream-hub.git
cd selfstream-hub/apps/lobby

# Exemplo com Docker Compose na pasta do app escolhido
cp .env.example .env
docker compose up -d
```

Verifique localmente que o serviço responde em loopback:

```bash
curl -s http://127.0.0.1:4880/healthz
# {"ok":true}

curl -s http://127.0.0.1:4880/.well-known/suite-service.json
```

### 3. Exponha com HTTPS na malha e pareie via QR

No Modo Easy:

```bash
tailscale serve --bg --https=8480 http://127.0.0.1:4880
```

Depois, abra o aplicativo no celular, toque em **Parear com QR Code** e confirme o código de 6 dígitos (veja [Protocolo de Pareamento](/docs/pareamento)).

## Mapa canônico de portas da suite

Consulte o registro oficial para evitar colisões ao subir múltiplos apps no mesmo homelab:

| App | Porta HTTPS (Tailnet) | Porta Local (`127.0.0.1`) | Acesso a Amigos |
|---|---:|---:|---|
| [Dita Keyboard](/apps/dita) | `8460` | `3140` | Opcional (token próprio) |
| [Vitrola](/apps/vitrola) | `8470` / `8475` (`8471–8474` admin) | `4533` / `8475` | Sim (`8470` Navidrome) |
| [Revela Photos](/apps/revela-photos) | `8480` | `4880` | Sim (`8480`) |
| [Matinê](/apps/matine) | `8490` | `4990` | Sim (`8490`) |
| [Lume Books](/apps/lume-books) | `8500` | `4318` (proxy + KOSync) | Sim (`8500`) |
| [Lobby](/apps/lobby) | `8510` | `4510` | Opcional |
| [Baú Drive](/apps/bau-drive) | `8520` | `4520` | Sim (`8520`) |
| [Nota Bene](/apps/nota-bene) | `8530` | `4530` | Sim (`8530`) |
| [Folio](/apps/folio) | `8540` | `4540` | Opcional (`8540`) |
| [Almanaque](/apps/almanaque) | `8550` | `4550` | Sim (`8550`) |
| [Sarau](/apps/sarau) | `8560` | `4560` | Opcional (`8560`) |
| [Muro](/apps/muro) | `8570` | `4570` | Não |
| [Esteira](/apps/esteira) | `8580` | `4580` | Não |
| [AltSpace](/apps/altspace) | `8590` | `4590` | Não (macOS) |
| [Home Lab](/apps/homelab-controller) | `SSH / RDP` | `:22 / :3389–3390` | Não (macOS + Linux host) |
| [Enxame](/apps/enxame) | `8640` / `8641` | `4640` / `4641` | Não |

> O agente do [Engine Room](/apps/engine-room) escuta na porta `7420` de cada nó, com o firewall liberando só a interface da malha, e é de uso exclusivo do dono. O [Enxame](/apps/enxame) também é só do dono: ele delega downloads aos seus nós e entrega o resultado nos apps. As faixas de portas vizinhas (por exemplo `8481–8482`) ficam reservadas no registro da suite para workers futuros.

## Próximos passos

- Quer o caminho mais rápido? Vá para [Modo Easy com Tailscale](/docs/tailscale-easy).
- Quer independência total sem conta na Tailscale? Vá para [Modo Full Self-Hosted com Headscale](/docs/headscale-self-hosted).
