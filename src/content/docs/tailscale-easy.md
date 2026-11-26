---
title: "Modo Easy — Rede Privada com Tailscale"
description: "Configure o {{marca}} em minutos usando Tailscale: tailscale serve, certificados HTTPS automáticos *.ts.net, MagicDNS, Tailscale Sharing e Grants por porta."
section: "Rede & Deploy"
order: 2
readingTime: "6 min"
updatedAt: "2026-11-24"
keywords:
  - tailscale serve
  - tailscale https ts.net
  - tailscale sharing grants
  - homelab tailscale
---

## Por que escolher o Modo Easy

No **Modo Easy**, o [Tailscale](/ecossistema#tailscale) cria túneis WireGuard ponto a ponto entre seu homelab e todos os seus dispositivos (Android, iOS, macOS, Linux, Windows), atravessando NAT/CGNAT automaticamente e emitindo certificados TLS confiáveis pelo sistema operacional em `*.sua-tailnet.ts.net`.

Você **não** precisa registrar domínio, contratar VPS nem configurar proxy reverso manual.

## 1. Ative MagicDNS e HTTPS na sua tailnet

1. Acesse o painel administrativo da sua tailnet (`DNS` no console do Tailscale).
2. Habilite **MagicDNS** para que seu servidor responda como `homelab.sua-tailnet.ts.net`.
3. Habilite **HTTPS Certificates** para permitir que `tailscale serve` emita certificados Let’s Encrypt válidos para seu nó.

No homelab Linux, instale e autentique o cliente:

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up --hostname=homelab
```

> **Dica:** para rodar `tailscale serve` com seu usuário sem `sudo`, execute uma vez `sudo tailscale set --operator=$USER`.

## 2. Exponha serviços locais com `tailscale serve`

Os aplicativos da suite escutam em `127.0.0.1` (exceções: o agente do Engine Room, restrito à interface `tailscale0`, e o HTTPS opcional do Dita Keyboard na rede local). O comando `tailscale serve --bg` cria um proxy HTTPS privado acessível **somente dentro da sua tailnet** (nunca na internet pública):

```bash
# Lobby (Portal central e Pareamento Único)
tailscale serve --bg --https=8510 http://127.0.0.1:4510

# Revela Photos (Google Photos privado)
tailscale serve --bg --https=8480 http://127.0.0.1:4880

# Matinê (Cinema privado + Watch Party)
tailscale serve --bg --https=8490 http://127.0.0.1:4990

# Vitrola (Navidrome Lossless + Curadoria Web)
tailscale serve --bg --https=8470 http://127.0.0.1:4533
tailscale serve --bg --https=8475 http://127.0.0.1:8475

# Lume Books (Livros, EPUB e Kokoro TTS)
tailscale serve --bg --https=8500 http://127.0.0.1:4318

# Dita Keyboard (Voice Relay + Clipboard da rede)
tailscale serve --bg --https=8460 http://127.0.0.1:3140

# Baú Drive, Nota Bene, Folio e Almanaque
tailscale serve --bg --https=8520 http://127.0.0.1:4520
tailscale serve --bg --https=8530 http://127.0.0.1:4530
tailscale serve --bg --https=8540 http://127.0.0.1:4540
tailscale serve --bg --https=8550 http://127.0.0.1:4550
```

Confira o mapa publicado a qualquer momento:

```bash
tailscale serve status
```

Teste o HTTPS válido de qualquer dispositivo conectado à mesma tailnet:

```bash
curl -fsSL https://homelab.sua-tailnet.ts.net:8510/.well-known/suite-service.json
```

### Cabeçalhos de IP real e rate limiting

O `tailscale serve` encaminha `X-Forwarded-For` ao serviço local em `127.0.0.1`. Todos os servidores da suite implementam a leitura do último salto de `X-Forwarded-For` no limitador de taxa das rotas `/v1/pair/claim*`, protegendo o pareamento contra força bruta mesmo atrás do proxy local.

## 3. Isolamento com Tailscale Sharing e Grants

Para convidar amigos e família sem conceder acesso à sua rede inteira nem às portas administrativas:

1. No console do Tailscale, compartilhe **apenas o nó `homelab`** via **Share** (Tailscale Sharing).
2. Configure **Grants** em HuJSON restringindo convidados (`autogroup:shared`) apenas às portas de cliente dos apps liberados:

```jsonc
{
  "tagOwners": {
    "tag:homelab": ["autogroup:admin"]
  },
  "grants": [
    // Dono acessa todos os serviços, incluindo rotas administrativas e SSH
    {
      "src": ["autogroup:member"],
      "dst": ["tag:homelab"],
      "ip": ["*"]
    },
    // Amigos (Tailscale Sharing) acessam SOMENTE portas de cliente liberadas
    {
      "src": ["autogroup:shared"],
      "dst": ["tag:homelab"],
      "ip": [
        "tcp:8470", // Vitrola (Navidrome)
        "tcp:8480", // Revela Photos (álbuns compartilhados)
        "tcp:8490", // Matinê (Watch Party)
        "tcp:8500", // Lume Books (catálogo)
        "tcp:8530", // Nota Bene (notas compartilhadas)
        "tcp:8550"  // Almanaque (calendários familiares)
      ]
    }
  ]
}
```

> **Atenção:** nunca inclua portas administrativas (`8471` Lidarr, `8472` Beets Web, `8473` FileBrowser, `8481–8482`, `8492`, ou `22` SSH) nas regras de `autogroup:shared`.

## 4. Rede local como fallback (LAN HTTPS)

Se a internet cair dentro de casa, os apps da suite suportam rota secundária em LAN HTTPS (`https://192.168.x.y:<porta>`) com validação estrita pelo fingerprint SHA-256 (`fp`) entregue no QR Code do [Pareamento](/docs/pareamento).

## Quer 100% de soberania sem conta na Tailscale?

Avance para o guia [Modo Full Self-Hosted com Headscale + Caddy](/docs/headscale-self-hosted).
