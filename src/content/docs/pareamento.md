---
title: "Protocolo de Pareamento — QR + Código de 6 Dígitos"
description: "Especificação prática do Pareamento unificado da suite: formato da URI no QR Code, cálculo HMAC-SHA256 com vetor de teste 625877, validação TLS por rota e seção Avançado."
section: "Segurança & UX"
order: 4
readingTime: "7 min"
updatedAt: "2026-11-24"
keywords:
  - protocolo de pareamento
  - qr code hmac sha256
  - vetor de teste 625877
  - tls fingerprint lan
---

## UX simples em primeiro plano, modo Avançado sob demanda

Inspirado no fluxo original do [Dita Keyboard](/apps/dita), todos os clientes do {{marca}} (Android, iOS, macOS, Linux e Web) seguem a mesma regra de interface:

1. **Ação principal:** botão **Parear com QR Code** (ou link de convite).
2. **Descoberta automática:** lista de servidores encontrados na tailnet via `/.well-known/suite-service.json`.
3. **Seção recolhida `Avançado`:** inserção manual de URL, porta customizada, token de acesso, fingerprint TLS (`fp`) e diagnósticos de rota ficam disponíveis para administradores sem poluir o fluxo do usuário comum.

> **Segurança por padrão:** o QR Code **nunca** contém o token mestre nem credenciais permanentes. Ele carrega apenas um segredo efêmero de uso único válido por **10 minutos**.

## Formato da URI no QR Code

```text
<app>://pair?v=2&name=<nome>&pair=<segredo>&url=<https1>&url=<https2>&fp=<sha256>
```

| Parâmetro | Descrição |
|---|---|
| `<app>` | Esquema do app (`lobby`, `revela-photos`, `matine`, `vitrola`, `lume-books`, `dita`, `bau-drive`, `nota-bene`, `folio`, `almanaque`, `engine-room`, `enxame`). |
| `v` | Sempre `2` (versão do contrato do protocolo). |
| `name` | Nome legível do servidor (`encodeURIComponent`, ex.: `MeuHomeLab`). |
| `pair` | Segredo efêmero de **32 caracteres hex** (16 bytes aleatórios), uso único, expira em **10 minutos**. |
| `url` | Pode repetir em ordem de preferência: (1) Tailnet/Headscale HTTPS, (2) LAN HTTPS, (3) URL HTTPS própria. |
| `fp` | Obrigatório apenas quando há rota de LAN: SHA-256 em hex minúsculo (sem `:`) do DER do certificado folha da rede local. |

## Validação TLS por tipo de rota

- **Tailscale (`*.ts.net`) e domínio próprio (ex.: `homelab.mesh.seudominio.com` via Caddy):** validação padrão do sistema operacional (cadeia TLS + hostname), **sem** pinagem manual.
- **Rede local** (IPs privados RFC1918, `*.local`, link-local `169.254/16`, `fe80::/10`, CGNAT `100.64/10`, IPv6 ULA `fc00::/7`): **exige** correspondência exata em tempo constante com o fingerprint `fp`.

## Os 4 passos da aprovação

### Passo 1 — Claim (Cliente → Servidor)

O cliente escolhe a primeira URL acessível e envia `POST <url>/v1/pair/claim` sem `Authorization`:

```json
{
  "secret": "00112233445566778899aabbccddeeff",
  "device": "Meu Smartphone",
  "platform": "android",
  "nonce": "0123456789abcdef"
}
```

O servidor responde `202 Accepted`:

```json
{
  "requestId": "9f8e7d6c5b4a32109f8e7d6c5b4a3210",
  "code": "625877",
  "expiresInSec": 120
}
```

#### Cálculo do código de 6 dígitos e vetor de teste obrigatório

Tanto o servidor quanto o cliente calculam o código independentemente:

```text
code = String(
  uint32_be(HMAC_SHA256(key = hex_decode(secret), msg = utf8(nonce))[0..4]) % 1_000_000
).padStart(6, "0")
```

- **Vetor de teste canônico da suite:**
  - `secret = "00112233445566778899aabbccddeeff"`
  - `nonce = "0123456789abcdef"`
  - `code = "625877"`

Se o código calculado pelo cliente divergir do devolvido pelo servidor, o pareamento é **abortado imediatamente**.

### Passo 2 — Aprovação humana no servidor

O painel do servidor ou app desktop exibe:

> `"‘Meu Smartphone’ quer conectar — código 625 877"`
>
> Leitores de tela devem anunciar o código dígito a dígito (6, 2, 5, 8, 7, 7), não como “seiscentos e vinte e cinco mil”.
>
> Botões: **Recusar** (foco padrão) · **Aprovar** (com seleção de papel: `owner` ou `friend`).

### Passo 3 — Polling, entrega do token e `ack`

O cliente consulta `GET <url>/v1/pair/claim/<requestId>` com o header `X-Pair-Secret: <pair>` a cada `1.5s`:

- `{"status": "pending"}` — aguardando aprovação.
- `{"status": "denied"}` ou `{"status": "expired"}` — encerrado.
- `{"status": "approved", "token": "<64 hex exclusivo>", "deviceId": "...", "role": "owner|friend"}` — aprovado!

O servidor mantém cópia de reentrega por até **60 segundos** caso a resposta se perca na rede. Assim que o cliente salva o token no armazenamento seguro (`Keychain`, `Android Keystore` ou `expo-secure-store`), envia `POST <url>/v1/pair/claim/<requestId>/ack` com `X-Pair-Secret: <pair>`, e o servidor apaga a cópia em memória.

### Passo 4 — Sessão autenticada e revogação

Todas as chamadas seguintes usam `Authorization: Bearer <token>`, e `GET <url>/v1/pair` confirma identidade e capacidades.

## Regras de segurança e rate limiting

- **Máximo de 5 claims por segredo** (`429 too_many_claims`); aprovar um pedido invalida o segredo imediatamente (`410 secret_used`) e nega os demais pendentes.
- **Rate limit por IP** nas rotas `/v1/pair/claim*`: 10 claims/min e 90 consultas/min, respeitando o último salto de `X-Forwarded-For` atrás do `tailscale serve` ou **Caddy**.
- **Armazenamento seguro no servidor:** o servidor grava **somente o hash SHA-256** de cada token em `devices.json` com permissão `0600` e escrita atômica. Revogar um aparelho não desconecta os demais.
- **Rotas administrativas** (`/v1/admin/pair/*`, `/v1/admin/devices*`) aceitam exclusivamente `127.0.0.1` ou autenticação de administrador (`owner`).
