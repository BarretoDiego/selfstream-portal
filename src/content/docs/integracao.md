---
title: "Integração da Suite — Descoberta e Pontes Entre Apps"
description: "Entenda o contrato /.well-known/suite-service.json e como Lobby, Dita Keyboard, Revela Photos, Matinê, Vitrola, Lume Books, Baú Drive, Nota Bene, Folio, Almanaque, Engine Room e Enxame trabalham como um ecossistema."
section: "Arquitetura"
order: 5
readingTime: "6 min"
updatedAt: "2026-11-24"
keywords:
  - suite-service.json
  - well-known discovery
  - integracao apps homelab
  - lobby sso
---

## Contrato de descoberta (`/.well-known/suite-service.json`)

Cada servidor do {{marca}} publica um manifesto JSON leve e sem segredos em `GET /.well-known/suite-service.json` (acessível somente na sua malha privada):

```json
{
  "suite": "selfstream",
  "schemaVersion": 1,
  "app": "revela-photos",
  "displayName": "Revela Photos",
  "version": "0.1.0",
  "pairing": {
    "version": 2,
    "scheme": "revela-photos://pair",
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

1. **[Lobby](/apps/lobby) descobre toda a suite sem configuração manual:** ao sondar as portas canônicas nos nós online da tailnet, o Lobby identifica quais apps estão ativos, verifica `/healthz`, exibe versões e oferece o **Seletor da Suite** e o **Pareamento Único (SSO)**.
2. **[Engine Room](/apps/engine-room) cruza serviços com infraestrutura:** relaciona cada manifesto encontrado com uso de disco, fila de backup e status systemd/Docker no nó onde ele roda.
3. **Pontes diretas entre aplicativos:** se o Revela Photos detecta o Dita Keyboard na malha, habilita o botão *"Transformar em figurinha"*; se o Matinê detecta o Vitrola e o Lume Books, acende links para trilhas sonoras e livros originais.

## Mapa completo de integrações cruzadas

| Origem | Destino | Fluxo integrado |
|---|---|---|
| [Lobby](/apps/lobby) | **Todos os apps** | Descoberta via `/.well-known/suite-service.json`, Pareamento Único e geração de Grants/ACLs para amigos. |
| [Revela Photos](/apps/revela-photos) | [Dita Keyboard](/apps/dita) | Envia foto ou vídeo curto direto para `POST /v1/sticker` gerar figurinha WebP do WhatsApp. |
| [Dita Keyboard](/apps/dita) | [Nota Bene](/apps/nota-bene) | Captura por voz (`POST /v1/capture/voice`) extraindo tarefas `- [ ]`, prazos e `#tags` na Caixa de Entrada. |
| [Dita Keyboard](/apps/dita) | **Todos os apps** | Atalho de busca por voz e área de transferência sincronizada pela rede entre Android, macOS e Linux. |
| [Nota Bene](/apps/nota-bene) | [Almanaque](/apps/almanaque) | Sincroniza tarefas com prazo para calendários CalDAV sem duplicação. |
| [Baú Drive](/apps/bau-drive) | [Nota Bene](/apps/nota-bene) | Vincula contratos e PDFs com OCR indexado diretamente a notas Markdown. |
| [Folio](/apps/folio) | [Lume Books](/apps/lume-books) | Empacota ensaios e artigos longos em EPUB direto para sua estante de leitura. |
| [Folio](/apps/folio) | [Matinê](/apps/matine) | Move documentários e palestras baixados via `yt-dlp` para a curadoria de cinema. |
| [Matinê](/apps/matine) | [Vitrola](/apps/vitrola) | Liga filmes às trilhas sonoras (OST) lossless disponíveis no Navidrome/Vitrola. |
| [Matinê](/apps/matine) | [Lume Books](/apps/lume-books) | Referência cruzada *"Baseado no livro…"* abrindo a obra literária correspondente. |
| [Enxame](/apps/enxame) | [Vitrola](/apps/vitrola), [Matinê](/apps/matine), [Lume Books](/apps/lume-books) e [Baú Drive](/apps/bau-drive) | Entrega downloads concluídos e verificados por SHA-256 na caixa de entrada de cada app, conforme a regra de destino. |
| [Engine Room](/apps/engine-room) | **Todos os apps** | Telemetria de disco por app, alertas antes de backups grandes, limpeza profunda e Wake-on-LAN. |

## Independência garantida

Todas as integrações são **opcionais e desacopladas**. Se você instalar apenas o [Nota Bene](/apps/nota-bene) sem Ollama ou sem Dita Keyboard, o app degrada graciosamente para SQLite FTS5 e edição Markdown local-first. Se rodar apenas o [Revela Photos](/apps/revela-photos), ele continua operando com backup automático, streaming leve e Pareamento completos.
