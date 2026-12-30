import { SUITE_APPS, type AppCategory, type AppIntegration, type SuiteApp } from '../data/apps';
import type { UiIconName } from '../data/icons';
import screenshotIndex from '../data/screenshots.json';

export interface ScreenshotVariant {
  file: string;
  width: number;
  height: number;
}

export interface Screenshot {
  file: string;
  feature: string;
  platform: string;
  alt: string;
  caption: string;
  variants: ScreenshotVariant[];
  /**
   * Nomes antigos que aparecem na imagem (ex.: "Discoteca"). Marca a captura para
   * substituição: ela fica na galeria com aviso, mas nunca vira capa nem destaque.
   */
  legacyName?: string;
}

const SCREENSHOTS = screenshotIndex as Record<string, Screenshot[]>;

export function screenshotsFor(slug: string): Screenshot[] {
  return SCREENSHOTS[slug] ?? [];
}

const isLandscape = (shot: Screenshot) => {
  const largest = shot.variants.at(-1);
  return largest ? largest.width > largest.height : false;
};

/**
 * Captura de vitrine (herói da home e destaques): paisagem e sem nome antigo.
 * Sem candidata, não há vitrine; nunca cai para uma captura marcada.
 */
export function showcaseFor(slug: string): Screenshot | undefined {
  return screenshotsFor(slug).find((shot) => !shot.legacyName && isLandscape(shot));
}

/**
 * Capa da ficha do app: prefere a vitrine; enquanto todas as capturas do app
 * estiverem marcadas, usa a primeira em paisagem (a galeria avisa da troca).
 */
export function coverFor(slug: string): Screenshot | undefined {
  const list = screenshotsFor(slug);
  return showcaseFor(slug) ?? list.find(isLandscape) ?? list[0];
}

/**
 * Número de chamada da ficha: a porta Tailnet principal do app.
 * Apps sem porta própria (agente) usam a última palavra do registro.
 */
export function callNumber(app: SuiteApp): string {
  if (app.primaryPort) return String(app.primaryPort);
  return app.tailnetPorts.split(/[\s/]+/).filter(Boolean).at(-1) ?? app.tailnetPorts;
}

/** Apps ordenados como num fichário: pelo número de chamada, portas antes dos nomes. */
export function appsByCallNumber(apps: readonly SuiteApp[]): SuiteApp[] {
  return [...apps].sort((a, b) => {
    const pa = a.primaryPort ?? Number.POSITIVE_INFINITY;
    const pb = b.primaryPort ?? Number.POSITIVE_INFINITY;
    return pa - pb || a.order - b.order;
  });
}

/**
 * Pontes da ficha de um app, simétricas: além das que o app declara, entra o lado
 * de cá de toda ponte ativa que outro app declara para ele. Assim uma ponte ativa
 * aparece nas duas fichas mesmo quando só um lado a registrou nos dados.
 */
export function bridgesFor(app: SuiteApp, apps: readonly SuiteApp[] = SUITE_APPS): AppIntegration[] {
  const activeTargets = new Set(
    app.integrations.filter((intg) => intg.status === 'ativa').map((intg) => intg.targetSlug),
  );
  const inverse = apps.flatMap((other) =>
    other.slug === app.slug || activeTargets.has(other.slug)
      ? []
      : other.integrations
          .filter((intg) => intg.targetSlug === app.slug && intg.status === 'ativa')
          .map((intg) => ({
            targetSlug: other.slug,
            label: intg.label,
            description: `Ponte declarada pelo ${other.name}: ${intg.description}`,
            status: intg.status,
          })),
  );
  return [...app.integrations, ...inverse];
}

/** Cor própria de cada app (forma e ícone; nunca texto pequeno). */
export const APP_COLORS: Record<string, string> = {
  matine: '#e11d48',
  'nota-bene': '#ea580c',
  'lume-books': '#d97706',
  folio: '#a16207',
  'revela-photos': '#16a34a',
  'bau-drive': '#0d9488',
  lobby: '#2563eb',
  almanaque: '#4f46e5',
  vitrola: '#7c3aed',
  dita: '#db2777',
  'engine-room': '#475569',
  enxame: '#0891b2',
  sarau: '#9333ea',
  muro: '#f59e0b',
  esteira: '#059669',
  altspace: '#3b82f6',
  'homelab-controller': '#6366f1',
  obtura: '#b46d22',
  cadencia: '#1d4a38',
};

export function appColor(slug: string): string {
  return APP_COLORS[slug] ?? '#475569';
}

/** Prateleiras usadas nos filtros do catálogo. */
export type Shelf = 'midia' | 'conhecimento' | 'produtividade' | 'saude' | 'criacao' | 'infra';

export const SHELVES: Array<{ id: Shelf; label: string }> = [
  { id: 'midia', label: 'Mídia' },
  { id: 'conhecimento', label: 'Conhecimento' },
  { id: 'produtividade', label: 'Produtividade' },
  { id: 'saude', label: 'Saúde & Treino' },
  { id: 'criacao', label: 'Criação' },
  { id: 'infra', label: 'Infra' },
];

export const APP_SHELF: Record<string, Shelf> = {
  'revela-photos': 'midia',
  matine: 'midia',
  vitrola: 'midia',
  'lume-books': 'conhecimento',
  folio: 'conhecimento',
  'nota-bene': 'conhecimento',
  dita: 'produtividade',
  'bau-drive': 'produtividade',
  almanaque: 'produtividade',
  sarau: 'criacao',
  muro: 'criacao',
  lobby: 'infra',
  'engine-room': 'infra',
  enxame: 'infra',
  esteira: 'infra',
  altspace: 'produtividade',
  'homelab-controller': 'infra',
  obtura: 'criacao',
  cadencia: 'saude',
};

/** Uma linha que diz o que o app guarda ou faz. */
export const APP_LINES: Record<string, string> = {
  lobby: 'Pareamento único e descoberta',
  'revela-photos': 'Fotos e vídeos, com backup',
  matine: 'Filmes, mostras e sessões',
  vitrola: 'Música lossless e podcasts',
  'lume-books': 'Livros, EPUB e audiobooks',
  dita: 'Teclado com ditado por voz',
  'bau-drive': 'Arquivos, documentos e OCR',
  'nota-bene': 'Notas, tarefas e ideias',
  folio: 'Artigos, feeds e vídeos',
  almanaque: 'Calendário e contatos',
  'engine-room': 'Saúde dos nós e serviços',
  enxame: 'Torrents e downloads na malha',
  sarau: 'DJ, pads e estúdio multipista',
  muro: 'Pintura, spray 3D e vetores',
  esteira: 'CI/CD pessoal e builds locais',
  altspace: 'Spaces, janelas, Exposé e Launchpad no Mac',
  obtura: 'Câmera, revelação e escola de fotografia',
  cadencia: 'Treino, biomecânica e agenda de saúde',
  'homelab-controller': 'Cockpit macOS para Linux e Mac via SSH/RDP',
};

export const CATEGORY_META: Record<AppCategory, { label: string; drawer: string; summary: string }> = {
  midia: {
    label: 'Mídia & Cultura',
    drawer: 'Fotos, filmes, discos e livros',
    summary: 'O acervo que você coleciona: originais guardados em casa, abertos em qualquer aparelho da sua rede.',
  },
  produtividade: {
    label: 'Produtividade & Conhecimento',
    drawer: 'Papéis, notas, leituras e compromissos',
    summary: 'Documentos, anotações e agenda com busca local, OCR e sincronização entre aparelhos.',
  },
  saude: {
    label: 'Saúde & Treino',
    drawer: 'Treino, nutrição e evolução pessoal',
    summary: 'Rotinas de força e cardio, métricas corporais, prontidão e alimentação guardados na sua rede privada.',
  },
  'nucleo-infra': {
    label: 'Hub & Infraestrutura',
    drawer: 'A casa que guarda o acervo',
    summary: 'Pareamento único, descoberta dos serviços e saúde dos nós na sua rede privada.',
  },
};

export const CATEGORY_ORDER: AppCategory[] = ['midia', 'produtividade', 'saude', 'nucleo-infra'];

export const CAPABILITIES: Record<string, { label: string; icon: UiIconName }> = {
  'suite-discovery': { label: 'Descoberta dos serviços na rede', icon: 'discovery' },
  'single-pairing': { label: 'Pareamento único para a suite', icon: 'qr' },
  'friend-invites': { label: 'Convites para amigos', icon: 'mail' },
  'acl-generator': { label: 'Gera regras de acesso (Grants/ACLs)', icon: 'shield' },
  sync: { label: 'Backup automático dos aparelhos', icon: 'sync' },
  'streaming-preview': { label: 'Miniaturas e prévias leves', icon: 'layers' },
  'google-photos-redundancy': { label: 'Cópia de segurança no Google Photos', icon: 'cloud-up' },
  'friend-sharing': { label: 'Álbuns compartilhados', icon: 'friends' },
  'hls-streaming': { label: 'Streaming adaptativo HLS', icon: 'play' },
  'watch-party': { label: 'Sessões sincronizadas com amigos', icon: 'friends' },
  'editorial-curation': { label: 'Mostras e curadoria editorial', icon: 'list' },
  'cinema-notebook': { label: 'Caderno de cinema', icon: 'edit' },
  opensubsonic: { label: 'Compatível com clientes OpenSubsonic', icon: 'audio' },
  'lossless-flac': { label: 'Áudio sem perdas (FLAC)', icon: 'audio' },
  'offline-cache': { label: 'Downloads para ouvir offline', icon: 'offline' },
  'podcasts-radio': { label: 'Podcasts e rádios', icon: 'feed' },
  'epub-reader': { label: 'Leitor de EPUB', icon: 'book' },
  'kokoro-audiobooks': { label: 'Audiobooks gerados localmente', icon: 'voice' },
  'reading-sync': { label: 'Progresso de leitura sincronizado', icon: 'sync' },
  opds: { label: 'Catálogo OPDS', icon: 'list' },
  'voice-transcribe': { label: 'Ditado com transcrição local', icon: 'voice' },
  rewrite: { label: 'Reescrita de texto', icon: 'sparkle' },
  'stickers-webp': { label: 'Figurinhas WebP', icon: 'sticker' },
  'network-clipboard': { label: 'Área de transferência da rede', icon: 'clipboard' },
  'file-drive': { label: 'Drive privado de arquivos', icon: 'folder' },
  'ocr-tesseract': { label: 'OCR de documentos', icon: 'scan' },
  'fts5-search': { label: 'Busca de texto completo', icon: 'search' },
  'rclone-redundancy': { label: 'Cópia externa cifrada', icon: 'cloud-up' },
  'markdown-vault': { label: 'Notas em Markdown', icon: 'edit' },
  'delta-sync-sse': { label: 'Sincronização em tempo real', icon: 'sync' },
  'voice-capture': { label: 'Captura por voz', icon: 'voice' },
  'ollama-semantic-search': { label: 'Perguntas às notas com IA local', icon: 'sparkle' },
  'read-it-later': { label: 'Ler depois', icon: 'book' },
  'rss-feeds': { label: 'Feeds RSS e newsletters', icon: 'feed' },
  'ytdlp-offline': { label: 'Vídeos salvos offline', icon: 'offline' },
  'epub-export': { label: 'Exporta para EPUB', icon: 'book' },
  caldav: { label: 'Calendários CalDAV', icon: 'sync' },
  carddav: { label: 'Contatos CardDAV', icon: 'contacts' },
  'shared-calendars': { label: 'Agendas compartilhadas', icon: 'friends' },
  'ics-invites': { label: 'Convites .ics', icon: 'mail' },
  'node-telemetry': { label: 'Saúde dos nós', icon: 'pulse' },
  'disk-cleanup': { label: 'Limpeza de disco', icon: 'broom' },
  'wake-on-lan': { label: 'Ligar máquinas pela rede', icon: 'power' },
  'service-health': { label: 'Estado dos serviços', icon: 'server' },
  'remote-shell': { label: 'Terminal remoto autenticado', icon: 'terminal' },
  'android-inspect': { label: 'Análise de aparelhos Android', icon: 'phone' },
  'distributed-downloads': { label: 'Downloads delegados aos nós', icon: 'mesh' },
  'bittorrent-engine': { label: 'Torrent, HTTP e magnet', icon: 'cloud-up' },
  'inbox-routing': { label: 'Entrega na caixa de entrada dos apps', icon: 'folder' },
  'sha256-verify': { label: 'Verificação SHA-256', icon: 'shield' },
  'dj-decks': { label: 'Decks de DJ e análise BPM/tom', icon: 'audio' },
  'mpc-sampler': { label: 'Pads/Sampler de baixa latência', icon: 'layers' },
  'multitrack-daw': { label: 'Estúdio multipista (DAW)', icon: 'play' },
  'sound-library': { label: 'Acervo de samples e kits', icon: 'folder' },
  'spray-physics': { label: 'Spray com física de escorrido', icon: 'sparkle' },
  'vector-lettering': { label: 'Letras vetoriais e estêncil', icon: 'edit' },
  '3d-walls': { label: 'Muros em cenários 3D', icon: 'layers' },
  'muro-sync': { label: 'Sincronização de projetos .muro', icon: 'sync' },
  'git-push-ci': { label: 'CI/CD via git push HTTPS', icon: 'terminal' },
  'rootless-builds': { label: 'Builds em Docker rootless', icon: 'server' },
  'local-attestations': { label: 'Builds locais sem duplicar trabalho', icon: 'check' },
  'git-mirrors': { label: 'Espelhamento e status no GitHub', icon: 'open-source' },
  'spaces-overview': { label: 'Visão geral de Spaces e janelas', icon: 'layers' },
  'window-switcher': { label: 'Seletor de janelas e apps (⌘Tab / ⌥Tab)', icon: 'laptop' },
  'snap-tiling': { label: 'Snap, Exposé e Launchpad no macOS', icon: 'desktop' },
  'mcp-automation': { label: 'Esquema URL e servidor MCP local', icon: 'terminal' },
  'virtual-rdp': { label: 'RDP com tela virtual sem monitor físico', icon: 'desktop' },
  'hardware-smart': { label: 'Hardware, GPU, RAM, sensores e SMART', icon: 'pulse' },
  'docker-systemd': { label: 'Docker, systemd, portas e firewall', icon: 'server' },
  'lan-wol': { label: 'Orquestrador de LAN e Wake-on-LAN', icon: 'power' },
  camera2: { label: 'Controle manual Camera2 (ISO, obturador, foco e Kelvin)', icon: 'layers' },
  'raw-dng': { label: 'RAW DNG 12/16-bit e AEB', icon: 'scan' },
  'film-recipes': { label: '35 receitas de câmera e filme', icon: 'sparkle' },
  'photo-academy': { label: 'Academia e Atlas de 530 localidades', icon: 'book' },
  darkroom: { label: 'Companion Rust e Darkroom Web', icon: 'desktop' },
  'pairing-v2': { label: 'Pareamento v2 e Sync na rede privada', icon: 'qr' },
  'workout-catalog': { label: 'Guia de 57 exercícios com anatomia', icon: 'book' },
  'double-progression': { label: 'Dupla progressão e 1RM em C++20', icon: 'check' },
  'acwr-readiness': { label: 'Volume muscular e prontidão ACWR', icon: 'pulse' },
  'ics-calendar': { label: 'Feed .ics para Almanaque e calendários', icon: 'contacts' },
  'nutrition-guide': { label: 'Nutrição flexível e suplementos', icon: 'scan' },
};

export function capabilityMeta(id: string) {
  return CAPABILITIES[id] ?? { label: id, icon: 'check' as UiIconName };
}

/** Ícone de cada guia da documentação. */
export const DOC_ICONS: Record<string, UiIconName> = {
  'inicio-rapido': 'home',
  'tailscale-easy': 'mesh',
  'headscale-self-hosted': 'server',
  pareamento: 'qr',
  integracao: 'discovery',
  amigos: 'friends',
  licenca: 'open-source',
};

/**
 * Ícone de cada recurso de uma ficha de app, na mesma ordem de `features`
 * em src/data/apps.ts. Mantém o desenho ligado ao que o recurso diz.
 */
export const FEATURE_ICONS: Record<string, UiIconName[]> = {
  lobby: ['qr', 'discovery', 'friends', 'key'],
  'revela-photos': ['lock', 'layers', 'cloud-up', 'friends'],
  matine: ['list', 'play', 'friends', 'edit'],
  vitrola: ['audio', 'offline', 'folder', 'feed'],
  'lume-books': ['book', 'voice', 'sync', 'list'],
  dita: ['voice', 'clipboard', 'sticker', 'shield'],
  'bau-drive': ['folder', 'scan', 'friends', 'cloud-up'],
  'nota-bene': ['edit', 'sync', 'voice', 'sparkle'],
  folio: ['book', 'feed', 'offline', 'sync'],
  almanaque: ['contacts', 'friends', 'mail', 'list'],
  'engine-room': ['mesh', 'pulse', 'broom', 'power', 'terminal', 'phone'],
  enxame: ['mesh', 'cloud-up', 'folder', 'shield'],
  sarau: ['audio', 'layers', 'play', 'folder'],
  muro: ['sparkle', 'edit', 'layers', 'sync'],
  esteira: ['terminal', 'server', 'check', 'open-source'],
  altspace: ['layers', 'laptop', 'desktop', 'terminal'],
  'homelab-controller': ['desktop', 'pulse', 'server', 'power'],
  obtura: ['layers', 'sparkle', 'book', 'desktop', 'scan', 'phone', 'pulse', 'terminal'],
  cadencia: ['book', 'layers', 'contacts', 'mail', 'pulse', 'scan', 'qr'],
};

export function featureIcon(slug: string, index: number): UiIconName {
  return FEATURE_ICONS[slug]?.[index] ?? 'sparkle';
}
