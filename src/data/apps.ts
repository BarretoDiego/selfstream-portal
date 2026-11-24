export type AppCategory = 'nucleo-infra' | 'midia' | 'produtividade';

export type Platform =
  | 'Web PWA'
  | 'Android'
  | 'iOS'
  | 'macOS'
  | 'Linux'
  | 'Windows'
  | 'Homelab';

export type DistributionStatus =
  | 'disponivel'
  | 'beta'
  | 'em-preparacao'
  | 'nao-aplicavel';

export interface DistributionChannel {
  channel: 'App Store' | 'Google Play' | 'F-Droid' | 'Homebrew' | 'Docker (GHCR)';
  status: DistributionStatus;
  note: string;
}

export interface AppPortEntry {
  tailnetPort: string;
  localPort: string;
  service: string;
  friendAccess: string;
}

export interface SuiteApp {
  slug: string;
  order: number;
  name: string;
  tagline: string;
  shortDescription: string;
  longDescription: string;
  replaces: string;
  category: AppCategory;
  categoryLabel: string;
  tailnetPorts: string;
  primaryPort: number | null;
  localEndpoint: string;
  ports: AppPortEntry[];
  scheme: string;
  bundleId: string;
  friendAccessSummary: string;
  platforms: Platform[];
  repoName: string;
  repoUrl: string;
  features: Array<{ title: string; description: string }>;
  dependencies: string[];
  distribution: DistributionChannel[];
  integrations: Array<{ targetSlug: string; label: string; description: string }>;
  tailscaleServeCmd: string;
  caddySnippet: string;
  capabilities: string[];
}

import { BRAND } from './site';

const GITHUB_ORG = 'https://github.com/BarretoDiego';

export const SUITE_APPS: readonly SuiteApp[] = [
  {
    slug: 'lobby',
    order: 1,
    name: 'Lobby',
    tagline: 'Portal central, Pareamento Único (SSO) e descoberta da Tailnet.',
    shortDescription:
      'Hub central da suite: pareie uma única vez via QR, descubra serviços automaticamente na tailnet e gerencie convites para amigos.',
    longDescription:
      `O Lobby é a porta de entrada unificada do ${BRAND.name}. Ele consulta /.well-known/suite-service.json em todos os nós da sua tailnet (ou malha Headscale), exibe saúde e versões dos serviços em tempo real, propaga sessões confiáveis via Pareamento Único e gera regras prontas de Tailscale Grants ou Headscale ACLs para compartilhar apps específicos com amigos.`,
    replaces: 'Homepage / Authelia / Dashboards manuais',
    category: 'nucleo-infra',
    categoryLabel: 'Hub & Infraestrutura',
    tailnetPorts: '8510',
    primaryPort: 8510,
    localEndpoint: '127.0.0.1:4510',
    ports: [
      {
        tailnetPort: '8510',
        localPort: '127.0.0.1:4510',
        service: 'Lobby Hub (Descoberta, Pareamento Único / SSO, Gestão de Amigos)',
        friendAccess: 'Opcional (painel restrito ao escopo do amigo)',
      },
    ],
    scheme: 'lobby://',
    bundleId: 'org.selfstream.lobby',
    friendAccessSummary: 'Opcional — exibe apenas os apps liberados ao convidado.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Linux', 'Homelab'],
    repoName: 'nucleo',
    repoUrl: `${GITHUB_ORG}/nucleo`,
    features: [
      {
        title: 'Pareamento Único (SSO da Suite)',
        description:
          'Pareie seu celular ou computador uma única vez pelo protocolo de Pareamento (QR + 6 dígitos) e propague acesso seguro aos demais aplicativos instalados.',
      },
      {
        title: 'Descoberta Automática na Tailnet',
        description:
          'Sonda /.well-known/suite-service.json nos nós ativos e monta o mapa de serviços com latência, versão, capacidades e atalhos diretos.',
      },
      {
        title: 'Central de Amigos e Convites',
        description:
          'Cria contas e convites com escopo granular por aplicativo e gera trechos de configuração de Tailscale Grants e ACLs do Headscale.',
      },
      {
        title: 'Auditoria e Revogação por Aparelho',
        description:
          'Lista cada dispositivo pareado (armazenado apenas como hash SHA-256) com revogação instantânea e gravação atômica.',
      },
    ],
    dependencies: ['tailscale', 'headscale', 'caddy', 'docker', 'sqlite', 'astro'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'ghcr.io/barretodiego/nucleo (amd64 & arm64)' },
      { channel: 'App Store', status: 'em-preparacao', note: 'Acesso completo via Web PWA + app nativo em revisão' },
      { channel: 'Google Play', status: 'em-preparacao', note: 'Web PWA instalável + pacote Android' },
      { channel: 'F-Droid', status: 'em-preparacao', note: 'Build reproduzível sem dependências proprietárias' },
      { channel: 'Homebrew', status: 'beta', note: 'CLI de descoberta e gerenciamento via tap oficial' },
    ],
    integrations: [
      {
        targetSlug: 'engine-room',
        label: 'Telemetria de nós',
        description: 'Cruza descoberta de serviços com uso de disco, RAM e status systemd reportados pelo Engine Room.',
      },
      {
        targetSlug: 'revela-photos',
        label: 'Propagação de sessão',
        description: 'Autentica e convida amigos com acesso restrito à porta 8480 sem expor rotas de admin.',
      },
      {
        targetSlug: 'matine',
        label: 'Acesso a sessões',
        description: 'Entrega convites diretos para salas de Watch Party na porta 8490.',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8510 http://127.0.0.1:4510',
    caddySnippet: `homelab.mesh.seudominio.com:8510 {\n  reverse_proxy 127.0.0.1:4510\n}`,
    capabilities: ['suite-discovery', 'single-pairing', 'friend-invites', 'acl-generator'],
  },
  {
    slug: 'revela-photos',
    order: 2,
    name: 'Revela Photos',
    tagline: 'Google Photos privado com backup automático, streaming leve e redundância.',
    shortDescription:
      'Guarde 100% dos originais no homelab, navegue com thumbnails leves nos aparelhos e mantenha redundância automática para o Google Photos.',
    longDescription:
      'O Revela Photos substitui a dependência de planos pagos de nuvem de fotos sem sacrificar conveniência. Todos os originais (HEIC, RAW, JPEG, MP4, MOV e Live Photos) são deduplicados por SHA-256 no seu homelab, enquanto o celular recebe miniaturas e previews adaptativos para economizar armazenamento local — além de um worker dedicado que replica o acervo para o Google Photos como backup secundário.',
    replaces: 'Google Photos / iCloud Photos',
    category: 'midia',
    categoryLabel: 'Mídia & Cultura',
    tailnetPorts: '8480–8482',
    primaryPort: 8480,
    localEndpoint: '127.0.0.1:4880',
    ports: [
      {
        tailnetPort: '8480',
        localPort: '127.0.0.1:4880',
        service: 'Revela Photos Hub (API + Web PWA + Pareamento + Streaming leve)',
        friendAccess: 'Sim (contas e álbuns compartilhados)',
      },
      {
        tailnetPort: '8481',
        localPort: '127.0.0.1:4881',
        service: 'Revela Photos Media Worker (thumbnails, transcode HLS, EXIF)',
        friendAccess: 'Não (interno / admin)',
      },
      {
        tailnetPort: '8482',
        localPort: '127.0.0.1:4882',
        service: 'Revela Photos Redundancy Status (sync homelab → Google Photos)',
        friendAccess: 'Não (somente dono)',
      },
    ],
    scheme: 'revela-photos://',
    bundleId: 'org.selfstream.revela-photos',
    friendAccessSummary: 'Sim — álbuns e contas isoladas exclusivamente na porta 8480.',
    platforms: ['Web PWA', 'Android', 'iOS', 'Homelab'],
    repoName: 'fototeca',
    repoUrl: `${GITHUB_ORG}/fototeca`,
    features: [
      {
        title: 'Originais intactos no Homelab',
        description:
          'Armazena HEIC, RAW, JPEG, MP4, MOV e Live Photos sem recompressão destrutiva, com deduplicação SHA-256 e leitura completa de EXIF/GPS.',
      },
      {
        title: 'Streaming leve e "Liberar espaço"',
        description:
          'Gera thumbnails micro/grid, previews HD e HLS adaptativo para vídeos, permitindo liberar gigabytes no celular mantendo a linha do tempo instantânea.',
      },
      {
        title: 'Redundância automática para Google Photos',
        description:
          'Worker em segundo plano no homelab sincroniza a biblioteca consolidada para o Google Photos (ou nuvem secundária via rclone) sem depender do celular.',
      },
      {
        title: 'Álbuns compartilhados com amigos',
        description:
          'Compartilhe viagens e eventos com amigos pela tailnet com controle de permissão e isolamento completo da sua biblioteca privada.',
      },
    ],
    dependencies: ['tailscale', 'caddy', 'docker', 'ffmpeg', 'expo', 'sqlite', 'rclone'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'ghcr.io/barretodiego/fototeca (Hub + Media Worker)' },
      { channel: 'App Store', status: 'em-preparacao', note: 'App Expo/React Native com DEMO_MODE para revisão' },
      { channel: 'Google Play', status: 'em-preparacao', note: 'AAB assinado via CI + sync em segundo plano' },
      { channel: 'F-Droid', status: 'beta', note: 'APK livre via GitHub Releases / Obtainium' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'Acesso desktop via Web PWA' },
    ],
    integrations: [
      {
        targetSlug: 'dita',
        label: 'Transformar em figurinha',
        description: 'Envia qualquer foto ou clipe curto direto para /v1/sticker do Dita Keyboard criar uma figurinha WebP de WhatsApp.',
      },
      {
        targetSlug: 'engine-room',
        label: 'Alertas de disco',
        description: 'Consulta espaço livre do homelab antes de iniciar grandes lotes de backup do celular.',
      },
      {
        targetSlug: 'lobby',
        label: 'Convites de álbum',
        description: 'Reaproveita identidade e convites de amigos cadastrados no Lobby.',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8480 http://127.0.0.1:4880',
    caddySnippet: `homelab.mesh.seudominio.com:8480 {\n  reverse_proxy 127.0.0.1:4880\n}`,
    capabilities: ['sync', 'streaming-preview', 'google-photos-redundancy', 'friend-sharing'],
  },
  {
    slug: 'matine',
    order: 3,
    name: 'Matinê',
    tagline: 'Cinema privado curado (anti-Netflix), HLS adaptativo e Watch Party.',
    shortDescription:
      'Mostras temáticas, dossiês de diretores, caderno de cinema, projeção adaptativa NVENC/VAAPI e sessões sincronizadas com amigos.',
    longDescription:
      'O Matinê rejeita o visual genérico de carrosséis algorítmicos de streaming. Inspirado em cineclubes e arquivos cinematográficos, organiza seu acervo em mostras curadas, filmografias cronológicas e um caderno pessoal de críticas e citações. Na sala de projeção, combina Direct Play com transcodificação HLS por hardware e Watch Party sincronizado via WebSocket pela Tailscale.',
    replaces: 'Netflix / Plex / Jellyfin genérico',
    category: 'midia',
    categoryLabel: 'Mídia & Cultura',
    tailnetPorts: '8490–8492',
    primaryPort: 8490,
    localEndpoint: '127.0.0.1:4990',
    ports: [
      {
        tailnetPort: '8490',
        localPort: '127.0.0.1:4990',
        service: 'Matinê Hub (API + Web PWA + Pareamento + Watch Party WS)',
        friendAccess: 'Sim (contas e salas compartilhadas)',
      },
      {
        tailnetPort: '8491',
        localPort: '127.0.0.1:4991',
        service: 'Matinê Streamer / Transcoder HLS (NVENC/VAAPI)',
        friendAccess: 'Via proxy autenticado na porta 8490',
      },
      {
        tailnetPort: '8492',
        localPort: '127.0.0.1:4992',
        service: 'Matinê Cataloger / Importer (Admin)',
        friendAccess: 'Não (somente dono)',
      },
    ],
    scheme: 'matine://',
    bundleId: 'org.selfstream.matine',
    friendAccessSummary: 'Sim — acesso ao catálogo liberado e salas de Watch Party na porta 8490.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Linux', 'Homelab'],
    repoName: 'cinemateca',
    repoUrl: `${GITHUB_ORG}/cinemateca`,
    features: [
      {
        title: 'Programação Editorial & Mostras',
        description:
          'Organize ciclos temáticos, filmografias cronológicas, dossiês de diretores e notas de curadoria sem recomendações algorítmicas.',
      },
      {
        title: 'Sala de Projeção Adaptativa',
        description:
          'Reprodução Direct Play ou transcodificação HLS por hardware (NVENC/VAAPI) com múltiplas faixas de áudio, legendas e atalhos para TV/teclado.',
      },
      {
        title: 'Watch Party pela Tailnet',
        description:
          'Assista em sincronia exata com amigos pela Tailscale ou Headscale, com controle de play/pause compartilhado e chat leve.',
      },
      {
        title: 'Caderno de Cinema Integrado',
        description:
          'Registre datas de exibição, notas pessoais, citações e comparações técnicas direto na ficha de cada filme.',
      },
    ],
    dependencies: ['tailscale', 'caddy', 'docker', 'ffmpeg', 'expo', 'sqlite'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'ghcr.io/barretodiego/cinemateca (com suporte VAAPI/NVENC)' },
      { channel: 'App Store', status: 'em-preparacao', note: 'Cliente iOS/iPadOS com reprodução nativa HLS' },
      { channel: 'Google Play', status: 'em-preparacao', note: 'Cliente Android + suporte a telas grandes' },
      { channel: 'F-Droid', status: 'beta', note: 'APK livre via GitHub Releases / Obtainium' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'Desktop e TV atendidos pela Web PWA com navegação por teclado' },
    ],
    integrations: [
      {
        targetSlug: 'vitrola',
        label: 'Trilhas sonoras (OST)',
        description: 'Vincula filmes diretamente ao álbum de trilha sonora lossless correspondente no Vitrola.',
      },
      {
        targetSlug: 'lume-books',
        label: 'Baseado no livro…',
        description: 'Referência cruzada que abre a obra literária original diretamente no Lume Books.',
      },
      {
        targetSlug: 'folio',
        label: 'Documentários e ensaios',
        description: 'Recebe vídeos longos e ensaios cinematográficos salvos offline pelo Folio.',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8490 http://127.0.0.1:4990',
    caddySnippet: `homelab.mesh.seudominio.com:8490 {\n  reverse_proxy 127.0.0.1:4990\n}`,
    capabilities: ['hls-streaming', 'watch-party', 'editorial-curation', 'cinema-notebook'],
  },
  {
    slug: 'vitrola',
    order: 4,
    name: 'Vitrola',
    tagline: 'Música lossless FLAC/Hi-Res, podcasts, rádio e modo offline.',
    shortDescription:
      'Seu serviço pessoal de streaming de alta fidelidade sobre Navidrome/OpenSubsonic, com catalogação Beets, curadoria e downloads offline.',
    longDescription:
      'O Vitrola combina a solidez do Navidrome (API OpenSubsonic) com uma interface autoral para web, mobile e macOS pensada para quem escuta álbuns inteiros, discografias lossless (FLAC 16/24-bit), podcasts e rádios independentes. Portas administrativas (Lidarr, Beets Web, FileBrowser e Music Importer) ficam rigorosamente isoladas das portas voltadas a clientes e amigos.',
    replaces: 'Spotify / Apple Music / Tidal',
    category: 'midia',
    categoryLabel: 'Mídia & Cultura',
    tailnetPorts: '8470–8475',
    primaryPort: 8470,
    localEndpoint: '127.0.0.1:4533 / 8475',
    ports: [
      {
        tailnetPort: '8470',
        localPort: '127.0.0.1:4533',
        service: 'Navidrome (OpenSubsonic / Streaming Lossless FLAC)',
        friendAccess: 'Sim (conta própria)',
      },
      {
        tailnetPort: '8475',
        localPort: '127.0.0.1:8475',
        service: 'Vitrola Web (Curadoria & Pareamento)',
        friendAccess: 'Opcional (somente leitura)',
      },
      {
        tailnetPort: '8471–8474',
        localPort: '8686 / 8337 / 8088 / 8474',
        service: 'Lidarr, Beets Web, FileBrowser Music e Music Importer',
        friendAccess: 'Não (estritamente administrativo)',
      },
    ],
    scheme: 'vitrola://',
    bundleId: 'org.selfstream.vitrola',
    friendAccessSummary: 'Sim — conta própria no Navidrome (8470); portas 8471–8474 jamais expostas a amigos.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Homelab'],
    repoName: 'discoteca',
    repoUrl: `${GITHUB_ORG}/discoteca`,
    features: [
      {
        title: 'Streaming Lossless FLAC & Hi-Res',
        description:
          'Entrega direta em FLAC sem perdas na rede local/Wi-Fi e transcodificação transparente para Opus/AAC em dados móveis.',
      },
      {
        title: 'Modo Offline Inteligente',
        description:
          'Baixe álbuns, discografias ou playlists inteiras no celular e no Mac para voos e viagens sem conexão.',
      },
      {
        title: 'Pipeline Completo de Catalogação',
        description:
          'Integra Navidrome, Beets (MusicBrainz + ReplayGain), Lidarr e importador dedicado com separação clara entre admin e ouvintes.',
      },
      {
        title: 'Podcasts & Rádios Integradas',
        description:
          'Assine feeds RSS de podcasts e estações de rádio no mesmo player sem rastreamento nem inserção dinâmica de anúncios.',
      },
    ],
    dependencies: ['tailscale', 'caddy', 'docker', 'navidrome', 'beets', 'lidarr', 'filebrowser', 'ffmpeg', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'Stack Compose completa (Navidrome + Beets + Vitrola Web)' },
      { channel: 'App Store', status: 'em-preparacao', note: 'App Expo/React Native com reprodução em segundo plano' },
      { channel: 'Google Play', status: 'em-preparacao', note: 'Android Auto e cache offline de faixas' },
      { channel: 'F-Droid', status: 'beta', note: 'APK livre + compatível com qualquer cliente OpenSubsonic' },
      { channel: 'Homebrew', status: 'beta', note: 'Companheiro macOS nativo' },
    ],
    integrations: [
      {
        targetSlug: 'matine',
        label: 'Trilhas sonoras',
        description: 'Atende links diretos de trilhas sonoras (OST) abertos a partir da ficha de filmes no Matinê.',
      },
      {
        targetSlug: 'dita',
        label: 'Busca por voz',
        description: 'Permite buscar faixas e álbuns do acervo pessoal direto pelo teclado Dita Keyboard.',
      },
    ],
    tailscaleServeCmd:
      'tailscale serve --bg --https=8470 http://127.0.0.1:4533 && tailscale serve --bg --https=8475 http://127.0.0.1:8475',
    caddySnippet: `homelab.mesh.seudominio.com:8470 {\n  reverse_proxy 127.0.0.1:4533\n}\nhomelab.mesh.seudominio.com:8475 {\n  reverse_proxy 127.0.0.1:8475\n}`,
    capabilities: ['opensubsonic', 'lossless-flac', 'offline-cache', 'podcasts-radio'],
  },
  {
    slug: 'lume-books',
    order: 5,
    name: 'Lume Books',
    tagline: 'Catálogo de livros, leitor EPUB, audiobooks Kokoro e leitura sincronizada.',
    shortDescription:
      'Estante pessoal curada com leitura offline de EPUB, notas, acompanhamento de status, integração KOReader e narração neural com Kokoro TTS.',
    longDescription:
      'O Lume Books unifica livros, quadrinhos, edições em múltiplos idiomas e audiobooks sob um catálogo editorial limpo. Acompanhe status de leitura ("A baixar", "Baixado", "Lendo", "Lido"), anote trechos com gravação atômica no servidor, gere audiobooks locais com Kokoro TTS e sincronize seu progresso entre navegador, celular e e-readers com KOReader.',
    replaces: 'Kindle Cloud / Audible / Goodreads',
    category: 'midia',
    categoryLabel: 'Mídia & Cultura',
    tailnetPorts: '8500–8502',
    primaryPort: 8500,
    localEndpoint: '127.0.0.1:4500',
    ports: [
      {
        tailnetPort: '8500',
        localPort: '127.0.0.1:4500',
        service: 'Lume Books Tailnet API & Catálogo Web PWA',
        friendAccess: 'Sim (catálogo e empréstimo/leitura)',
      },
      {
        tailnetPort: '8501–8502',
        localPort: '127.0.0.1:4501–4502',
        service: 'Worker de Audiobooks (Kokoro TTS) e Sync KOReader / OPDS',
        friendAccess: 'Opcional (OPDS somente leitura)',
      },
    ],
    scheme: 'lume-books://',
    bundleId: 'org.selfstream.lume-books',
    friendAccessSummary: 'Sim — catálogo consultável e leitura compartilhada na porta 8500.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Linux', 'Homelab'],
    repoName: 'biblioteca',
    repoUrl: `${GITHUB_ORG}/biblioteca`,
    features: [
      {
        title: 'Leitor EPUB & Cópias Offline',
        description:
          'Leia direto no navegador ou no celular com cache offline completo, tipografia editorial configurável e estado sincronizado.',
      },
      {
        title: 'Audiobooks sob demanda (Kokoro TTS)',
        description:
          'Converte capítulos de EPUB em áudio natural no homelab usando Kokoro TTS sem custos por caractere.',
      },
      {
        title: 'Notas e Progresso Atômicos',
        description:
          'Status de leitura, avaliações e anotações gravados de forma atômica no servidor com exportação completa em JSON.',
      },
      {
        title: 'Compatível com KOReader & OPDS',
        description:
          'Sincronize sua estante privada com leitores e-ink (Kindle/Kobo rodando KOReader) pela rede local ou tailnet.',
      },
    ],
    dependencies: ['tailscale', 'caddy', 'docker', 'kokoro', 'koreader', 'sqlite'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'ghcr.io/barretodiego/biblioteca' },
      { channel: 'App Store', status: 'em-preparacao', note: 'Web PWA instalável + wrapper iOS' },
      { channel: 'Google Play', status: 'em-preparacao', note: 'Web PWA + integração KOReader no Android' },
      { channel: 'F-Droid', status: 'beta', note: 'Compatível com KOReader (F-Droid) via OPDS' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'Acesso desktop pela Web PWA' },
    ],
    integrations: [
      {
        targetSlug: 'folio',
        label: 'Artigos em EPUB',
        description: 'Recebe ensaios e artigos longos empacotados em EPUB pelo Folio direto na fila de leitura.',
      },
      {
        targetSlug: 'matine',
        label: 'Adaptações literárias',
        description: 'Conecta obras literárias às adaptações cinematográficas presentes no Matinê.',
      },
      {
        targetSlug: 'nota-bene',
        label: 'Notas de leitura',
        description: 'Exporta citações e fichamentos para o cofre Markdown do Nota Bene.',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8500 http://127.0.0.1:4500',
    caddySnippet: `homelab.mesh.seudominio.com:8500 {\n  reverse_proxy 127.0.0.1:4500\n}`,
    capabilities: ['epub-reader', 'kokoro-audiobooks', 'reading-sync', 'opds'],
  },
  {
    slug: 'dita',
    order: 6,
    name: 'Dita Keyboard',
    tagline: 'Teclado Android com ditado por voz, reescrita, figurinhas e clipboard da rede.',
    shortDescription:
      'Teclado completo (deslizar, emojis, figurinhas WebP) com transcrição em pt-BR + termos técnicos, reescrita via Ollama/LLMs e área de transferência sincronizada.',
    longDescription:
      'O Dita Keyboard nasceu como o laboratório do protocolo de Pareamento da suite. Ele une um teclado Android completo (Kotlin + Jetpack Compose, aprendizado local no aparelho, proteção rígida em campos de senha e integração inline com Bitwarden) a um relay leve em Node/TypeScript (rodando no homelab ou no Dita Desktop em Tauri) que transcreve áudio em memória com modelos locais (transcribe.cpp / Qwen3-ASR) ou suas contas existentes, cria figurinhas animadas de WhatsApp via FFmpeg e sincroniza a área de transferência entre celular, Mac e Linux.',
    replaces: 'Gboard / SwiftKey / Clipboard na nuvem',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8460',
    primaryPort: 8460,
    localEndpoint: '127.0.0.1:3140',
    ports: [
      {
        tailnetPort: '8460',
        localPort: '127.0.0.1:3140',
        service: 'voice-relay (ditado, reescrita, figurinhas, busca e clipboard)',
        friendAccess: 'Opcional (token individual por aparelho)',
      },
    ],
    scheme: 'dita://',
    bundleId: 'org.selfstream.dita',
    friendAccessSummary: 'Opcional — cada aparelho recebe token próprio revogável na porta 8460.',
    platforms: ['Android', 'macOS', 'Linux', 'Windows', 'Homelab'],
    repoName: 'dita',
    repoUrl: `${GITHUB_ORG}/dita`,
    features: [
      {
        title: 'Ditado híbrido (Local Vulkan + Contas)',
        description:
          'Áudio processado em memória sem gravação em disco. Suporta transcrição 100% local no homelab (Qwen3-ASR) ou via relay com dicionário personalizado pt-BR + inglês técnico.',
      },
      {
        title: 'Área de Transferência da Rede',
        description:
          'Sincronize texto entre Android, macOS, Linux (inclusive CLI dita-clip em Raspberry Pi) ignorando automaticamente itens marcados como sensíveis.',
      },
      {
        title: 'Reescrita & Criador de Figurinhas',
        description:
          'Ajuste o tom de mensagens (Profissional, Casual, Direto, Gentil) com Ollama local e converta fotos/vídeos em figurinhas WebP do WhatsApp direto do teclado.',
      },
      {
        title: 'Privacidade estrita em senhas',
        description:
          'Campos de senha/PIN desligam ditado, sugestões e histórico automaticamente, mantendo preenchimento inline seguro com Bitwarden.',
      },
    ],
    dependencies: ['tailscale', 'caddy', 'tauri', 'ffmpeg', 'yt-dlp', 'ollama', 'transcribe-cpp'],
    distribution: [
      { channel: 'Google Play', status: 'em-preparacao', note: 'Build público limpo (sem credenciais hardcoded)' },
      { channel: 'F-Droid', status: 'disponivel', note: 'APK assinado via GitHub Releases / Obtainium' },
      { channel: 'Homebrew', status: 'beta', note: 'Dita Desktop (Tauri .dmg/.deb) + CLI dita-clip' },
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'voice-relay em Node 22+ ou serviço systemd' },
      { channel: 'App Store', status: 'nao-aplicavel', note: 'Teclado nativo Android (macOS/Linux via Dita Desktop)' },
    ],
    integrations: [
      {
        targetSlug: 'nota-bene',
        label: 'Captura rápida por voz',
        description: 'Envia texto ditado para /v1/capture/voice do Nota Bene extraindo tarefas, prazos e #tags.',
      },
      {
        targetSlug: 'revela-photos',
        label: 'Figurinhas a partir de fotos',
        description: 'Recebe mídia do Revela Photos em /v1/sticker para gerar figurinhas estáticas ou animadas.',
      },
      {
        targetSlug: 'vitrola',
        label: 'Atalho de busca',
        description: 'Busca rápida de músicas, livros e filmes da suite sem sair do campo de texto.',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8460 http://127.0.0.1:3140',
    caddySnippet: `homelab.mesh.seudominio.com:8460 {\n  reverse_proxy 127.0.0.1:3140\n}`,
    capabilities: ['voice-transcribe', 'rewrite', 'stickers-webp', 'network-clipboard'],
  },
  {
    slug: 'bau-drive',
    order: 7,
    name: 'Baú Drive',
    tagline: 'Drive privado e gestão de documentos com OCR automático e busca FTS5.',
    shortDescription:
      'Substitua Google Drive e Paperless-ngx em um único serviço: arquivos deduplicados por SHA-256, OCR via Tesseract e busca instantânea.',
    longDescription:
      'O Baú Drive reúne armazenamento privado de arquivos sob demanda e arquivo digital inteligente de documentos. Notas fiscais, contratos, recibos e PDFs digitalizados passam automaticamente pelo Tesseract OCR, recebem extração de datas e tags e ficam pesquisáveis em milissegundos via SQLite FTS5 — com redundância opcional cifrada via rclone.',
    replaces: 'Google Drive / Dropbox / Paperless-ngx',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8520–8522',
    primaryPort: 8520,
    localEndpoint: '127.0.0.1:4520',
    ports: [
      {
        tailnetPort: '8520',
        localPort: '127.0.0.1:4520',
        service: 'Baú Drive Hub (API + Web PWA + Pareamento + Busca FTS5)',
        friendAccess: 'Sim (pastas e links compartilhados com escopo)',
      },
      {
        tailnetPort: '8521',
        localPort: '127.0.0.1:4521',
        service: 'Worker de OCR (Tesseract / PDF text)',
        friendAccess: 'Não (interno)',
      },
      {
        tailnetPort: '8522',
        localPort: '127.0.0.1:4522',
        service: 'Worker de Redundância rclone (Google Drive / S3)',
        friendAccess: 'Não (somente dono)',
      },
    ],
    scheme: 'bau-drive://',
    bundleId: 'org.selfstream.bau-drive',
    friendAccessSummary: 'Sim — pastas específicas ou links temporários com senha na porta 8520.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Linux', 'Homelab'],
    repoName: 'arquivoteca',
    repoUrl: `${GITHUB_ORG}/arquivoteca`,
    features: [
      {
        title: 'Armazenamento deduplicado & versionado',
        description:
          'Arquivos organizados no homelab com deduplicação por SHA-256, histórico de versões e acesso sob demanda sem lotar o SSD local.',
      },
      {
        title: 'OCR Automático + Busca FTS5',
        description:
          'Digitalize recibos, exames ou contratos pelo celular; o Tesseract OCR extrai o texto completo para busca instantânea em SQLite FTS5.',
      },
      {
        title: 'Pastas compartilhadas e links temporários',
        description:
          'Compartilhe pastas de projetos com amigos na tailnet ou gere links com expiração e senha sem expor seu servidor.',
      },
      {
        title: 'Backup secundário cifrado (rclone)',
        description:
          'Replica automaticamente pastas críticas para S3, Backblaze B2 ou Google Drive com criptografia ponta a ponta via rclone.',
      },
    ],
    dependencies: ['tailscale', 'caddy', 'docker', 'tesseract', 'rclone', 'sqlite', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'ghcr.io/barretodiego/arquivoteca (com Tesseract pt-BR/en)' },
      { channel: 'App Store', status: 'em-preparacao', note: 'Cliente mobile com scanner de documentos' },
      { channel: 'Google Play', status: 'em-preparacao', note: 'Cliente Android + envio direto via menu Compartilhar' },
      { channel: 'F-Droid', status: 'beta', note: 'APK livre via GitHub Releases' },
      { channel: 'Homebrew', status: 'em-preparacao', note: 'CLI de sincronização de pastas' },
    ],
    integrations: [
      {
        targetSlug: 'nota-bene',
        label: 'Anexos permanentes',
        description: 'Vincula PDFs e contratos indexados no Baú Drive diretamente a notas do Nota Bene.',
      },
      {
        targetSlug: 'engine-room',
        label: 'Saúde de storage',
        description: 'Reporta volume ocupado e fila de jobs rclone no painel de infraestrutura do Engine Room.',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8520 http://127.0.0.1:4520',
    caddySnippet: `homelab.mesh.seudominio.com:8520 {\n  reverse_proxy 127.0.0.1:4520\n}`,
    capabilities: ['file-drive', 'ocr-tesseract', 'fts5-search', 'rclone-redundancy'],
  },
  {
    slug: 'nota-bene',
    order: 8,
    name: 'Nota Bene',
    tagline: 'Notas Markdown local-first, tarefas, captura por voz e busca semântica no Ollama.',
    shortDescription:
      'Cofre aberto de arquivos .md com [[wikilinks]], sync delta em tempo real (SSE), integração nativa com o Dita Keyboard e Q&A privado via Ollama.',
    longDescription:
      'O Nota Bene une a simplicidade duradoura de arquivos Markdown em disco com sincronização multi-dispositivo em tempo real (SSE + controle otimista de versão com preservação de conflitos). Ele aceita capturas rápidas por voz vindas do Dita Keyboard — extraindo automaticamente tarefas e datas — e combina busca léxica SQLite FTS5 com embeddings e respostas privadas executadas localmente no Ollama.',
    replaces: 'Notion / Obsidian Sync / Apple Notes / Todoist',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8530',
    primaryPort: 8530,
    localEndpoint: '127.0.0.1:4530',
    ports: [
      {
        tailnetPort: '8530',
        localPort: '127.0.0.1:4530',
        service: 'Nota Bene Server (API + Vault Markdown + FTS5 + SSE + Web PWA)',
        friendAccess: 'Sim (notas e cadernos compartilhados read/write)',
      },
    ],
    scheme: 'nota-bene://',
    bundleId: 'org.selfstream.nota-bene',
    friendAccessSummary: 'Sim — compartilhamento granular por nota ou caderno (leitura ou edição) na porta 8530.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Linux', 'Homelab'],
    repoName: 'caderno',
    repoUrl: `${GITHUB_ORG}/caderno`,
    features: [
      {
        title: 'Cofre Markdown Aberto (Zero Lock-in)',
        description:
          'Suas notas são arquivos .md legíveis em qualquer editor, com suporte a [[backlinks]] bidirecionais, #tags, cadernos e checklists com prazos.',
      },
      {
        title: 'Sync Delta + SSE + Zero Perda de Conflitos',
        description:
          'Sincronização incremental com controle otimista (baseVersion) que preserva cópias de conflito e propaga edições instantaneamente via Server-Sent Events.',
      },
      {
        title: 'Captura por Voz via Dita Keyboard',
        description:
          'Recebe ditados em /v1/capture/voice, identifica tarefas (- [ ]), prazos ("hoje", "amanhã") e #tags direto na Caixa de Entrada.',
      },
      {
        title: 'Busca Híbrida & Q&A Privado (Ollama)',
        description:
          'Combina FTS5 com embeddings locais (nomic-embed-text) e perguntas sobre suas notas (llama3.2) no Ollama, degradando graciosamente para FTS5 sem GPU.',
      },
    ],
    dependencies: ['tailscale', 'caddy', 'docker', 'ollama', 'sqlite', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'ghcr.io/barretodiego/caderno + unit systemd pronta' },
      { channel: 'App Store', status: 'em-preparacao', note: 'App Expo offline-first com DEMO_MODE' },
      { channel: 'Google Play', status: 'em-preparacao', note: 'Editor Markdown + widgets de tarefas' },
      { channel: 'F-Droid', status: 'beta', note: 'APK livre via GitHub Releases' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'Web PWA editorial (modos Papel e Tinta)' },
    ],
    integrations: [
      {
        targetSlug: 'dita',
        label: 'Entrada por voz',
        description: 'Transforma pensamentos ditados no celular em notas estruturadas e tarefas na Caixa de Entrada.',
      },
      {
        targetSlug: 'almanaque',
        label: 'Prazos no calendário',
        description: 'Sincroniza tarefas com data limite para o calendário CalDAV do Almanaque.',
      },
      {
        targetSlug: 'folio',
        label: 'Destaques de leitura',
        description: 'Importa grifos e anotações de artigos salvos no Folio como notas Markdown.',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8530 http://127.0.0.1:4530',
    caddySnippet: `homelab.mesh.seudominio.com:8530 {\n  reverse_proxy 127.0.0.1:4530\n}`,
    capabilities: ['markdown-vault', 'delta-sync-sse', 'voice-capture', 'ollama-semantic-search'],
  },
  {
    slug: 'folio',
    order: 9,
    name: 'Folio',
    tagline: 'Read-it-Later, RSS, newsletters e vídeos offline com yt-dlp.',
    shortDescription:
      'Leia artigos sem algoritmo, arquive páginas permanentemente com imagens, assine RSS/newsletters e baixe vídeos sob demanda no homelab.',
    longDescription:
      'O Folio é sua sala de leitura tranquila contra o excesso de ruído da web. Salve artigos de qualquer navegador (limpos com Mozilla Readability e arquivados permanentemente no homelab), acompanhe feeds RSS/Atom e newsletters sem rastreadores e baixe vídeos do YouTube ou conferências via yt-dlp para assistir offline sem anúncios — com pontes diretas para enviar textos longos ao Lume Books e documentários ao Matinê.',
    replaces: 'Pocket / Instapaper / Readwise Reader / Feedly',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8540–8542',
    primaryPort: 8540,
    localEndpoint: '127.0.0.1:4540',
    ports: [
      {
        tailnetPort: '8540',
        localPort: '127.0.0.1:4540',
        service: 'Folio Hub (API + Web PWA + Leitor + Feeds RSS)',
        friendAccess: 'Sim (coleções e listas de leitura compartilhadas)',
      },
      {
        tailnetPort: '8541–8542',
        localPort: '127.0.0.1:4541–4542',
        service: 'Worker yt-dlp / Arquivador HTML + Exportador EPUB',
        friendAccess: 'Não (interno)',
      },
    ],
    scheme: 'folio://',
    bundleId: 'org.selfstream.folio',
    friendAccessSummary: 'Sim — compartilhe coleções temáticas de artigos e vídeos na porta 8540.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Linux', 'Homelab'],
    repoName: 'hemeroteca',
    repoUrl: `${GITHUB_ORG}/hemeroteca`,
    features: [
      {
        title: 'Arquivamento Permanente de Artigos',
        description:
          'Extrai o conteúdo editorial via Mozilla Readability e salva HTML + imagens localmente no homelab para nunca perder textos por link rot.',
      },
      {
        title: 'Feeds RSS, Atom e Newsletters',
        description:
          'Consolide blogs, jornais independentes e newsletters em uma caixa de leitura cronológica sem algoritmo.',
      },
      {
        title: 'Vídeos Offline via yt-dlp',
        description:
          'Baixa palestras, aulas e vídeos longos no homelab via yt-dlp + FFmpeg para assistir offline em qualquer aparelho sem distrações.',
      },
      {
        title: 'Pontes para Lume Books e Matinê',
        description:
          'Empacota artigos longos em EPUB direto para o Lume Books e envia documentários salvos para o Matinê.',
      },
    ],
    dependencies: ['tailscale', 'caddy', 'docker', 'yt-dlp', 'ffmpeg', 'readability', 'sqlite', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'ghcr.io/barretodiego/hemeroteca (com yt-dlp e FFmpeg)' },
      { channel: 'App Store', status: 'em-preparacao', note: 'App Expo com Share Sheet para salvar links' },
      { channel: 'Google Play', status: 'em-preparacao', note: 'Leitura offline + fila de vídeos' },
      { channel: 'F-Droid', status: 'beta', note: 'APK livre via GitHub Releases' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'Web PWA + bookmarklet universal' },
    ],
    integrations: [
      {
        targetSlug: 'lume-books',
        label: 'Exportar como EPUB',
        description: 'Converte ensaios e séries de artigos em EPUB formatado direto na estante do Lume Books.',
      },
      {
        targetSlug: 'matine',
        label: 'Enviar vídeo longo',
        description: 'Move documentários e conferências baixados via yt-dlp para a curadoria do Matinê.',
      },
      {
        targetSlug: 'nota-bene',
        label: 'Salvar grifos',
        description: 'Envia trechos destacados e resumos para notas Markdown no Nota Bene.',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8540 http://127.0.0.1:4540',
    caddySnippet: `homelab.mesh.seudominio.com:8540 {\n  reverse_proxy 127.0.0.1:4540\n}`,
    capabilities: ['read-it-later', 'rss-feeds', 'ytdlp-offline', 'epub-export'],
  },
  {
    slug: 'almanaque',
    order: 10,
    name: 'Almanaque',
    tagline: 'Calendário e Contatos privados com CalDAV e CardDAV nativos.',
    shortDescription:
      'Sincronize eventos e contatos direto com os apps nativos de iOS, macOS e Android (DAVx⁵), além de Web PWA moderna e agendas familiares.',
    longDescription:
      'O Almanaque substitui Google Calendar e Google Contacts preservando 100% de compatibilidade com padrões abertos (CalDAV RFC 4791, CardDAV RFC 6352 e recorrências iCalendar RFC 5545). Conecte seu iPhone e Mac nativamente sem instalar nada extra, use DAVx⁵ ou o app Expo no Android, compartilhe calendários familiares pela Tailscale e integre prazos vindos do Nota Bene.',
    replaces: 'Google Calendar / Google Contacts / iCloud',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8550–8552',
    primaryPort: 8550,
    localEndpoint: '127.0.0.1:4550',
    ports: [
      {
        tailnetPort: '8550',
        localPort: '127.0.0.1:4550',
        service: 'Almanaque Hub (CalDAV / CardDAV + Web PWA + Pareamento)',
        friendAccess: 'Sim (calendários compartilhados leitura/edição)',
      },
      {
        tailnetPort: '8551–8552',
        localPort: '127.0.0.1:4551–4552',
        service: 'Worker de lembretes, convites .ics e sincronização com Nota Bene',
        friendAccess: 'Não (interno)',
      },
    ],
    scheme: 'almanaque://',
    bundleId: 'org.selfstream.almanaque',
    friendAccessSummary: 'Sim — calendários compartilhados com família e amigos (leitura ou edição) na porta 8550.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Linux', 'Homelab'],
    repoName: 'agenda',
    repoUrl: `${GITHUB_ORG}/agenda`,
    features: [
      {
        title: 'CalDAV & CardDAV 100% Padrão',
        description:
          'Funciona direto no Calendário e Contatos nativos do macOS/iOS, no Thunderbird e no Android via DAVx⁵ — sem lock-in proprietário.',
      },
      {
        title: 'Agendas Familiares e Compartilhadas',
        description:
          'Compartilhe agendas de casa, viagens ou projetos com permissões granulares de leitura ou edição pela tailnet.',
      },
      {
        title: 'Recorrências RFC 5545 & Convites .ics',
        description:
          'Suporte completo a eventos recorrentes, fusos horários, lembretes locais no homelab e importação/exportação de convites .ics.',
      },
      {
        title: 'Integração com Tarefas do Nota Bene',
        description:
          'Exibe prazos e checklists datados do Nota Bene lado a lado com seus compromissos do dia.',
      },
    ],
    dependencies: ['tailscale', 'caddy', 'docker', 'davx5', 'sqlite', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'ghcr.io/barretodiego/agenda' },
      { channel: 'App Store', status: 'em-preparacao', note: 'CalDAV/CardDAV nativo no iOS + app Expo' },
      { channel: 'Google Play', status: 'em-preparacao', note: 'App Expo + suporte oficial a DAVx⁵' },
      { channel: 'F-Droid', status: 'disponivel', note: 'Integração nativa com DAVx⁵ (open source no F-Droid)' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'Sincronização nativa com Apple Calendar/Contacts + Web PWA' },
    ],
    integrations: [
      {
        targetSlug: 'nota-bene',
        label: 'Tarefas com prazo',
        description: 'Reflete tarefas datadas do Nota Bene no calendário diário sem duplicar lançamentos.',
      },
      {
        targetSlug: 'lobby',
        label: 'Agendas de grupo',
        description: 'Provisiona acesso de família e amigos usando os grupos definidos no Lobby.',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8550 http://127.0.0.1:4550',
    caddySnippet: `homelab.mesh.seudominio.com:8550 {\n  reverse_proxy 127.0.0.1:4550\n}`,
    capabilities: ['caldav', 'carddav', 'shared-calendars', 'ics-invites'],
  },
  {
    slug: 'engine-room',
    order: 11,
    name: 'Engine Room',
    tagline: 'Gestão de nós, disco, limpeza profunda e Wake-on-LAN.',
    shortDescription:
      'Painel operacional e agente leve em Rust para monitorar nós da tailnet (Mac, servidor Linux, Raspberry Pi, celular), limpar caches e acordar máquinas.',
    longDescription:
      'O Engine Room oferece visibilidade e controle sobre toda a infraestrutura física onde a suite roda. Um agente leve em Rust coleta métricas de disco, temperatura, serviços systemd/Docker e saúde dos endpoints /.well-known/suite-service.json de cada nó da tailnet, permitindo executar rotinas seguras de limpeza profunda, backups e Wake-on-LAN sob demanda.',
    replaces: 'Portainer pesado / Cockpits fragmentados / Scripts SSH manuais',
    category: 'nucleo-infra',
    categoryLabel: 'Hub & Infraestrutura',
    tailnetPorts: 'Infra / Agente',
    primaryPort: null,
    localEndpoint: 'Agente Rust na tailnet (somente dono)',
    ports: [
      {
        tailnetPort: 'Agente interno',
        localPort: '127.0.0.1 / Tailnet ACL',
        service: 'Agente Rust de telemetria, serviços systemd/Docker, limpeza e WoL',
        friendAccess: 'Não (estritamente administrativo)',
      },
    ],
    scheme: 'engine-room://',
    bundleId: 'org.selfstream.engine-room',
    friendAccessSummary: 'Não — ferramenta administrativa exclusiva do proprietário dos nós.',
    platforms: ['Web PWA', 'macOS', 'Linux', 'Homelab'],
    repoName: 'homelab',
    repoUrl: `${GITHUB_ORG}/homelab`,
    features: [
      {
        title: 'Inventário de Nós da Tailnet',
        description:
          'Acompanhe servidor principal, Raspberry Pi, notebooks e dispositivos móveis em um único painel com latência e estado online/offline.',
      },
      {
        title: 'Telemetria de Disco por Aplicativo',
        description:
          'Mostra exatamente quanto cada app da suite (Revela Photos, Matinê, Vitrola, Baú Drive) ocupa e dispara alertas antes de novos backups.',
      },
      {
        title: 'Limpeza Profunda Segura',
        description:
          'Identifica caches órfãos de transcodificação, imagens Docker não utilizadas e arquivos temporários com prévia antes da remoção.',
      },
      {
        title: 'Wake-on-LAN & Saúde de Serviços',
        description:
          'Acorde estações ou servidores secundários remotamente via nó sempre ativo (como um Raspberry Pi) e reinicie unidades systemd/Docker com segurança.',
      },
    ],
    dependencies: ['tailscale', 'headscale', 'docker', 'tauri', 'rclone'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'disponivel', note: 'Painel + binários estáticos Rust (linux/amd64, linux/arm64)' },
      { channel: 'Homebrew', status: 'beta', note: 'CLI e agente macOS via tap oficial' },
      { channel: 'App Store', status: 'nao-aplicavel', note: 'Painel web responsivo + desktop' },
      { channel: 'Google Play', status: 'nao-aplicavel', note: 'Acesso mobile via Web PWA na tailnet' },
      { channel: 'F-Droid', status: 'nao-aplicavel', note: 'Ferramenta de servidor e desktop' },
    ],
    integrations: [
      {
        targetSlug: 'lobby',
        label: 'Saúde unificada',
        description: 'Alimenta o painel de status de serviços descobertos no Lobby.',
      },
      {
        targetSlug: 'revela-photos',
        label: 'Guarda de armazenamento',
        description: 'Monitora espaço em disco e fila de redundância de fotos antes de liberar arquivos no celular.',
      },
      {
        targetSlug: 'bau-drive',
        label: 'Monitor de storage',
        description: 'Acompanha uso de disco e jobs rclone de redundância do Baú Drive.',
      },
    ],
    tailscaleServeCmd:
      '# O agente Engine Room opera apenas sob ACL do dono na tailnet (sem exposição a amigos)',
    caddySnippet: `# Acesso administrativo restrito à malha privada do dono\nhomelab.mesh.seudominio.com:8515 {\n  reverse_proxy 127.0.0.1:4515\n}`,
    capabilities: ['node-telemetry', 'disk-cleanup', 'wake-on-lan', 'service-health'],
  },
  {
    slug: 'enxame',
    order: 12,
    name: 'Enxame',
    tagline: 'Torrents e downloads distribuídos pelos nós da sua malha.',
    shortDescription:
      'Cliente de torrent e gerenciador de downloads: um controlador delega o trabalho a agentes nos seus nós e entrega o arquivo na pasta certa, em outro nó ou direto na caixa de entrada dos apps.',
    longDescription:
      `O Enxame é o gerenciador de downloads distribuído do ${BRAND.name}. Um controlador (enxame-server) recebe o link, o arquivo .torrent ou o magnet que você fornece e delega o trabalho a agentes (enxame-node) espalhados pela malha: homelab, Raspberry Pi, Mac. Cada download passa por verificação SHA-256, mostra progresso em tempo real e é entregue conforme regras de destino: pasta local, outro nó, compartilhamento de rede ou a caixa de entrada do Vitrola, do Matinê, do Lume Books e do Baú Drive. Não há busca em indexadores nem em trackers públicos: você traz a fonte.`,
    replaces: 'qBittorrent / Transmission / Aria2 com painel manual',
    category: 'nucleo-infra',
    categoryLabel: 'Hub & Infraestrutura',
    tailnetPorts: '8640–8642',
    primaryPort: 8640,
    localEndpoint: '127.0.0.1:4640 (controlador) / 4641 (agente)',
    ports: [
      {
        tailnetPort: '8640',
        localPort: '127.0.0.1:4640',
        service: 'Controlador Enxame (fila, regras de destino, API + SSE, Web PWA, Pareamento)',
        friendAccess: 'Não (somente o dono)',
      },
      {
        tailnetPort: '8641',
        localPort: '127.0.0.1:4641',
        service: 'Agente Enxame por nó (aceita apenas o controlador pareado)',
        friendAccess: 'Não (somente o dono)',
      },
    ],
    scheme: 'enxame://',
    bundleId: 'org.selfstream.enxame',
    friendAccessSummary: 'Não — o Enxame move arquivos entre os seus nós e fica restrito ao dono.',
    platforms: ['Web PWA', 'Linux', 'macOS', 'Homelab'],
    repoName: 'enxame',
    repoUrl: `${GITHUB_ORG}/enxame`,
    features: [
      {
        title: 'Controlador e agentes na malha',
        description:
          'Um painel único delega cada download ao nó mais adequado, seja o homelab, um Raspberry Pi ou o Mac, e acompanha o progresso por SSE.',
      },
      {
        title: 'Motor nativo leve, com aria2 opcional',
        description:
          'HTTP/HTTPS com retomada, BitTorrent (BEP 3) e WebSeed em Go, só com a biblioteca padrão. Para DHT, uTP e Metalink, ative o aria2 como motor.',
      },
      {
        title: 'Entrega nas pastas dos apps',
        description:
          'Regras de destino levam o arquivo para uma pasta local, outro nó, um compartilhamento de rede ou a caixa de entrada do Vitrola, do Matinê, do Lume Books e do Baú Drive.',
      },
      {
        title: 'Sem indexadores, com verificação',
        description:
          'Você fornece a URL, o .torrent ou o magnet. Nada de busca em trackers públicos, e cada arquivo é conferido por SHA-256 antes de ser entregue.',
      },
    ],
    dependencies: ['tailscale', 'headscale', 'docker', 'yt-dlp', 'rclone'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'em-preparacao', note: 'Controlador e agente estáticos em Go (linux/amd64, linux/arm64)' },
      { channel: 'Homebrew', status: 'em-preparacao', note: 'Binários enxame-server e enxame-node via tap oficial' },
      { channel: 'App Store', status: 'nao-aplicavel', note: 'Painel web responsivo; sem app nativo' },
      { channel: 'Google Play', status: 'nao-aplicavel', note: 'Acesso mobile via Web PWA na malha' },
      { channel: 'F-Droid', status: 'nao-aplicavel', note: 'Ferramenta de servidor e desktop' },
    ],
    integrations: [
      {
        targetSlug: 'vitrola',
        label: 'Entrega de música',
        description: 'Deposita discografias e álbuns concluídos na caixa de entrada de importação do Vitrola.',
      },
      {
        targetSlug: 'matine',
        label: 'Entrega de filmes',
        description: 'Envia filmes e documentários baixados para a caixa de entrada de curadoria do Matinê.',
      },
      {
        targetSlug: 'lume-books',
        label: 'Entrega de livros',
        description: 'Leva EPUBs e audiobooks concluídos para a caixa de entrada do Lume Books.',
      },
      {
        targetSlug: 'bau-drive',
        label: 'Entrega de arquivos',
        description: 'Guarda documentos e arquivos gerais no Baú Drive, com deduplicação por SHA-256.',
      },
      {
        targetSlug: 'lobby',
        label: 'Pareamento e descoberta',
        description: 'Aparece no Lobby como serviço da malha e herda o Pareamento único do controlador e dos agentes.',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8640 http://127.0.0.1:4640',
    caddySnippet: `homelab.mesh.seudominio.com:8640 {\n  reverse_proxy 127.0.0.1:4640\n}`,
    capabilities: ['distributed-downloads', 'bittorrent-engine', 'inbox-routing', 'sha256-verify'],
  },
];

export function getAppBySlug(slug: string): SuiteApp | undefined {
  return SUITE_APPS.find((a) => a.slug === slug);
}

export const APP_CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'nucleo-infra', label: 'Hub & Infraestrutura' },
  { id: 'midia', label: 'Mídia & Cultura' },
  { id: 'produtividade', label: 'Produtividade & Conhecimento' },
] as const;
