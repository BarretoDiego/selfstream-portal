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

### O que esse manifesto habilita

1. **O [Lobby](/apps/lobby) encontra os apps da suite sem configuração manual:** lê os nós pelo `tailscale status`, sonda o manifesto e o `/healthz` de cada serviço, mostra versões e capacidades e oferece o **Pareamento Único** e os convites de amigo.
2. **Pontes entre aplicativos:** quando dois apps se encontram, um pode entregar conteúdo ao outro. A tabela abaixo separa o que já funciona do que está planejado.

## Mapa de integrações

| Origem | Destino | Fluxo | Estado |
|---|---|---|---|
| [Lobby](/apps/lobby) | Apps que publicam o manifesto | Descoberta via `/.well-known/suite-service.json`, Pareamento e geração de Grants/ACLs para amigos. | Funciona |
| [Enxame](/apps/enxame) | [Vitrola](/apps/vitrola), [Matinê](/apps/matine), [Lume Books](/apps/lume-books) e [Baú Drive](/apps/bau-drive) | Entrega downloads concluídos na caixa de entrada de cada app, conforme a regra de destino. | Funciona |
| [Folio](/apps/folio) | [Matinê](/apps/matine) | Copia documentários e palestras baixados com `yt-dlp` para a pasta de entrada do Matinê. | Funciona |
| [Folio](/apps/folio) | [Nota Bene](/apps/nota-bene) | Envia grifos e anotações como notas Markdown. | Funciona |
| [Almanaque](/apps/almanaque) | [Nota Bene](/apps/nota-bene) | Mostra as tarefas com prazo num calendário virtual, sem duplicar lançamentos. | Funciona |
| [Dita Keyboard](/apps/dita) | Seus aparelhos | Área de transferência sincronizada entre Android, macOS, Linux e Windows. | Funciona |
| [Folio](/apps/folio) | [Lume Books](/apps/lume-books) | Entregar na estante o EPUB que o Folio já gera. | Planejado |
| [Dita Keyboard](/apps/dita) | [Nota Bene](/apps/nota-bene) | Enviar o ditado para `POST /v1/capture/voice`, que o Nota Bene já aceita. | Planejado |
| [Revela Photos](/apps/revela-photos) | [Dita Keyboard](/apps/dita) | Transformar fotos em figurinhas WebP. | Planejado |
| [Matinê](/apps/matine) | [Vitrola](/apps/vitrola) e [Lume Books](/apps/lume-books) | Abrir a trilha sonora e o livro original direto da ficha do filme. | Planejado |
| [Baú Drive](/apps/bau-drive) | [Nota Bene](/apps/nota-bene) | Ligar contratos e PDFs com OCR a notas Markdown. | Planejado |
| [Engine Room](/apps/engine-room) | [Lobby](/apps/lobby) | Cruzar a descoberta com disco e serviços de cada nó. | Planejado |

## Independência garantida

Todas as integrações são **opcionais e desacopladas**. Se você instalar apenas o [Nota Bene](/apps/nota-bene) sem Ollama ou sem Dita Keyboard, o app degrada graciosamente para SQLite FTS5 e edição Markdown local-first. Se rodar apenas o [Revela Photos](/apps/revela-photos), ele continua operando com backup automático, streaming leve e Pareamento completos.
