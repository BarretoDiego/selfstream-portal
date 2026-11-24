---
title: "Integração da Suite — Descoberta e Pontes Entre Apps"
description: "Entenda o contrato /.well-known/suite-service.json e como Núcleo, Dita, Fototeca, Cinemateca, Discoteca, Biblioteca, Arquivoteca, Caderno, Hemeroteca, Agenda, HomeLab e Network Console trabalham como um ecossistema."
section: "Arquitetura"
order: 5
readingTime: "6 min"
updatedAt: "2026-11-24"
keywords:
  - suite-service.json
  - well-known discovery
  - integracao apps homelab
  - nucleo sso
---

## Contrato de descoberta (`/.well-known/suite-service.json`)

Cada servidor da Barreto Personal Suite publica um manifesto JSON leve e sem segredos em `GET /.well-known/suite-service.json` (acessível somente na sua malha privada):

```json
{
  "suite": "barreto-suite",
  "schemaVersion": 1,
  "app": "fototeca",
  "displayName": "Fototeca",
  "version": "0.1.0",
  "pairing": {
    "version": 2,
    "scheme": "fototeca://pair",
    "claimPath": "/v1/pair/claim"
  },
  "capabilities": [
    "sync",
    "streaming-preview",
    "google-photos-redundancy",
    "friend-sharing"
  ],
  "healthPath": "/healthz",
  "license": "AGPL-3.0-or-later"
}
```

### O que esse manifesto habilita automaticamente

1. **[Núcleo](/apps/nucleo) descobre toda a suite sem configuração manual:** ao sondar as portas canônicas nos nós online da tailnet, o Núcleo identifica quais apps estão ativos, verifica `/healthz`, exibe versões e oferece o **Seletor da Suite** e o **Pareamento Único (SSO)**.
2. **[HomeLab](/apps/homelab) cruza serviços com infraestrutura:** relaciona cada manifesto encontrado com uso de disco, fila de backup e status systemd/Docker no nó onde ele roda.
3. **Pontes diretas entre aplicativos:** se a Fototeca detecta o Dita na malha, habilita o botão *"Transformar em figurinha"*; se a Cinemateca detecta a Discoteca e a Biblioteca, acende links para trilhas sonoras e livros originais.

## Mapa completo de integrações cruzadas

| Origem | Destino | Fluxo integrado |
|---|---|---|
| [Núcleo](/apps/nucleo) | **Todos os apps** | Descoberta via `/.well-known/suite-service.json`, Pareamento Único e geração de Grants/ACLs para amigos. |
| [Fototeca](/apps/fototeca) | [Dita](/apps/dita) | Envia foto ou vídeo curto direto para `POST /v1/sticker` gerar figurinha WebP do WhatsApp. |
| [Dita](/apps/dita) | [Caderno](/apps/caderno) | Captura por voz (`POST /v1/capture/voice`) extraindo tarefas `- [ ]`, prazos e `#tags` na Caixa de Entrada. |
| [Dita](/apps/dita) | **Todos os apps** | Atalho de busca por voz e área de transferência sincronizada pela rede entre Android, macOS e Linux. |
| [Caderno](/apps/caderno) | [Agenda](/apps/agenda) | Sincroniza tarefas com prazo para calendários CalDAV sem duplicação. |
| [Arquivoteca](/apps/arquivoteca) | [Caderno](/apps/caderno) | Vincula contratos e PDFs com OCR indexado diretamente a notas Markdown. |
| [Hemeroteca](/apps/hemeroteca) | [Biblioteca](/apps/biblioteca) | Empacota ensaios e artigos longos em EPUB direto para sua estante de leitura. |
| [Hemeroteca](/apps/hemeroteca) | [Cinemateca](/apps/cinemateca) | Move documentários e palestras baixados via `yt-dlp` para a curadoria de cinema. |
| [Cinemateca](/apps/cinemateca) | [Discoteca](/apps/discoteca) | Liga filmes às trilhas sonoras (OST) lossless disponíveis no Navidrome/Discoteca. |
| [Cinemateca](/apps/cinemateca) | [Biblioteca](/apps/biblioteca) | Referência cruzada *"Baseado no livro…"* abrindo a obra literária correspondente. |
| [HomeLab](/apps/homelab) | **Todos os apps** | Telemetria de disco por app, alertas antes de backups grandes, limpeza profunda e Wake-on-LAN. |
| [Network Console](/apps/network-console) | **Todos os apps** | Split-tunneling no `sing-box` garantindo que o tráfego da suite vá direto à tailnet/LAN, nunca vazando por VPN externa. |

## Independência garantida

Todas as integrações são **opcionais e desacopladas**. Se você instalar apenas o [Caderno](/apps/caderno) sem Ollama ou sem Dita, o app degrada graciosamente para SQLite FTS5 e edição Markdown local-first. Se rodar apenas a [Fototeca](/apps/fototeca), ela continua operando com backup automático, streaming leve e Pareamento v2 completos.
