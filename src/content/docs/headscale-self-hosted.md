---
title: "Modo Full Self-Hosted — Headscale + Caddy"
description: "Substitua completamente o servidor de controle da Tailscale por uma instância própria do Headscale com Caddy, Let’s Encrypt, MagicDNSSuffix próprio e ACLs em HuJSON com coordenação própria."
section: "Rede & Deploy"
order: 3
readingTime: "9 min"
updatedAt: "2026-11-24"
keywords:
  - headscale self-hosted
  - headscale caddy lets encrypt
  - tailscale login-server
  - headscale acl hujson
  - magicdnssuffix
---

## Por que escolher o Modo Full Self-Hosted

O [Headscale](/ecossistema#headscale) é uma reimplementação open source (BSD-3-Clause) do servidor de coordenação do Tailscale. Combinado ao [Caddy](/ecossistema#caddy) para emissão automática de certificados TLS Let’s Encrypt, ele entrega a **mesma experiência criptografada WireGuard** com **coordenação sob seu controle**.

### Pré-requisitos

- Um domínio próprio (ex.: `seudominio.com`) com acesso à zona DNS (para apontar `headscale.seudominio.com` e emitir certificados via HTTP-01 ou DNS-01).
- Um pequeno servidor acessível publicamente (ex.: VPS de 1 vCPU / 512 MB RAM) para rodar o coordenador **Headscale** — os dados dos seus apps **nunca passam pela VPS** quando os nós fecham túnel P2P direto; ela apenas coordena chaves WireGuard.
- O cliente padrão do Tailscale instalado no seu homelab e aparelhos.

## 1. Suba o servidor Headscale (Docker Compose)

Na sua VPS (ou servidor com IP público), crie `docker-compose.yml`:

```yaml
services:
  headscale:
    image: headscale/headscale:stable
    container_name: headscale
    restart: unless-stopped
    command: serve
    ports:
      - "3478:3478/udp" # Necessário se ativar o DERP local
    volumes:
      - ./config:/etc/headscale
      - ./data:/var/lib/headscale

  caddy:
    image: caddy:2-alpine
    container_name: headscale-caddy
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - ./caddy-data:/data
      - ./caddy-config:/config
```

### Configuração mínima (`config/config.yaml`)

Defina seu domínio de coordenação e um `base_domain` exclusivo para o MagicDNS da sua malha privada:

```yaml
server_url: https://headscale.seudominio.com
listen_addr: 0.0.0.0:8080
metrics_listen_addr: 127.0.0.1:9090

noise:
  private_key_path: /var/lib/headscale/noise_private.key

prefixes:
  v4: 100.64.0.0/10
  v6: fd7a:115c:a1e0::/48

derp:
  server:
    enabled: false
  urls:
    - https://controlplane.tailscale.com/derpmap/default
  auto_update_enabled: true
  update_frequency: 24h

database:
  type: sqlite
  sqlite:
    path: /var/lib/headscale/db.sqlite

dns:
  magic_dns: true
  base_domain: mesh.seudominio.com
  override_local_dns: false
  nameservers:
    global:
      - 1.1.1.1
      - 9.9.9.9

policy:
  mode: file
  path: /etc/headscale/policy.hujson
```

> **Independência total (DERP próprio):** se desejar eliminar até o mapa DERP padrão de fallback, ative `derp.server.enabled: true` no Headscale usando o mesmo domínio TLS e remova `derp.urls`.

### Caddyfile do coordenador Headscale

```text
headscale.seudominio.com {
  reverse_proxy headscale:8080
}
```

Crie o arquivo de política referenciado na configuração conforme a seção de ACLs e execute `docker compose up -d`. Em seguida, crie os usuários iniciais (dono e amigos) no Headscale:

```bash
docker exec headscale headscale users create dono
docker exec headscale headscale users create amigos
```

## 2. Conecte todos os dispositivos com `--login-server`

Você usa os aplicativos oficiais do Tailscale (open source) apontando para o seu Headscale:

### Linux (Homelab / Servidores)

```bash
sudo tailscale up \
  --login-server https://headscale.seudominio.com \
  --hostname=homelab \
  --accept-dns=true
```

### macOS

No terminal (ou via menu do app Tailscale segurando `Option` → **Debug** → **Custom Login Server**):

```bash
tailscale up --login-server https://headscale.seudominio.com
```

### Windows

```powershell
tailscale up --login-server https://headscale.seudominio.com
```

### Android e iOS

1. Instale o aplicativo oficial **Tailscale** (Google Play, F-Droid ou App Store).
2. Antes de fazer login, toque no ícone de menu (ou em **Settings → Use alternate server** no iOS / pressione várias vezes em **Accounts** → **Use an alternate server** no Android).
3. Informe `https://headscale.seudominio.com` e conclua a autenticação gerando o comando de registro no Headscale:

```bash
docker exec headscale headscale nodes register --user dono --key <mkey-exibida-no-app>
```

> Com o `base_domain: mesh.seudominio.com` ativo, seu homelab passará a resolver automaticamente como `homelab.mesh.seudominio.com` para todos os nós da malha!

## 3. HTTPS automático no Homelab via Caddy + Let’s Encrypt

Como o `tailscale serve` depende da emissão de certificados da infraestrutura da Tailscale, no **Modo Full Self-Hosted** você roda o **Caddy** diretamente no seu homelab, escutando **apenas no IP da malha WireGuard** (ex.: `100.64.0.10`) e fazendo proxy reverso para cada app em `127.0.0.1`.

### Opção recomendada: DNS-01 (zero portas públicas no homelab)

Com um módulo DNS do Caddy (ex.: Cloudflare, Route53, Porkbun, Hetzner, DigitalOcean), o Caddy obtém certificados Let’s Encrypt válidos **sem abrir porta 80 nem 443 na internet**:

```text
{
  # Substitua pelo provedor DNS configurado no seu binário do Caddy
  acme_dns cloudflare {$DNS_API_TOKEN}
}

(suite_proxy) {
  bind 100.64.0.10
  reverse_proxy 127.0.0.1:{args[0]} {
    header_up X-Forwarded-For {remote_host}
  }
}

homelab.mesh.seudominio.com:8460 {
  import suite_proxy 3140
}

homelab.mesh.seudominio.com:8470 {
  import suite_proxy 4533
}

homelab.mesh.seudominio.com:8475 {
  import suite_proxy 8475
}

homelab.mesh.seudominio.com:8480 {
  import suite_proxy 4880
}

homelab.mesh.seudominio.com:8490 {
  import suite_proxy 4990
}

homelab.mesh.seudominio.com:8500 {
  import suite_proxy 4500
}

homelab.mesh.seudominio.com:8510 {
  import suite_proxy 4510
}

homelab.mesh.seudominio.com:8520 {
  import suite_proxy 4520
}

homelab.mesh.seudominio.com:8530 {
  import suite_proxy 4530
}

homelab.mesh.seudominio.com:8540 {
  import suite_proxy 4540
}

homelab.mesh.seudominio.com:8550 {
  import suite_proxy 4550
}
```

Crie um registro DNS interno/público `A` para `homelab.mesh.seudominio.com` apontando para o IP CGNAT do homelab (`100.64.0.10`) — ou confie no MagicDNS do Headscale — e valide o TLS:

```bash
curl -fsSL https://homelab.mesh.seudominio.com:8510/.well-known/suite-service.json
```

Como o certificado é emitido pela Let’s Encrypt para `homelab.mesh.seudominio.com`, **Android, iOS, macOS, Linux e navegadores confiam nele nativamente**, sem precisar instalar CA privada nem fixar fingerprint manual.

## 4. ACLs em HuJSON no Headscale (`config/policy.hujson`)

Controle exatamente quais usuários e aparelhos podem alcançar cada porta da suite:

```jsonc
{
  "groups": {
    "group:donos": ["dono@"],
    "group:amigos": ["amigos@"]
  },
  "tagOwners": {
    "tag:homelab": ["group:donos"]
  },
  "acls": [
    // Dono acessa todos os serviços e administração do homelab
    {
      "action": "accept",
      "src": ["group:donos"],
      "dst": ["tag:homelab:*"]
    },
    // Amigos acessam SOMENTE as portas de cliente dos apps liberados
    {
      "action": "accept",
      "src": ["group:amigos"],
      "dst": [
        "tag:homelab:8470",
        "tag:homelab:8480",
        "tag:homelab:8490",
        "tag:homelab:8500",
        "tag:homelab:8530",
        "tag:homelab:8550"
      ]
    }
  ]
}
```

Recarregue a política sem derrubar conexões:

```bash
docker exec headscale headscale policy check
docker kill -s HUP headscale
```

## 5. Próximo passo: parear seus aparelhos

Com o Caddy servindo HTTPS válido na sua malha Headscale, o [Protocolo de Pareamento v2](/docs/pareamento) funciona exatamente igual ao Modo Easy — basta escanear o QR Code e confirmar o código de 6 dígitos.
