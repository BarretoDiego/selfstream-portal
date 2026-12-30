export type AppCategory = 'nucleo-infra' | 'midia' | 'produtividade' | 'saude';

export type Platform =
  | 'Web PWA'
  | 'Android'
  | 'iOS'
  | 'macOS'
  | 'Linux'
  | 'Windows'
  | 'Homelab';

/**
 * Estado real de cada canal, conferido no repositório do app:
 * - `publicado`: há artefato publicado no canal;
 * - `pipeline`: workflow ou configuração de build pronta, ainda sem publicação;
 * - `planejado`: previsto, sem pipeline no repositório;
 * - `nao-aplicavel`: o canal não faz sentido para o app.
 */
export type DistributionStatus = 'publicado' | 'pipeline' | 'planejado' | 'nao-aplicavel';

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

/** `ativa`: a ponte existe no código; `planejada`: ainda não foi implementada. */
export type IntegrationStatus = 'ativa' | 'planejada';

export interface AppIntegration {
  targetSlug: string;
  label: string;
  description: string;
  status: IntegrationStatus;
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
  /** Esquema e identificador padrão da suite (`<slug>://`, `org.selfstream.<slug>`). */
  scheme: string;
  bundleId: string;
  /** `em-migracao`: os builds ainda usam o identificador antigo do app. */
  suiteIds: 'adotado' | 'em-migracao';
  friendAccessSummary: string;
  platforms: Platform[];
  /** Tecnologias do runtime padrão hoje (sem roadmap); o legado aparece marcado como tal. */
  stack: string[];
  /** Nome do repositório em github.com/BarretoDiego. */
  repoName: string;
  /**
   * `true` só quando o repositório está público. Enquanto for `false`, o portal não
   * publica link nem `codeRepository`/`downloadUrl` (o endereço daria 404).
   * Conferido em 2026-11-26: 10 repositórios ainda não existem e 2 são privados.
   */
  sourcePublic: boolean;
  features: Array<{ title: string; description: string }>;
  dependencies: string[];
  distribution: DistributionChannel[];
  integrations: AppIntegration[];
  tailscaleServeCmd: string;
  caddySnippet: string;
  capabilities: string[];
}

import { BRAND } from './site';

const GITHUB_ORG = 'https://github.com/BarretoDiego';

/** Endereço do código-fonte, somente quando o repositório já é público. */
export function sourceRepoUrl(app: Pick<SuiteApp, 'repoName' | 'sourcePublic'>): string | null {
  return app.sourcePublic ? `${GITHUB_ORG}/${app.repoName}` : null;
}

export interface BinaryDownloadLink {
  os: 'macOS' | 'Windows' | 'Linux' | 'Android';
  arch: string;
  label: string;
  filename: string;
  url: string;
}

const PURE_GO_SLUGS = new Set([
  'almanaque',
  'lume-books',
  'matine',
  'nota-bene',
  'vitrola',
  'enxame',
  'esteira',
  'muro',
]);

/** Apps Unix-only (processos, sinais, disco): sem executável para Windows. */
const NO_WINDOWS_BINARY_SLUGS = new Set(['dita', 'engine-room']);

export function releasesUrl(app: Pick<SuiteApp, 'repoName'>): string {
  return `${GITHUB_ORG}/${app.repoName}/releases`;
}

export function binaryDownloadLinks(app: Pick<SuiteApp, 'slug' | 'repoName' | 'sourcePublic'>): BinaryDownloadLink[] {
  if (app.slug === 'cadencia' || !app.sourcePublic) return [];
  const base = `${GITHUB_ORG}/${app.repoName}/releases/latest/download`;
  if (app.slug === 'obtura') {
    return [
      { os: 'Android', arch: 'ARM64', label: 'Android (APK ARM64)',
        filename: 'obtura-android-arm64.apk', url: `${base}/obtura-android-arm64.apk` },
      { os: 'Linux', arch: 'amd64', label: 'Linux (Companion x64)',
        filename: 'obtura-linux-amd64.tar.gz', url: `${base}/obtura-linux-amd64.tar.gz` },
      { os: 'macOS', arch: 'Apple Silicon', label: 'macOS (Obtura.app nativo)',
        filename: 'obtura-macos-arm64.dmg', url: `${base}/obtura-macos-arm64.dmg` },
      { os: 'macOS', arch: 'Apple Silicon', label: 'macOS (Companion headless)',
        filename: 'obtura-macos-arm64.tar.gz', url: `${base}/obtura-macos-arm64.tar.gz` },
    ];
  }
  if (app.slug === 'altspace') {
    return [
      {
        os: 'macOS',
        arch: 'Universal (Apple Silicon + Intel)',
        label: 'macOS (.dmg assinado)',
        filename: 'AltSpace.dmg',
        url: `${base}/AltSpace.dmg`,
      },
    ];
  }
  if (app.slug === 'homelab-controller') {
    return [
      {
        os: 'macOS',
        arch: 'Universal (Apple Silicon + Intel)',
        label: 'macOS (.dmg)',
        filename: 'homelab-controller-macos.dmg',
        url: `${base}/homelab-controller-macos.dmg`,
      },
      {
        os: 'Linux',
        arch: 'Debian / Ubuntu (.deb)',
        label: 'Linux (host .deb)',
        filename: 'homelab-host_1.4_all.deb',
        url: `${base}/homelab-host_1.4_all.deb`,
      },
    ];
  }
  const links: BinaryDownloadLink[] = [
    {
      os: 'macOS',
      arch: 'Instalador DMG (Apple Silicon)',
      label: 'macOS (.dmg)',
      filename: `${app.slug}-macos.dmg`,
      url: `${base}/${app.slug}-macos.dmg`,
    },
    {
      os: 'macOS',
      arch: 'Binário Apple Silicon (arm64)',
      label: 'macOS (CLI/Server arm64)',
      filename: `${app.slug}-macos-arm64.tar.gz`,
      url: `${base}/${app.slug}-macos-arm64.tar.gz`,
    },
    {
      os: 'Windows',
      arch: 'x64 (amd64)',
      label: 'Windows (x64)',
      filename: `${app.slug}-windows-amd64.zip`,
      url: `${base}/${app.slug}-windows-amd64.zip`,
    },
    {
      os: 'Linux',
      arch: 'x64 (amd64)',
      label: 'Linux (x64)',
      filename: `${app.slug}-linux-amd64.tar.gz`,
      url: `${base}/${app.slug}-linux-amd64.tar.gz`,
    },
  ];
  if (NO_WINDOWS_BINARY_SLUGS.has(app.slug)) {
    links.splice(links.findIndex((link) => link.os === 'Windows'), 1);
  }
  if (PURE_GO_SLUGS.has(app.slug)) {
    links.splice(2, 0, {
      os: 'macOS',
      arch: 'Intel (amd64)',
      label: 'macOS (Intel)',
      filename: `${app.slug}-macos-amd64.tar.gz`,
      url: `${base}/${app.slug}-macos-amd64.tar.gz`,
    });
    links.push({
      os: 'Linux',
      arch: 'ARM64 (Raspberry Pi)',
      label: 'Linux (ARM64)',
      filename: `${app.slug}-linux-arm64.tar.gz`,
      url: `${base}/${app.slug}-linux-arm64.tar.gz`,
    });
  }
  return links;
}

export function homebrewInstallCmd(app: Pick<SuiteApp, 'slug'>): string {
  return `brew install --cask barretodiego/tap/${app.slug}`;
}

export function terminalInstallCmd(app: Pick<SuiteApp, 'slug'>): string {
  if (app.slug === 'altspace') {
    return 'curl -fsSL https://altspace.diegobarreto.dev/install.sh | bash';
  }
  return `curl -fsSL https://selfsuite.diegobarreto.dev/install.sh | bash -s -- ${app.slug}`;
}

export const SUITE_APPS: readonly SuiteApp[] = [
  {
    slug: 'lobby',
    order: 1,
    name: 'Lobby',
    tagline: 'Pareamento único, descoberta na malha e convites para amigos.',
    shortDescription:
      'Hub central da suite: pareie uma vez por QR, encontre os serviços da sua malha e gerencie convites com escopo por app.',
    longDescription:
      `O Lobby é a porta de entrada do ${BRAND.name}. Ele lê a malha pelo tailscale status, consulta /.well-known/suite-service.json e /healthz em cada nó a cada minuto, mostra versão, latência e capacidades de cada serviço, pareia aparelhos por QR + código de 6 dígitos e gera regras prontas de Tailscale Grants, ACLs do Headscale e Caddyfile para compartilhar apps específicos com amigos.`,
    replaces: 'Homepage / Authelia / dashboards manuais',
    category: 'nucleo-infra',
    categoryLabel: 'Hub & Infraestrutura',
    tailnetPorts: '8510',
    primaryPort: 8510,
    localEndpoint: '127.0.0.1:4510',
    ports: [
      {
        tailnetPort: '8510',
        localPort: '127.0.0.1:4510',
        service: 'Lobby (descoberta, Pareamento, amigos e convites)',
        friendAccess: 'Opcional (painel restrito ao escopo do amigo)',
      },
    ],
    scheme: 'lobby://',
    bundleId: 'org.selfstream.lobby',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Opcional — mostra só os apps liberados ao convidado.',
    platforms: ['Web PWA', 'Android', 'iOS', 'Homelab'],
    // Conferido em apps/nucleo@f35ca0e: Dockerfile ENTRYPOINT /app/lobby (Go); server/src em Node fica como legado (start:legacy).
    stack: ['Servidor Go (biblioteca padrão + go-sqlite3)', 'SQLite embutido', 'Web React + Vite', 'Mobile Expo (React Native)', 'Legado: servidor Node.js + TypeScript, mantido como retorno'],
    repoName: 'lobby',
    sourcePublic: true,
    features: [
      {
        title: 'Pareamento único da suite',
        description:
          'Pareie celular ou computador por QR + código de 6 dígitos (HMAC-SHA256). O Lobby também emite pacotes de sessão assinados em Ed25519 para os outros apps verificarem.',
      },
      {
        title: 'Descoberta na malha',
        description:
          'Lê os nós pelo tailscale status, sonda /.well-known/suite-service.json e /healthz e monta o mapa de serviços com versão, latência e capacidades.',
      },
      {
        title: 'Amigos e convites com escopo',
        description:
          'Cria convites limitados por app (ou por sala) e exporta Tailscale Grants, ACLs do Headscale e um Caddyfile para o modo Full Self-Hosted.',
      },
      {
        title: 'Auditoria e revogação por aparelho',
        description:
          'Cada aparelho pareado fica guardado só como hash SHA-256, com registro de auditoria e revogação individual imediata.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'headscale', 'caddy', 'docker', 'go', 'go-sqlite3', 'sqlite', 'go-qrcode', 'react-vite', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Workflow multi-arch (amd64 e arm64) pronto; imagem ainda não publicada' },
      { channel: 'App Store', status: 'pipeline', note: 'Build EAS configurado; sem envio à loja' },
      { channel: 'Google Play', status: 'pipeline', note: 'Build EAS (AAB e APK) configurado; sem envio à loja' },
      { channel: 'F-Droid', status: 'planejado', note: 'Sem metadados de F-Droid ainda' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'Sem cliente de desktop; use a Web PWA' },
    ],
    integrations: [
      {
        targetSlug: 'enxame',
        label: 'Descoberta',
        description: 'O controlador do Enxame publica /.well-known/suite-service.json e aparece no mapa de serviços do Lobby.',
        status: 'ativa',
      },
      {
        targetSlug: 'revela-photos',
        label: 'Descoberta e convites',
        description: 'Encontra o Revela Photos na malha e gera convites de amigo restritos à porta 8480.',
        status: 'ativa',
      },
      {
        targetSlug: 'matine',
        label: 'Convites por sala',
        description: 'Encontra o Matinê na malha e aceita convites com escopo de sala para sessões com amigos.',
        status: 'ativa',
      },
      {
        targetSlug: 'engine-room',
        label: 'Saúde dos nós',
        description: 'Cruzar a descoberta com disco e serviços reportados pelo agente do Engine Room.',
        status: 'planejada',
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
    tagline: 'Fotos e vídeos privados, com backup automático e cópia no Google Photos.',
    shortDescription:
      'Guarde os originais no homelab, navegue com miniaturas leves no celular e mantenha, se quiser, uma cópia de segurança no Google Photos.',
    longDescription:
      'O Revela Photos guarda os originais (HEIC, RAW, JPEG, MP4, MOV e Live Photos do iPhone) no seu homelab, com deduplicação por SHA-256 e leitura de EXIF/GPS. O celular envia em segundo plano, recebe miniaturas e prévias leves e pode liberar espaço depois de conferir a cópia. Uma tarefa opcional do servidor replica o acervo para o Google Photos como backup secundário.',
    replaces: 'Google Photos / iCloud Fotos',
    category: 'midia',
    categoryLabel: 'Mídia & Cultura',
    tailnetPorts: '8480',
    primaryPort: 8480,
    localEndpoint: '127.0.0.1:4880',
    ports: [
      {
        tailnetPort: '8480',
        localPort: '127.0.0.1:4880',
        service: 'Revela Photos (API, Web PWA, Pareamento, mídia e redundância no mesmo processo)',
        friendAccess: 'Sim (contas e álbuns compartilhados)',
      },
    ],
    scheme: 'revela-photos://',
    bundleId: 'org.selfstream.revela-photos',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Sim — álbuns e contas isoladas na porta 8480.',
    platforms: ['Web PWA', 'Android', 'iOS', 'Homelab'],
    // Conferido em apps/fototeca@4e648b0: server/Dockerfile CMD revela-photos (Rust, axum); o TS em server/src não é mais executado.
    stack: ['Servidor Rust (axum + Tokio)', 'SQLite embutido (rusqlite)', 'Imagens com o crate image, WebP e ThumbHash', 'Web React + Vite', 'Mobile Expo, com módulo Swift para originais do iOS'],
    repoName: 'revela-photos',
    sourcePublic: true,
    features: [
      {
        title: 'Originais intactos no homelab',
        description:
          'Guarda HEIC, RAW, JPEG, MP4, MOV e Live Photos sem recompressão, com deduplicação SHA-256 e leitura completa de EXIF e GPS.',
      },
      {
        title: 'Navegação leve e “Liberar espaço”',
        description:
          'Gera ThumbHash, miniaturas WebP, prévias de 1600 px e HLS para vídeos. Depois de conferir a cópia no servidor, o app libera espaço no celular.',
      },
      {
        title: 'Cópia de segurança no Google Photos',
        description:
          'Tarefa opcional no servidor (desligada por padrão, com modo de teste) que envia a biblioteca ao Google Photos sem depender do celular.',
      },
      {
        title: 'Álbuns compartilhados com amigos',
        description:
          'Compartilhe viagens e eventos com contas de amigos ou links com validade, sem expor o restante da biblioteca.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'docker', 'rust-axum', 'rusqlite', 'sqlite', 'image-rs', 'libheif', 'exiftool', 'ffmpeg', 'rclone', 'react-vite', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Workflow multi-arch (amd64 e arm64) pronto; imagem ainda não publicada' },
      { channel: 'App Store', status: 'pipeline', note: 'Build EAS configurado; sem envio à loja' },
      { channel: 'Google Play', status: 'pipeline', note: 'Build EAS configurado (inclui APK de teste); sem envio à loja' },
      { channel: 'F-Droid', status: 'planejado', note: 'Sem release de APK no GitHub ainda' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'No computador, use a Web PWA' },
    ],
    integrations: [
      {
        targetSlug: 'lobby',
        label: 'Convites de álbum',
        description: 'Publica /.well-known/suite-service.json e recebe convites de amigo gerados pelo Lobby.',
        status: 'ativa',
      },
      {
        targetSlug: 'dita',
        label: 'Transformar em figurinha',
        description: 'Enviar uma foto ou clipe curto ao Dita Keyboard para virar figurinha WebP.',
        status: 'planejada',
      },
      {
        targetSlug: 'engine-room',
        label: 'Alertas de disco',
        description: 'Consultar o espaço livre do homelab antes de grandes lotes de backup do celular.',
        status: 'planejada',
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
    tagline: 'Cinema privado com mostras curadas, HLS por hardware e Watch Party.',
    shortDescription:
      'Mostras temáticas, dossiês de diretores, caderno de cinema, projeção com NVENC/VAAPI e sessões sincronizadas com amigos.',
    longDescription:
      'O Matinê troca os carrosséis algorítmicos por um cineclube: mostras curadas, filmografias e dossiês de diretores e um caderno pessoal com notas e citações. Na sala de projeção do navegador, combina Direct Play com HLS por hardware (NVENC/VAAPI, com reserva em CPU), legendas e Watch Party sincronizado por WebSocket. Os apps Android e iOS cobrem catálogo, dossiês e downloads offline.',
    replaces: 'Netflix / Plex / Jellyfin',
    category: 'midia',
    categoryLabel: 'Mídia & Cultura',
    tailnetPorts: '8490',
    primaryPort: 8490,
    localEndpoint: '127.0.0.1:4990',
    ports: [
      {
        tailnetPort: '8490',
        localPort: '127.0.0.1:4990',
        service: 'Matinê (API, Web PWA, Pareamento, HLS, catalogação e Watch Party no mesmo processo)',
        friendAccess: 'Sim (perfis e salas compartilhadas)',
      },
    ],
    scheme: 'matine://',
    bundleId: 'org.selfstream.matine',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Sim — catálogo liberado e salas de Watch Party na porta 8490.',
    platforms: ['Web PWA', 'Android', 'iOS', 'Homelab'],
    // Conferido em apps/cinemateca@397183f: Dockerfile CMD matine (Go, server-go/); Node em server/src só em build:legacy e testes antigos.
    stack: ['Servidor Go (biblioteca padrão + gorilla/websocket)', 'SQLite embutido (modernc.org/sqlite)', 'Web React + Vite + hls.js', 'Mobile Expo (React Native)', 'Legado: servidor Node.js + TypeScript, fora do runtime padrão'],
    repoName: 'matine',
    sourcePublic: true,
    features: [
      {
        title: 'Programação editorial e mostras',
        description:
          'Organize ciclos temáticos, filmografias, dossiês de diretores e notas de curadoria, com metadados de MDBList, TMDb, OMDb e Wikidata.',
      },
      {
        title: 'Sala de projeção adaptativa',
        description:
          'Direct Play ou HLS por hardware (NVENC/VAAPI, com reserva em CPU), legendas com ajuste de sincronia e modo TV com navegação por teclado.',
      },
      {
        title: 'Watch Party na malha',
        description:
          'Assista em sincronia com amigos no navegador: play, pausa, busca e velocidade compartilhados, com chat e reações.',
      },
      {
        title: 'Caderno de cinema',
        description:
          'Diário de sessões, notas com minutagem, lista para ver e coleções pessoais direto na ficha de cada filme.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'docker', 'go', 'gorilla-websocket', 'modernc-sqlite', 'sqlite', 'ffmpeg', 'hls-js', 'react-vite', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Workflow multi-arch (amd64 e arm64) pronto; imagem ainda não publicada' },
      { channel: 'App Store', status: 'pipeline', note: 'Build EAS configurado; sem envio à loja' },
      { channel: 'Google Play', status: 'pipeline', note: 'Build EAS configurado; sem envio à loja' },
      { channel: 'F-Droid', status: 'planejado', note: 'Sem release de APK no GitHub ainda' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'Desktop e TV usam a Web PWA, com navegação por teclado' },
    ],
    integrations: [
      {
        targetSlug: 'folio',
        label: 'Documentários e palestras',
        description: 'Recebe na pasta de entrada os vídeos longos que o Folio baixou e enviou.',
        status: 'ativa',
      },
      {
        targetSlug: 'enxame',
        label: 'Filmes baixados',
        description: 'Recebe na pasta de entrada os filmes e documentários concluídos pelo Enxame.',
        status: 'ativa',
      },
      {
        targetSlug: 'lobby',
        label: 'Convites por sala',
        description: 'Publica /.well-known/suite-service.json e aceita convites de amigo com escopo de sala.',
        status: 'ativa',
      },
      {
        targetSlug: 'vitrola',
        label: 'Trilhas sonoras',
        description: 'A ficha já guarda a trilha sonora; abrir o álbum direto no Vitrola está planejado.',
        status: 'planejada',
      },
      {
        targetSlug: 'lume-books',
        label: 'Baseado no livro',
        description: 'A ficha já registra a obra original; abrir o livro direto no Lume Books está planejado.',
        status: 'planejada',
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
    tagline: 'Música lossless, podcasts e rádio, com modo offline.',
    shortDescription:
      'Streaming pessoal de alta fidelidade sobre o Navidrome (OpenSubsonic), com catalogação pelo Beets, curadoria e downloads offline.',
    longDescription:
      'O Vitrola combina o Navidrome (API OpenSubsonic) com uma interface própria para web, Android, iOS e macOS, pensada para quem ouve álbuns inteiros em FLAC 16/24-bit. Tem letras sincronizadas, equalizador, ReplayGain, podcasts selecionados e rádios. As portas administrativas (Lidarr, Beets, FileBrowser e importador) ficam separadas das portas usadas por ouvintes e amigos.',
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
        service: 'Navidrome (OpenSubsonic, streaming lossless)',
        friendAccess: 'Sim (conta própria)',
      },
      {
        tailnetPort: '8475',
        localPort: '127.0.0.1:8475',
        service: 'Vitrola Web (curadoria e Pareamento)',
        friendAccess: 'Opcional (somente leitura)',
      },
      {
        tailnetPort: '8471–8474',
        localPort: '8686 / 8337 / 8088 / 8474',
        service: 'Lidarr, Beets Web, FileBrowser e importador de música',
        friendAccess: 'Não (somente administração)',
      },
    ],
    scheme: 'vitrola://',
    bundleId: 'org.selfstream.vitrola',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Sim — conta própria no Navidrome (8470); as portas 8471–8474 nunca são liberadas a amigos.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Linux', 'Homelab'],
    // Conferido em apps/discoteca@26f33ea: docker-compose sobe o catálogo Go (vitrola-catalog) e o importador Go (music-importer);
    // podcasts seguem num script Python (systemd) e o server.py antigo virou legado.
    stack: ['Catálogo e importador em Go (modernc.org/sqlite)', 'Navidrome, Beets e Lidarr via Docker Compose', 'Podcasts por script Python com yt-dlp', 'Web PWA em JavaScript', 'Mobile Expo (React Native)', 'macOS nativo em SwiftUI', 'Legado: servidor Python (server.py)'],
    repoName: 'vitrola',
    sourcePublic: true,
    features: [
      {
        title: 'Streaming lossless em FLAC',
        description:
          'FLAC sem perdas em casa. No navegador, troca sozinho para Opus ou AAC em dados móveis ou no modo economia; nos apps, a escolha é sua.',
      },
      {
        title: 'Modo offline',
        description:
          'Baixe álbuns, discografias ou playlists no celular, no Mac ou no navegador para ouvir sem conexão.',
      },
      {
        title: 'Catalogação completa',
        description:
          'Beets com MusicBrainz, capas, letras e ReplayGain, sincronização com o Lidarr e importador próprio, separados das contas de ouvintes.',
      },
      {
        title: 'Podcasts e rádios',
        description:
          'Programas selecionados atualizados por RSS e yt-dlp, e rádios cadastradas no Navidrome, no mesmo player e sem anúncios inseridos.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'docker', 'navidrome', 'beets', 'lidarr', 'filebrowser', 'transmission', 'go', 'modernc-sqlite', 'sqlite', 'python', 'ffmpeg', 'yt-dlp', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'planejado', note: 'Hoje sobe por Docker Compose com as imagens oficiais; sem imagem própria' },
      { channel: 'App Store', status: 'planejado', note: 'Projeto iOS nativo pronto; sem pipeline de envio' },
      { channel: 'Google Play', status: 'planejado', note: 'Projeto Android nativo pronto; sem pipeline de envio' },
      { channel: 'F-Droid', status: 'planejado', note: 'Qualquer cliente OpenSubsonic já funciona com o servidor' },
      { channel: 'Homebrew', status: 'planejado', note: 'App macOS em SwiftUI, compilado localmente' },
    ],
    integrations: [
      {
        targetSlug: 'enxame',
        label: 'Música baixada',
        description: 'Recebe na caixa de entrada de importação os álbuns concluídos pelo Enxame.',
        status: 'ativa',
      },
      {
        targetSlug: 'matine',
        label: 'Trilhas sonoras',
        description: 'Abrir a trilha sonora a partir da ficha de um filme no Matinê.',
        status: 'planejada',
      },
      {
        targetSlug: 'dita',
        label: 'Busca pelo teclado',
        description: 'Buscar faixas e álbuns do acervo direto do Dita Keyboard; o link vitrola://search já existe.',
        status: 'planejada',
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
    tagline: 'Estante de livros, leitor EPUB, audiobooks com Kokoro e sincronia com KOReader.',
    shortDescription:
      'Estante pessoal com leitura offline de EPUB, notas, status de leitura, sincronização KOReader e narração neural local com Kokoro.',
    longDescription:
      'O Lume Books organiza livros e audiobooks num catálogo editorial. Acompanhe o status (“A baixar”, “Baixado”, “Lendo”, “Lido”), anote trechos com gravação atômica no servidor e leia offline no navegador. Os audiobooks são gerados no homelab com Kokoro, com alinhamento palavra a palavra: toque numa palavra para pular a narração até ela. Leitores e-ink sincronizam pelo KOSync e pelo catálogo OPDS.',
    replaces: 'Kindle / Audible / Goodreads',
    category: 'midia',
    categoryLabel: 'Mídia & Cultura',
    tailnetPorts: '8500',
    primaryPort: 8500,
    localEndpoint: '127.0.0.1:4318 (proxy + KOSync) / 4317 (app)',
    ports: [
      {
        tailnetPort: '8500',
        localPort: '4318',
        service: 'Proxy do Lume Books com KOSync (KOReader) e catálogo OPDS',
        friendAccess: 'Sim (catálogo e leitura)',
      },
      {
        tailnetPort: '—',
        localPort: '127.0.0.1:4317',
        service: 'App (catálogo, leitor EPUB, API e fila de audiobooks); só acessível pelo proxy',
        friendAccess: 'Não (interno)',
      },
    ],
    scheme: 'lume-books://',
    bundleId: 'org.selfstream.lume-books',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Sim — catálogo e leitura na porta 8500.',
    platforms: ['Web PWA', 'Homelab'],
    // Conferido em apps/biblioteca@4f5f0c9: npm start e biblioteca.service rodam server-go/dist/lume-books (Go);
    // o servidor Node (server/index.mjs, biblioteca-node.service) fica como retorno da migração.
    stack: ['Servidor Go (biblioteca padrão)', 'Estado em arquivos JSON com gravação atômica', 'Web React + Vite + epub.js', 'Worker de áudio em Python com Kokoro e FFmpeg', 'Legado: servidor Node.js, mantido como retorno'],
    repoName: 'lume-books',
    sourcePublic: true,
    features: [
      {
        title: 'Leitor EPUB e cópias offline',
        description:
          'Leia no navegador com cache offline, fila de sincronização e tipografia configurável. A Web PWA pode ser instalada no celular.',
      },
      {
        title: 'Audiobooks com Kokoro',
        description:
          'Converte capítulos em áudio natural no homelab (MLX no macOS, Speaches no Linux), com alinhamento por palavra e sem custo por caractere.',
      },
      {
        title: 'Notas e progresso atômicos',
        description:
          'Status de leitura e anotações gravados de forma atômica no servidor, com exportação e restauração completas do backup.',
      },
      {
        title: 'KOReader e OPDS',
        description:
          'Sincronize o progresso com leitores e-ink que rodam KOReader (KOSync) e navegue pela estante em qualquer app OPDS.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'go', 'go-qrcode', 'react-vite', 'epubjs', 'kokoro', 'python', 'ffmpeg', 'poppler', 'koreader'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'planejado', note: 'Hoje roda como serviço systemd; sem Dockerfile' },
      { channel: 'App Store', status: 'nao-aplicavel', note: 'Sem app nativo; instale a Web PWA' },
      { channel: 'Google Play', status: 'nao-aplicavel', note: 'Sem app nativo; instale a Web PWA' },
      { channel: 'F-Droid', status: 'nao-aplicavel', note: 'No Android, use o KOReader (F-Droid) com KOSync e OPDS' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'No computador, use a Web PWA' },
    ],
    integrations: [
      {
        targetSlug: 'enxame',
        label: 'Livros baixados',
        description: 'Recebe na caixa de entrada os EPUBs e audiobooks concluídos pelo Enxame.',
        status: 'ativa',
      },
      {
        targetSlug: 'folio',
        label: 'Artigos em EPUB',
        description: 'Receber direto na estante os artigos que o Folio exporta em EPUB.',
        status: 'planejada',
      },
      {
        targetSlug: 'matine',
        label: 'Adaptações',
        description: 'Ligar cada livro às adaptações para o cinema guardadas no Matinê.',
        status: 'planejada',
      },
      {
        targetSlug: 'nota-bene',
        label: 'Notas de leitura',
        description: 'Exportar citações e fichamentos para o cofre Markdown do Nota Bene.',
        status: 'planejada',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8500 http://127.0.0.1:4318',
    caddySnippet: `homelab.mesh.seudominio.com:8500 {\n  reverse_proxy 127.0.0.1:4318\n}`,
    capabilities: ['epub-reader', 'kokoro-audiobooks', 'reading-sync', 'opds'],
  },
  {
    slug: 'dita',
    order: 6,
    name: 'Dita Keyboard',
    tagline: 'Teclado Android com ditado por voz, reescrita, figurinhas e área de transferência da rede.',
    shortDescription:
      'Teclado completo (deslizar, emojis, figurinhas WebP) com ditado em pt-BR e termos técnicos, reescrita por IA e área de transferência sincronizada.',
    longDescription:
      'O Dita Keyboard nasceu como laboratório do Pareamento da suite. Junta um teclado Android completo (Kotlin + Jetpack Compose, aprendizado local, proteção em campos de senha e preenchimento do Bitwarden) a um relay leve: em Rust dentro do Dita Desktop (Tauri) no macOS e no Linux, e em Node.js no Windows ou como serviço avulso no homelab. O relay transcreve áudio em memória com modelos locais (transcribe.cpp + Qwen3-ASR) ou com as suas contas, cria figurinhas animadas com FFmpeg e sincroniza a área de transferência entre celular, Mac, Linux e Windows.',
    replaces: 'Gboard / SwiftKey / área de transferência na nuvem',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8460',
    primaryPort: 8460,
    localEndpoint: '127.0.0.1:3140',
    ports: [
      {
        tailnetPort: '8460',
        localPort: '127.0.0.1:3140',
        service: 'voice-relay (ditado, reescrita, figurinhas, busca e área de transferência)',
        friendAccess: 'Opcional (token individual por aparelho)',
      },
      {
        tailnetPort: 'LAN (opcional)',
        localPort: '3141',
        service: 'HTTPS na rede local com certificado próprio e fingerprint no QR',
        friendAccess: 'Não',
      },
    ],
    scheme: 'dita://',
    bundleId: 'org.selfstream.dita',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Opcional — cada aparelho recebe um token próprio e revogável na porta 8460.',
    platforms: ['Android', 'macOS', 'Linux', 'Windows', 'Homelab'],
    // Conferido em apps/dita@617f5db: o Dita Desktop no macOS e no Linux empacota o relay Rust (relay/rust, hyper + Tokio);
    // no Windows e no serviço systemd avulso (voice-relay.service) o relay ainda é o Node.js + TypeScript.
    stack: ['Teclado Android em Kotlin + Jetpack Compose', 'Relay Rust (hyper + Tokio), empacotado no Dita Desktop para macOS e Linux', 'Relay Node.js + TypeScript no Windows e no serviço systemd avulso', 'Dita Desktop em Tauri (Rust + TypeScript)'],
    repoName: 'dita',
    sourcePublic: true,
    features: [
      {
        title: 'Ditado local ou pelas suas contas',
        description:
          'Áudio processado em memória, sem gravação em disco. Transcrição 100% local (transcribe.cpp + Qwen3-ASR) ou pelas contas que você já tem, com dicionário de pt-BR e inglês técnico.',
      },
      {
        title: 'Área de transferência da rede',
        description:
          'Sincronize texto entre Android, macOS, Linux e Windows (e a CLI dita-clip, até num Raspberry Pi), ignorando itens marcados como sensíveis.',
      },
      {
        title: 'Reescrita e figurinhas',
        description:
          'Ajuste o tom (Profissional, Casual, Direto, Gentil) com Ollama ou outro provedor e transforme fotos e vídeos em figurinhas WebP sem sair do teclado.',
      },
      {
        title: 'Privacidade em senhas',
        description:
          'Campos de senha e PIN desligam ditado, sugestões e histórico, mantendo o preenchimento seguro do Bitwarden.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'kotlin-compose', 'rust-hyper', 'node', 'tauri', 'transcribe-cpp', 'ollama', 'ffmpeg', 'yt-dlp'],
    distribution: [
      { channel: 'Google Play', status: 'planejado', note: 'Build público limpo, sem credenciais embutidas' },
      { channel: 'F-Droid', status: 'planejado', note: 'APK compilado localmente; sem release público ainda' },
      { channel: 'Homebrew', status: 'pipeline', note: 'CI compila o Dita Desktop para macOS, Linux e Windows; sem release' },
      { channel: 'Docker (GHCR)', status: 'nao-aplicavel', note: 'O relay roda como serviço systemd ou dentro do Dita Desktop' },
      { channel: 'App Store', status: 'nao-aplicavel', note: 'Teclado só para Android; no computador, use o Dita Desktop' },
    ],
    integrations: [
      {
        targetSlug: 'nota-bene',
        label: 'Captura por voz',
        description: 'Enviar o texto ditado para /v1/capture/voice do Nota Bene, que já recebe tarefas, prazos e #tags.',
        status: 'planejada',
      },
      {
        targetSlug: 'revela-photos',
        label: 'Figurinhas das suas fotos',
        description: 'Abrir fotos do Revela Photos no criador de figurinhas do teclado.',
        status: 'planejada',
      },
      {
        targetSlug: 'vitrola',
        label: 'Busca no acervo',
        description: 'O teclado já busca links no YouTube, YouTube Music e Spotify; buscar no acervo do Vitrola está planejado.',
        status: 'planejada',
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
    tagline: 'Drive privado e arquivo de documentos com OCR e busca de texto completo.',
    shortDescription:
      'Drive e Paperless num serviço só: arquivos deduplicados por SHA-256, histórico de versões, OCR com Tesseract e busca instantânea.',
    longDescription:
      'O Baú Drive junta drive de arquivos e arquivo inteligente de documentos, com servidor em Rust. Notas fiscais, contratos, recibos e PDFs digitalizados passam pelo OCR do Tesseract (português e inglês), ganham datas, valores e tags extraídos e ficam pesquisáveis pelo SQLite FTS5. Há histórico de versões, lixeira, envio retomável e uma cópia externa cifrada opcional pelo rclone.',
    replaces: 'Google Drive / Dropbox / Paperless-ngx',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8520',
    primaryPort: 8520,
    localEndpoint: '127.0.0.1:4520',
    ports: [
      {
        tailnetPort: '8520',
        localPort: '127.0.0.1:4520',
        service: 'Baú Drive (API, Web PWA, Pareamento e busca; OCR e redundância rodam no mesmo processo)',
        friendAccess: 'Sim (pastas e links compartilhados com escopo)',
      },
    ],
    scheme: 'bau-drive://',
    bundleId: 'org.selfstream.bau-drive',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Sim — pastas específicas ou links temporários com senha na porta 8520.',
    platforms: ['Web PWA', 'Android', 'iOS', 'Homelab'],
    // Conferido em apps/arquivoteca@9c3daf8: server/Dockerfile CMD baud (Rust, axum); TS só em build:legacy.
    stack: ['Servidor Rust (axum + Tokio)', 'SQLite com FTS5 (rusqlite)', 'Web React + Vite', 'Mobile Expo, com módulo TLS em Swift e Kotlin'],
    repoName: 'bau-drive',
    sourcePublic: true,
    features: [
      {
        title: 'Arquivos deduplicados e versionados',
        description:
          'Deduplicação por SHA-256, histórico de versões com restauração, lixeira e envio em partes que retoma de onde parou. O celular só guarda offline o que você pedir.',
      },
      {
        title: 'OCR e busca de texto completo',
        description:
          'Fotografe recibos, exames ou contratos: o Tesseract extrai o texto, o servidor detecta datas, valores e tags e tudo fica pesquisável no SQLite FTS5.',
      },
      {
        title: 'Pastas compartilhadas e links temporários',
        description:
          'Compartilhe pastas com amigos da malha ou gere links com validade e senha, sem expor o servidor.',
      },
      {
        title: 'Cópia externa cifrada (rclone)',
        description:
          'Opcional e desligada por padrão: replica os arquivos para qualquer destino do rclone (S3, Backblaze B2, Google Drive) por um remoto crypt.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'docker', 'rust-axum', 'rusqlite', 'sqlite', 'tesseract', 'poppler', 'rclone', 'react-vite', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Workflow pronto, com Tesseract em português e inglês; imagem ainda não publicada' },
      { channel: 'App Store', status: 'pipeline', note: 'Build EAS manual configurado; sem envio à loja' },
      { channel: 'Google Play', status: 'pipeline', note: 'Build EAS manual configurado; sem envio à loja' },
      { channel: 'F-Droid', status: 'planejado', note: 'Sem release de APK no GitHub ainda' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'No computador, use a Web PWA' },
    ],
    integrations: [
      {
        targetSlug: 'enxame',
        label: 'Arquivos baixados',
        description: 'Recebe na caixa de entrada os documentos e arquivos gerais concluídos pelo Enxame.',
        status: 'ativa',
      },
      {
        targetSlug: 'nota-bene',
        label: 'Anexos permanentes',
        description: 'Ligar PDFs e contratos do Baú Drive às notas do Nota Bene.',
        status: 'planejada',
      },
      {
        targetSlug: 'engine-room',
        label: 'Saúde do armazenamento',
        description: 'Mostrar volume ocupado e fila do rclone no painel do Engine Room.',
        status: 'planejada',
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
    tagline: 'Notas em Markdown, tarefas, captura por voz e perguntas às notas com IA local.',
    shortDescription:
      'Cofre aberto de arquivos .md com [[wikilinks]], sincronização em tempo real (SSE), captura por voz e perguntas às notas com o Ollama.',
    longDescription:
      'O Nota Bene guarda suas notas como arquivos Markdown no disco e sincroniza os aparelhos em tempo real (SSE, com controle de versão que preserva cópias de conflito). Aceita capturas rápidas e por voz, transformando o texto em tarefas com prazo e #tags, e combina a busca do SQLite FTS5 com embeddings e respostas geradas localmente no Ollama. Notas e cadernos podem ser compartilhados para leitura ou edição.',
    replaces: 'Notion / Obsidian Sync / Apple Notas / Todoist',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8530',
    primaryPort: 8530,
    localEndpoint: '127.0.0.1:4530',
    ports: [
      {
        tailnetPort: '8530',
        localPort: '127.0.0.1:4530',
        service: 'Nota Bene (API, cofre Markdown, FTS5, SSE, Ollama e Web PWA no mesmo processo)',
        friendAccess: 'Sim (notas e cadernos compartilhados)',
      },
    ],
    scheme: 'nota-bene://',
    bundleId: 'org.selfstream.nota-bene',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Sim — compartilhamento por nota ou caderno (leitura ou edição) na porta 8530.',
    platforms: ['Web PWA', 'Android', 'iOS', 'Homelab'],
    // Conferido em apps/caderno@3243ae7: Dockerfile CMD caderno e npm start em server-go (Go); TS em server/src não é mais executado.
    stack: ['Servidor Go (biblioteca padrão)', 'SQLite com FTS5 (modernc.org/sqlite)', 'Web React + Vite', 'Mobile Expo, com módulo TLS em Swift e Kotlin'],
    repoName: 'nota-bene',
    sourcePublic: true,
    features: [
      {
        title: 'Cofre Markdown aberto',
        description:
          'Suas notas são arquivos .md legíveis em qualquer editor, com [[wikilinks]] e backlinks, #tags, cadernos, anexos e checklists com prazo.',
      },
      {
        title: 'Sincronização sem perder conflitos',
        description:
          'Sincronização incremental com controle de versão (baseVersion) que guarda cópias de conflito e propaga edições na hora por Server-Sent Events.',
      },
      {
        title: 'Captura rápida e por voz',
        description:
          'Recebe texto em /v1/capture/voice e identifica tarefas (- [ ]), prazos (“hoje”, “amanhã”) e #tags direto na Caixa de Entrada.',
      },
      {
        title: 'Busca híbrida e perguntas (Ollama)',
        description:
          'Combina FTS5 com embeddings locais (nomic-embed-text) e perguntas sobre as notas (llama3.2) no Ollama; sem Ollama, a busca segue no FTS5.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'docker', 'go', 'modernc-sqlite', 'sqlite', 'go-qrcode', 'ollama', 'react-vite', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Workflow pronto e unit systemd incluída; imagem ainda não publicada' },
      { channel: 'App Store', status: 'pipeline', note: 'Build EAS configurado, com perfil de demonstração para revisão' },
      { channel: 'Google Play', status: 'pipeline', note: 'Build EAS configurado (inclui APK de teste); sem envio à loja' },
      { channel: 'F-Droid', status: 'planejado', note: 'Sem release de APK no GitHub ainda' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'No computador, use a Web PWA (temas Papel e Tinta)' },
    ],
    integrations: [
      {
        targetSlug: 'almanaque',
        label: 'Prazos no calendário',
        description: 'O Almanaque lê as tarefas com prazo e as mostra num calendário virtual, sem duplicar lançamentos.',
        status: 'ativa',
      },
      {
        targetSlug: 'folio',
        label: 'Destaques de leitura',
        description: 'Recebe como notas Markdown os trechos destacados e anotados no Folio.',
        status: 'ativa',
      },
      {
        targetSlug: 'dita',
        label: 'Entrada por voz',
        description: 'Receber direto do Dita Keyboard os pensamentos ditados no celular.',
        status: 'planejada',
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
    tagline: 'Ler depois, feeds RSS e vídeos offline com yt-dlp.',
    shortDescription:
      'Leia artigos sem algoritmo, arquive páginas com imagens, acompanhe feeds RSS e baixe vídeos sob demanda no homelab.',
    longDescription:
      'O Folio é uma sala de leitura tranquila. Salve artigos (limpos pelo go-readability, a versão em Go do Readability, e arquivados com imagens no homelab), acompanhe feeds RSS, Atom e JSON Feed com importação OPML, guarde newsletters colando o HTML e baixe palestras e vídeos longos com yt-dlp para ver offline. Grifos vão para o Nota Bene, vídeos para o Matinê, e qualquer artigo ou coleção vira EPUB.',
    replaces: 'Pocket / Instapaper / Readwise Reader / Feedly',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8540',
    primaryPort: 8540,
    localEndpoint: '127.0.0.1:4540',
    ports: [
      {
        tailnetPort: '8540',
        localPort: '127.0.0.1:4540',
        service: 'Folio (API, Web PWA, leitor, feeds, yt-dlp e exportação EPUB no mesmo processo)',
        friendAccess: 'Opcional (coleções compartilhadas por link)',
      },
    ],
    scheme: 'folio://',
    bundleId: 'org.selfstream.folio',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Opcional — compartilhe coleções de artigos e vídeos por link na porta 8540.',
    platforms: ['Web PWA', 'Android', 'iOS', 'Homelab'],
    // Conferido em apps/hemeroteca@92e434c: Dockerfile ENTRYPOINT folio (Go, CGO com sqlite_fts5); Node em server/src é legado (dev:legacy).
    stack: ['Servidor Go (biblioteca padrão + go-readability)', 'SQLite com FTS5 (go-sqlite3)', 'Web React + Vite', 'Mobile Expo (React Native)', 'Legado: servidor Node.js + TypeScript, fora do runtime padrão'],
    repoName: 'folio',
    sourcePublic: true,
    features: [
      {
        title: 'Arquivo permanente de artigos',
        description:
          'Extrai o texto com o go-readability e guarda HTML e imagens no homelab, para o artigo não sumir quando o link quebrar. Grifos com notas entram na busca.',
      },
      {
        title: 'Feeds RSS, Atom e newsletters',
        description:
          'Reúna blogs, jornais independentes e newsletters numa caixa de leitura cronológica, sem algoritmo, com importação e exportação OPML.',
      },
      {
        title: 'Vídeos offline com yt-dlp',
        description:
          'Baixa palestras, aulas e vídeos longos no homelab com yt-dlp e FFmpeg para assistir offline em qualquer aparelho.',
      },
      {
        title: 'Pontes com Matinê e Nota Bene',
        description:
          'Manda documentários para o Matinê, grifos para o Nota Bene e exporta qualquer artigo ou coleção em EPUB.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'docker', 'go', 'go-sqlite3', 'sqlite', 'go-readability', 'go-qrcode', 'yt-dlp', 'ffmpeg', 'react-vite', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Workflow multi-arch com yt-dlp e FFmpeg pronto; imagem ainda não publicada' },
      { channel: 'App Store', status: 'pipeline', note: 'Build EAS configurado; sem envio à loja' },
      { channel: 'Google Play', status: 'pipeline', note: 'Build EAS configurado; sem envio à loja' },
      { channel: 'F-Droid', status: 'planejado', note: 'Sem release de APK no GitHub ainda' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'No computador, use a Web PWA' },
    ],
    integrations: [
      {
        targetSlug: 'matine',
        label: 'Enviar vídeo longo',
        description: 'Copia documentários e palestras baixados com yt-dlp para a pasta de entrada do Matinê.',
        status: 'ativa',
      },
      {
        targetSlug: 'nota-bene',
        label: 'Salvar grifos',
        description: 'Envia trechos destacados e anotações como notas Markdown para o Nota Bene.',
        status: 'ativa',
      },
      {
        targetSlug: 'lume-books',
        label: 'EPUB na estante',
        description: 'O EPUB já é gerado aqui; a entrega automática na estante do Lume Books está planejada.',
        status: 'planejada',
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
    tagline: 'Calendário e contatos privados, com CalDAV e CardDAV.',
    shortDescription:
      'Sincronize eventos e contatos com os apps nativos do iPhone, do Mac e do Android (DAVx⁵), com Web PWA e agendas compartilhadas.',
    longDescription:
      'O Almanaque troca o Google Agenda e o Google Contatos por padrões abertos: CalDAV (RFC 4791), CardDAV (RFC 6352) e recorrências iCalendar (RFC 5545). No iPhone e no Mac, um perfil de configuração conecta os apps nativos com senha própria por aparelho; no Android, use o DAVx⁵ ou o app Expo. Agendas podem ser compartilhadas para leitura ou edição, e os aniversários dos contatos e as tarefas do Nota Bene aparecem como calendários.',
    replaces: 'Google Agenda / Google Contatos / iCloud',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8550',
    primaryPort: 8550,
    localEndpoint: '127.0.0.1:4550',
    ports: [
      {
        tailnetPort: '8550',
        localPort: '127.0.0.1:4550',
        service: 'Almanaque (CalDAV, CardDAV, API, Web PWA e Pareamento no mesmo processo)',
        friendAccess: 'Sim (agendas compartilhadas para leitura ou edição)',
      },
    ],
    scheme: 'almanaque://',
    bundleId: 'org.selfstream.almanaque',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Sim — agendas compartilhadas com família e amigos (leitura ou edição) na porta 8550.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Homelab'],
    // Conferido em apps/agenda@47c7d23: server/Dockerfile CMD agenda e npm start em server-go (Go); TS em server/src não é mais executado.
    stack: ['Servidor Go (biblioteca padrão + rrule-go)', 'SQLite embutido (modernc.org/sqlite)', 'Web React + Vite', 'Mobile Expo, com módulo TLS em Kotlin e Swift'],
    repoName: 'almanaque',
    sourcePublic: true,
    features: [
      {
        title: 'CalDAV e CardDAV padrão',
        description:
          'Funciona no Calendário e nos Contatos do iPhone e do Mac (por perfil de configuração), no Thunderbird e no Android pelo DAVx⁵, com importação e exportação de vCard.',
      },
      {
        title: 'Agendas da família',
        description:
          'Compartilhe agendas de casa, viagens ou projetos com permissão de leitura ou de edição pela malha.',
      },
      {
        title: 'Recorrências e convites .ics',
        description:
          'Eventos recorrentes (RRULE e exceções), lembretes que seus apps de calendário disparam e convites .ics de envio e cancelamento.',
      },
      {
        title: 'Tarefas do Nota Bene',
        description:
          'Mostra os prazos e checklists datados do Nota Bene num calendário próprio, ao lado dos compromissos e dos aniversários.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'docker', 'go', 'modernc-sqlite', 'sqlite', 'rrule-go', 'go-qrcode', 'react-vite', 'expo', 'davx5'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Workflow multi-arch (amd64 e arm64) pronto; imagem ainda não publicada' },
      { channel: 'App Store', status: 'nao-aplicavel', note: 'No iPhone, os apps nativos conectam por CalDAV/CardDAV' },
      { channel: 'Google Play', status: 'pipeline', note: 'Build EAS de APK configurado; sem envio à loja' },
      { channel: 'F-Droid', status: 'nao-aplicavel', note: 'No Android, use o DAVx⁵ (disponível no F-Droid)' },
      { channel: 'Homebrew', status: 'nao-aplicavel', note: 'No Mac, use o Calendário e os Contatos nativos' },
    ],
    integrations: [
      {
        targetSlug: 'nota-bene',
        label: 'Tarefas com prazo',
        description: 'Busca as tarefas datadas do Nota Bene e as mostra no calendário “Tarefas”, sem duplicar lançamentos.',
        status: 'ativa',
      },
      {
        targetSlug: 'lobby',
        label: 'Agendas de grupo',
        description: 'Liberar acesso de família e amigos a partir dos grupos definidos no Lobby.',
        status: 'planejada',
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
    tagline: 'Agente Rust nos nós: disco, limpeza, serviços, terminal e Wake-on-LAN.',
    shortDescription:
      'Agente leve em Rust nos nós da malha (Mac, servidor Linux, Raspberry Pi) e app Android para ver disco, limpar caches, reiniciar serviços, abrir um terminal remoto e acordar máquinas.',
    longDescription:
      'O Engine Room cuida das máquinas onde a suite roda. Um agente leve em Rust (axum) em cada nó varre o disco em paralelo, aponta arquivos grandes, antigos e duplicados, executa limpezas com prévia e lixeira, reinicia serviços systemd e Docker e dispara Wake-on-LAN por um nó sempre ligado, como um Raspberry Pi. O app Android do dono também abre um terminal remoto autenticado, analisa e limpa aparelhos Android ligados por adb e controla a TV e o PS4 pelos scripts do host. Tudo passa só pela interface da malha.',
    replaces: 'Portainer / painéis avulsos / scripts SSH manuais',
    category: 'nucleo-infra',
    categoryLabel: 'Hub & Infraestrutura',
    tailnetPorts: 'Agente 7420',
    primaryPort: null,
    localEndpoint: ':7420 (agente; firewall só na interface tailscale0)',
    ports: [
      {
        tailnetPort: '7420',
        localPort: ':7420 (firewall: tailscale0)',
        service: 'Agente Rust: disco, limpeza, serviços systemd e Docker, Wake-on-LAN',
        friendAccess: 'Não (somente administração)',
      },
    ],
    scheme: 'engine-room://',
    bundleId: 'org.selfstream.engine-room',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Não — ferramenta administrativa exclusiva do dono dos nós.',
    platforms: ['Android', 'macOS', 'Linux', 'Homelab'],
    // Conferido em apps/homelab@fe73982: homelab-agentd (Rust, axum) via install-homelab.sh e install-mac.sh, porta 7420;
    // /api/v1/shell, /api/v1/android/* (adb) e /api/v1/cmd/<comando>, que repassa TV e PS4 aos scripts Python do host.
    stack: ['Agente Rust (axum + Tokio)', 'Scripts Python do host para TV, PS4 e comandos', 'App Android em Expo (React Native) com módulo Kotlin'],
    repoName: 'engine-room',
    sourcePublic: true,
    features: [
      {
        title: 'Agente em cada nó',
        description:
          'Binário Rust leve no Mac, no servidor Linux e no Raspberry Pi, instalado como serviço launchd ou systemd e acessível só pela interface da malha.',
      },
      {
        title: 'Disco sob controle',
        description:
          'Varredura paralela que mostra o que ocupa espaço, com arquivos grandes, antigos e duplicados em cada máquina.',
      },
      {
        title: 'Limpeza com prévia',
        description:
          'Lista caches e imagens Docker sem uso antes de apagar e manda os arquivos para a lixeira, com travas contra pastas protegidas.',
      },
      {
        title: 'Wake-on-LAN e serviços',
        description:
          'Acorde máquinas pela rede a partir de um nó sempre ligado e reinicie serviços systemd e contêineres Docker pelo app.',
      },
      {
        title: 'Terminal remoto',
        description:
          'Rode comandos no nó por /api/v1/shell, protegido por token e restrito à interface da malha, sem abrir SSH para fora.',
      },
      {
        title: 'Android, TV e PS4',
        description:
          'Analise espaço e caches de aparelhos Android ligados por adb, e controle a TV e o PS4 da casa pelos scripts do host.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'rust-axum', 'python', 'adb', 'docker', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'nao-aplicavel', note: 'O agente roda direto no sistema de cada nó' },
      { channel: 'Homebrew', status: 'planejado', note: 'Hoje os binários são compilados localmente (cargo-zigbuild)' },
      { channel: 'Google Play', status: 'planejado', note: 'App Android em Expo, sem publicação' },
      { channel: 'App Store', status: 'nao-aplicavel', note: 'Ferramenta do dono, sem app para iPhone' },
      { channel: 'F-Droid', status: 'nao-aplicavel', note: 'Ferramenta do dono, sem distribuição pública de APK' },
    ],
    integrations: [
      {
        targetSlug: 'lobby',
        label: 'Saúde unificada',
        description: 'Alimentar o mapa de serviços do Lobby com disco e estado dos nós.',
        status: 'planejada',
      },
      {
        targetSlug: 'revela-photos',
        label: 'Guarda de armazenamento',
        description: 'Avisar sobre espaço em disco antes de grandes lotes de backup de fotos.',
        status: 'planejada',
      },
      {
        targetSlug: 'bau-drive',
        label: 'Monitor de armazenamento',
        description: 'Acompanhar uso de disco e a fila do rclone do Baú Drive.',
        status: 'planejada',
      },
    ],
    tailscaleServeCmd:
      '# O agente escuta em :7420 e o firewall só libera a interface da malha (tailscale0); não use tailscale serve',
    caddySnippet: '# Sem proxy: o agente é administrativo e fica restrito à interface da malha do dono',
    capabilities: ['node-telemetry', 'disk-cleanup', 'wake-on-lan', 'service-health', 'remote-shell', 'android-inspect'],
  },
  {
    slug: 'enxame',
    order: 12,
    name: 'Enxame',
    tagline: 'Torrents e downloads distribuídos pelos nós da sua malha.',
    shortDescription:
      'Cliente de torrent e gerenciador de downloads: um controlador delega o trabalho a agentes nos seus nós e entrega o arquivo na pasta certa, em outro nó ou direto na caixa de entrada dos apps.',
    longDescription:
      `O Enxame é o gerenciador de downloads distribuído do ${BRAND.name}, escrito em Go. Um controlador (enxame-server) recebe o link, o arquivo .torrent ou o magnet e delega o trabalho a agentes (enxame-node) espalhados pela malha: homelab, Raspberry Pi, Mac. Cada arquivo recebe hash SHA-256, o progresso aparece em tempo real e regras de destino entregam o resultado numa pasta local, em outro nó, num remoto do rclone ou na caixa de entrada do Vitrola, do Matinê, do Lume Books e do Baú Drive. Não há busca em indexadores: você traz a fonte.`,
    replaces: 'qBittorrent / Transmission / aria2 com painel manual',
    category: 'nucleo-infra',
    categoryLabel: 'Hub & Infraestrutura',
    tailnetPorts: '8640–8641',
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
    suiteIds: 'adotado',
    friendAccessSummary: 'Não — o Enxame move arquivos entre os seus nós e fica restrito ao dono.',
    platforms: ['Web PWA', 'Android', 'iOS', 'macOS', 'Linux', 'Homelab'],
    // Conferido em apps/enxame@cccb349: Dockerfile alvos enxame-server e enxame-node (Go, chi + modernc.org/sqlite); motor nativo em Go.
    stack: ['Controlador e agente em Go (chi + modernc.org/sqlite)', 'CLI e servidor MCP em Rust', 'Web React + Vite', 'Desktop Tauri e mobile Expo'],
    repoName: 'enxame',
    sourcePublic: true,
    features: [
      {
        title: 'Controlador e agentes na malha',
        description:
          'Um painel único delega cada download ao nó mais adequado, seja o homelab, um Raspberry Pi ou o Mac, e acompanha o progresso por SSE.',
      },
      {
        title: 'Motor nativo leve, com aria2 opcional',
        description:
          'HTTP/HTTPS com retomada, BitTorrent (BEP 3) e WebSeed em Go, só com a biblioteca padrão. Para DHT, magnets sem WebSeed e Metalink, ative o aria2 como motor.',
      },
      {
        title: 'Entrega nas pastas dos apps',
        description:
          'Regras de destino levam o arquivo para uma pasta local, outro nó, um remoto do rclone ou a caixa de entrada do Vitrola, do Matinê, do Lume Books e do Baú Drive.',
      },
      {
        title: 'Sem indexadores, com verificação',
        description:
          'Você fornece a URL, o .torrent ou o magnet; não há busca em trackers. Cada peça do torrent é conferida e cada arquivo ganha um SHA-256 checado nas transferências entre nós.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'docker', 'go', 'go-chi', 'modernc-sqlite', 'sqlite', 'aria2', 'yt-dlp', 'rclone', 'react-vite', 'tauri', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'planejado', note: 'Dockerfile pronto (alvos server e node); sem workflow de publicação' },
      { channel: 'Homebrew', status: 'planejado', note: 'CI já compila os binários enxame-server e enxame-node' },
      { channel: 'App Store', status: 'planejado', note: 'App Expo que abre links magnet; sem envio à loja' },
      { channel: 'Google Play', status: 'planejado', note: 'App Expo que abre links magnet; sem envio à loja' },
      { channel: 'F-Droid', status: 'nao-aplicavel', note: 'Ferramenta do dono, sem distribuição pública de APK' },
    ],
    integrations: [
      {
        targetSlug: 'vitrola',
        label: 'Entrega de música',
        description: 'Deposita álbuns concluídos na caixa de entrada de importação do Vitrola.',
        status: 'ativa',
      },
      {
        targetSlug: 'matine',
        label: 'Entrega de filmes',
        description: 'Envia filmes e documentários baixados para a caixa de entrada do Matinê.',
        status: 'ativa',
      },
      {
        targetSlug: 'lume-books',
        label: 'Entrega de livros',
        description: 'Leva EPUBs e audiobooks concluídos para a caixa de entrada do Lume Books.',
        status: 'ativa',
      },
      {
        targetSlug: 'bau-drive',
        label: 'Entrega de arquivos',
        description: 'Guarda documentos e arquivos gerais no Baú Drive, com deduplicação por SHA-256.',
        status: 'ativa',
      },
      {
        targetSlug: 'lobby',
        label: 'Descoberta',
        description: 'Publica /.well-known/suite-service.json e aparece como serviço da malha no Lobby.',
        status: 'ativa',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8640 http://127.0.0.1:4640',
    caddySnippet: `homelab.mesh.seudominio.com:8640 {\n  reverse_proxy 127.0.0.1:4640\n}`,
    capabilities: ['distributed-downloads', 'bittorrent-engine', 'inbox-routing', 'sha256-verify'],
  },
  {
    slug: 'sarau',
    order: 13,
    name: 'Sarau',
    tagline: 'DJ, pads estilo MPC e estúdio multipista sobre sua biblioteca musical.',
    shortDescription:
      'Estação criativa de áudio com motor DSP em Rust: decks de DJ ligados ao Vitrola, sampler de 16 pads e estúdio multipista com acervo sincronizado.',
    longDescription:
      `O Sarau reúne três superfícies musicais sobre o mesmo motor de áudio de baixa latência em Rust: modo DJ com decks, formas de onda e leitura direta da sua biblioteca do Vitrola; modo Pads/Sampler estilo MPC conectado ao servidor Acervo do homelab; e modo Estúdio (DAW) para arranjos, gravação de takes e exportação sem depender de assinaturas ou nuvens proprietárias.`,
    replaces: 'djay / Koala Sampler / GarageBand em nuvem proprietária',
    category: 'midia',
    categoryLabel: 'Mídia & Cultura',
    tailnetPorts: '8560–8562',
    primaryPort: 8560,
    localEndpoint: '127.0.0.1:4560',
    ports: [
      {
        tailnetPort: '8560',
        localPort: '127.0.0.1:4560',
        service: 'Sarau Acervo Hub (catálogo de samples/kits, projetos, blobs, previews e Pareamento)',
        friendAccess: 'Opcional (packs com licença compartilhável)',
      },
      {
        tailnetPort: '8561',
        localPort: '127.0.0.1:4561',
        service: 'Sarau Worker (análise BPM/tom, previews e conversão de kits)',
        friendAccess: 'Não (interno)',
      },
    ],
    scheme: 'sarau://',
    bundleId: 'org.selfstream.sarau',
    suiteIds: 'adotado',
    friendAccessSummary: 'Opcional — packs e kits com licença aberta na porta 8560.',
    platforms: ['macOS', 'Linux', 'Windows', 'iOS', 'Android', 'Homelab'],
    // Conferido em apps/sarau@e1482e4: motor DSP Rust (engine/) e servidor Acervo Rust (server/, axum + rusqlite).
    stack: ['Motor de áudio DSP em Rust (ssa-core/ssa-dsp)', 'Servidor Acervo em Rust (axum + rusqlite)', 'App multiplataforma Expo (React Native)', 'CLI de análise e empacotamento em Rust'],
    repoName: 'sarau',
    sourcePublic: true,
    features: [
      {
        title: 'Decks de DJ ligados ao Vitrola',
        description:
          'Misture faixas lossless direto da sua biblioteca do Vitrola com formas de onda em tempo real, análise de BPM/tom, EQ e sync.',
      },
      {
        title: 'Pads e sampler estilo MPC',
        description:
          'Grade de pads responsiva com baixa latência em Rust, bancos de samples sincronizados do Acervo e gravação de loops.',
      },
      {
        title: 'Estúdio multipista (DAW)',
        description:
          'Grave takes de áudio, monte padrões rítmicos e combine trilhas com mixagem e exportação local.',
      },
      {
        title: 'Acervo pessoal sincronizado',
        description:
          'Samples, kits, projetos e cache de análise ficam no seu homelab e sincronizam entre dispositivos pela malha.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'docker', 'rust-axum', 'rusqlite', 'sqlite', 'ffmpeg', 'expo'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Servidor Acervo em Rust com workflow de build multiplataforma' },
      { channel: 'Homebrew', status: 'pipeline', note: 'Workflow release-binaries gera executáveis para macOS, Windows e Linux' },
      { channel: 'App Store', status: 'planejado', note: 'App Expo com motor nativo em Rust; sem envio à loja ainda' },
      { channel: 'Google Play', status: 'planejado', note: 'App Expo com motor nativo em Rust; sem envio à loja ainda' },
      { channel: 'F-Droid', status: 'planejado', note: 'Sem empacotamento F-Droid ainda' },
    ],
    integrations: [
      {
        targetSlug: 'vitrola',
        label: 'Biblioteca musical para DJ',
        description: 'Lê faixas, playlists e metadados do Vitrola para tocar nos decks do Sarau com análise de BPM e tom.',
        status: 'ativa',
      },
      {
        targetSlug: 'lobby',
        label: 'Descoberta',
        description: 'Publica /.well-known/suite-service.json e aparece no mapa de serviços do Lobby.',
        status: 'ativa',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8560 http://127.0.0.1:4560',
    caddySnippet: `homelab.mesh.seudominio.com:8560 {\n  reverse_proxy 127.0.0.1:4560\n}`,
    capabilities: ['dj-decks', 'mpc-sampler', 'multitrack-daw', 'sound-library'],
  },
  {
    slug: 'muro',
    order: 14,
    name: 'Muro',
    tagline: 'Desenho, pintura e graffiti em WebGL2 com muros 3D e projetos sincronizados.',
    shortDescription:
      'Ateliê digital de pintura e graffiti: pincéis e spray com física de escorrido, vetores, letras, estêncil, muros 3D e sincronização de projetos .muro pela malha.',
    longDescription:
      `O Muro é o app de desenho, pintura e graffiti do ${BRAND.name}. Combina um motor de pintura em WebGL2 de alta fluidez com spray que simula pressão e escorrido, letras vetoriais, estêncil, projetor e cenários de muros em 3D. Os projetos em formato .muro e a biblioteca de pincéis, paletas e texturas ficam guardados no servidor em Go no seu homelab e sincronizam automaticamente entre web, macOS e Android.`,
    replaces: 'Procreate / Fresco com nuvem fechada',
    category: 'midia',
    categoryLabel: 'Mídia & Cultura',
    tailnetPorts: '8570–8572',
    primaryPort: 8570,
    localEndpoint: '127.0.0.1:4570',
    ports: [
      {
        tailnetPort: '8570',
        localPort: '127.0.0.1:4570',
        service: 'Muro Hub (sincronização de projetos .muro, biblioteca de pincéis/paletas, Web PWA e Pareamento)',
        friendAccess: 'Não (acervo criativo pessoal)',
      },
    ],
    scheme: 'muro://',
    bundleId: 'org.selfstream.muro',
    suiteIds: 'adotado',
    friendAccessSummary: 'Não — ateliê e biblioteca sincronizados apenas nos seus aparelhos.',
    platforms: ['Web PWA', 'macOS', 'Linux', 'Windows', 'Android', 'Homelab'],
    // Conferido em apps/muro@b2bf550: servidor Go (cmd/muro-server + modernc.org/sqlite) e editor React/WebGL2 (web/).
    stack: ['Editor React + WebGL2 de baixa latência', 'Servidor de sincronização em Go (modernc.org/sqlite)', 'Clientes nativos macOS (Swift) e Android', 'Formato aberto de projeto .muro'],
    repoName: 'muro',
    sourcePublic: true,
    features: [
      {
        title: 'Spray com física de escorrido',
        description:
          'Simulação de bicos, distância, acúmulo de tinta e escorrido em tempo real sobre WebGL2, com resposta a pressão e inclinação.',
      },
      {
        title: 'Letras vetoriais, estêncil e projetor',
        description:
          'Construa peças de graffiti e ilustrações com curvas vetoriais editáveis, máscaras de estêncil, grade de perspectiva e projetor.',
      },
      {
        title: 'Tela livre e muros em cenários 3D',
        description:
          'Pinte em tela livre tradicional ou projete sua arte sobre muros 3D com iluminação realista e textura de superfície.',
      },
      {
        title: 'Sincronização .muro na malha',
        description:
          'Projetos, pincéis, paletas e histórico sincronizam com o servidor Go no seu homelab sem depender de nuvens de terceiros.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'docker', 'go', 'modernc-sqlite', 'sqlite', 'react-vite'],
    distribution: [
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Servidor Go empacotável em contêiner; workflow de release pronto' },
      { channel: 'Homebrew', status: 'pipeline', note: 'Workflow release-binaries gera executáveis do servidor para macOS, Windows e Linux' },
      { channel: 'Google Play', status: 'pipeline', note: 'Fastlane e build Android configurados; sem envio à loja' },
      { channel: 'App Store', status: 'planejado', note: 'Cliente macOS em Swift; sem envio à loja' },
      { channel: 'F-Droid', status: 'planejado', note: 'Sem publicação de APK no F-Droid ainda' },
    ],
    integrations: [
      {
        targetSlug: 'lobby',
        label: 'Descoberta',
        description: 'Publica /.well-known/suite-service.json e aparece no mapa de serviços do Lobby.',
        status: 'ativa',
      },
      {
        targetSlug: 'bau-drive',
        label: 'Exportação de artes',
        description: 'Exportar imagens finais e arquivos .muro direto para pastas arquivadas no Baú Drive.',
        status: 'planejada',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8570 http://127.0.0.1:4570',
    caddySnippet: `homelab.mesh.seudominio.com:8570 {\n  reverse_proxy 127.0.0.1:4570\n}`,
    capabilities: ['spray-physics', 'vector-lettering', '3d-walls', 'muro-sync'],
  },
  {
    slug: 'esteira',
    order: 15,
    name: 'Esteira',
    tagline: 'CI/CD pessoal com git push HTTPS, Docker rootless e builds sem duplicação.',
    shortDescription:
      'Controlador Go no homelab que recebe git push pela malha, compila em contêineres Docker rootless, espelha para o GitHub e reaproveita builds feitos localmente no Mac.',
    longDescription:
      `O Esteira é o motor de CI/CD pessoal do ${BRAND.name}. Ele recebe git push por HTTPS dentro da sua malha Tailscale/Headscale, executa receitas .esteira.yml em contêineres Docker rootless, publica artefatos, faz deploy e espelha os commits para o GitHub ou Bitbucket com status atualizado. A CLI local roda os mesmos jobs no seu Mac ou Linux e registra atestados por árvore Git para que nada seja compilado duas vezes.`,
    replaces: 'GitHub Actions privados / Drone / Woodpecker CI',
    category: 'nucleo-infra',
    categoryLabel: 'Hub & Infraestrutura',
    tailnetPorts: '8580–8582',
    primaryPort: 8580,
    localEndpoint: '127.0.0.1:4580',
    ports: [
      {
        tailnetPort: '8580',
        localPort: '127.0.0.1:4580',
        service: 'Esteira Hub (git push HTTPS, API de pipelines/atestados, logs, Web UI e Pareamento)',
        friendAccess: 'Não (somente o dono)',
      },
    ],
    scheme: 'esteira://',
    bundleId: 'org.selfstream.esteira',
    suiteIds: 'adotado',
    friendAccessSummary: 'Não — pipelines, segredos e deploys são exclusivos do dono.',
    platforms: ['Web PWA', 'macOS', 'Linux', 'Windows', 'Android', 'iOS', 'Homelab'],
    // Conferido em apps/esteira@6e351c7: controlador e CLI em Go (cmd/esteira + modernc.org/sqlite), web React/Vite e Tauri.
    stack: ['Controlador e CLI em Go (modernc.org/sqlite)', 'Runners em Docker rootless', 'Web React + Vite', 'Desktop Tauri e mobile Expo'],
    repoName: 'esteira',
    sourcePublic: true,
    features: [
      {
        title: 'Git push HTTPS na malha privada',
        description:
          'Envie código direto para o homelab sem expor SSH na internet, disparando pipelines definidos em .esteira.yml.',
      },
      {
        title: 'Execução isolada em Docker rootless',
        description:
          'Cada job roda em contêiner isolado com limite de CPU, memória e timeout configuráveis, salvando logs e artefatos.',
      },
      {
        title: 'Atestados locais sem retrabalho',
        description:
          'Rode os mesmos checks pela CLI no seu computador; o servidor reconhece o hash da árvore e evita recompilar o que já passou.',
      },
      {
        title: 'Espelhamento e status no GitHub',
        description:
          'Espelha branches e tags para GitHub ou Bitbucket automaticamente e publica o status dos commits em cada remoto.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy', 'docker', 'go', 'modernc-sqlite', 'sqlite', 'react-vite', 'tauri', 'expo'],
    distribution: [
      { channel: 'Homebrew', status: 'pipeline', note: 'Workflow release-binaries gera binários da CLI e controlador para macOS, Windows e Linux' },
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Controlador Go pronto para contêiner e serviço systemd' },
      { channel: 'App Store', status: 'planejado', note: 'App mobile Expo para acompanhar runs; sem envio à loja' },
      { channel: 'Google Play', status: 'planejado', note: 'App mobile Expo para acompanhar runs; sem envio à loja' },
      { channel: 'F-Droid', status: 'nao-aplicavel', note: 'Ferramenta de CI/CD exclusiva do dono' },
    ],
    integrations: [
      {
        targetSlug: 'lobby',
        label: 'Descoberta',
        description: 'Expõe /.well-known/suite-service.json via kit-go e aparece no painel de serviços do Lobby.',
        status: 'ativa',
      },
      {
        targetSlug: 'engine-room',
        label: 'Telemetria de runners',
        description: 'Acompanhar disco, carga e contêineres dos nós de build diretamente no Engine Room.',
        status: 'planejada',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8580 http://127.0.0.1:4580',
    caddySnippet: `homelab.mesh.seudominio.com:8580 {\n  reverse_proxy 127.0.0.1:4580\n}`,
    capabilities: ['git-push-ci', 'rootless-builds', 'local-attestations', 'git-mirrors'],
  },
  {
    slug: 'altspace',
    order: 16,
    name: 'AltSpace',
    tagline: 'Spaces, seletor de janelas, Exposé, Snap e Launchpad no macOS.',
    shortDescription:
      'Complemento nativo em Swift para macOS 14+: troque de Space sem atraso, visualize todas as janelas, organize telas por monitor e controle pelo Launchpad ou MCP local.',
    longDescription:
      `O AltSpace é o app complementar de produtividade para macOS do ${BRAND.name}, escrito em Swift (SwiftUI e AppKit) e publicado sob licença aberta (GPL-3.0-or-later) em altspace.diegobarreto.dev. Ele reúne visão geral de todos os Spaces com prévias ao vivo, troca instantânea sem animação lenta, seletor de janelas e apps (⌥Tab / ⌘Tab), Exposé, Snap estilo Rectangle com arrasto estilo Swift Shift, Launchpad completo, perfis por combinação de monitores e automação local via altspace:// e MCP — sem conta e sem telemetria.`,
    replaces: 'Mission Control / AltTab / Rectangle / Swift Shift / Launchpad',
    category: 'produtividade',
    categoryLabel: 'Produtividade & Conhecimento',
    tailnetPorts: '8590–8592',
    primaryPort: 8590,
    localEndpoint: '127.0.0.1:4590',
    ports: [
      {
        tailnetPort: '8590',
        localPort: '127.0.0.1:4590',
        service: 'AltSpace Companion (controle local e integração opcional na malha)',
        friendAccess: 'Não (exclusivo do dono do Mac)',
      },
    ],
    scheme: 'altspace://',
    bundleId: 'org.selfstream.altspace',
    suiteIds: 'adotado',
    friendAccessSummary: 'Não — controle de janelas e Spaces exclusivo do dono.',
    platforms: ['macOS'],
    // Conferido em apps/altspace@c9f2178: app nativo Swift (SwiftUI + AppKit) para macOS 14+ e servidor MCP local em Node.
    stack: ['App nativo macOS em Swift (SwiftUI + AppKit)', 'Sparkle para atualizações automáticas', 'Servidor MCP local opcional para automação'],
    repoName: 'altspace',
    sourcePublic: true,
    features: [
      {
        title: 'Visão geral de Spaces com prévias ao vivo',
        description:
          'Veja todos os desktops de cada monitor em um só painel, dê nome, ícone e cor a cada Space, busque janelas e arraste entre mesas.',
      },
      {
        title: 'Troca instantânea e seletor ⌥Tab / ⌘Tab',
        description:
          'Alterne de Space sem a animação lenta do sistema e navegue por todas as janelas abertas com busca e ações rápidas.',
      },
      {
        title: 'Exposé, Snap e Launchpad modular',
        description:
          'Cada recurso é um módulo independente: Snap estilo Rectangle, arrasto de janelas estilo Swift Shift, Exposé por app ou geral e Launchpad com pastas e busca.',
      },
      {
        title: 'Ambientes por monitor e automação MCP',
        description:
          'Salva layouts por arranjo de monitores, oferece esquema altspace:// e expõe servidor MCP local sem tocar na internet.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'caddy'],
    distribution: [
      { channel: 'Homebrew', status: 'pipeline', note: 'DMG universal no GitHub Releases e cask via BarretoDiego/homebrew-tap' },
      { channel: 'Docker (GHCR)', status: 'nao-aplicavel', note: 'Aplicativo nativo de barra de menus para macOS 14+' },
      { channel: 'App Store', status: 'nao-aplicavel', note: 'Usa APIs de Acessibilidade e Spaces fora do sandbox da Mac App Store' },
      { channel: 'Google Play', status: 'nao-aplicavel', note: 'Exclusivo para macOS' },
      { channel: 'F-Droid', status: 'nao-aplicavel', note: 'Exclusivo para macOS' },
    ],
    integrations: [
      {
        targetSlug: 'lobby',
        label: 'Descoberta e Companion',
        description: 'Integrar o Companion na porta 8590 com descoberta e Pareamento Único via Lobby.',
        status: 'planejada',
      },
      {
        targetSlug: 'engine-room',
        label: 'Gestão do nó Mac',
        description: 'Acompanhar sessões e estado do Mac gerenciado pelo AltSpace junto aos nós do Engine Room.',
        status: 'planejada',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8590 http://127.0.0.1:4590',
    caddySnippet: `homelab.mesh.seudominio.com:8590 {\n  reverse_proxy 127.0.0.1:4590\n}`,
    capabilities: ['spaces-overview', 'window-switcher', 'snap-tiling', 'mcp-automation'],
  },
  {
    slug: 'homelab-controller',
    order: 17,
    name: 'Home Lab',
    tagline: 'Cockpit nativo macOS para controlar hosts Linux e Mac via SSH, RDP e Tailscale.',
    shortDescription:
      'App de barra de menus e janela completa em SwiftUI para macOS: área de trabalho remota RDP com tela virtual sem monitor físico, CPU/GPU/RAM/SMART, Docker, systemd, manutenção e Wake-on-LAN.',
    longDescription:
      `O Home Lab é o cockpit nativo para macOS do ${BRAND.name}, escrito em Swift (SwiftUI + AppKit). Ele monitora e controla máquinas Linux com GNOME e outros Macs pela sua rede privada sem precisar deixar portas abertas: tudo passa por SSH, com área de trabalho remota RDP usando tela virtual (funciona sem monitor ligado no servidor), métricas de CPU/RAM/GPU/discos/SMART, gestão de systemd e containers Docker, limpeza de cache, explorador de memória, orquestrador de dispositivos na LAN com Wake-on-LAN, controle de consoles/TVs e agente de host empacotado em .deb.`,
    replaces: 'Cockpit Web / Portainer / clientes RDP e SSH separados',
    category: 'nucleo-infra',
    categoryLabel: 'Hub & Infraestrutura',
    tailnetPorts: 'SSH / RDP',
    primaryPort: null,
    localEndpoint: 'SSH (:22) + GNOME RDP (:3389 / :3390)',
    ports: [
      {
        tailnetPort: 'SSH / 3389–3390',
        localPort: 'SSH + GNOME RDP',
        service: 'Home Lab (controle completo por SSH, túnel automático e sessão RDP com tela virtual)',
        friendAccess: 'Não (exclusivo do dono)',
      },
    ],
    scheme: 'homelab-controller://',
    bundleId: 'com.codex.homelab.app',
    suiteIds: 'em-migracao',
    friendAccessSummary: 'Não — painel administrativo completo de máquinas e rede, restrito ao dono.',
    platforms: ['macOS', 'Linux', 'Homelab'],
    // Conferido em apps/homelab-controller@e488006: app nativo SwiftUI/AppKit universal (arm64 + x86_64) e agentes Python (homelab-host.py / homelab-mac.py).
    stack: ['App nativo macOS em Swift (SwiftUI + AppKit, universal arm64/x86_64)', 'Agentes de host em Python 3 (Linux .deb e macOS)', 'FreeRDP + SSH com credenciais no Keychain do Mac', 'Auto-atualizador nativo com verificação SHA-256 via GitHub Releases'],
    repoName: 'homelab-controller',
    sourcePublic: true,
    features: [
      {
        title: 'RDP com tela virtual (headless)',
        description:
          'Conecta na sessão GNOME ativa ou no login remoto escolhendo resolução, múltiplos monitores virtuais ou espelhamento físico — mesmo sem monitor conectado ao servidor.',
      },
      {
        title: 'Saúde do host, GPU, RAM e Hardware SMART',
        description:
          'Acompanhe CPU, temperatura, VRAM da GPU, pressão de memória (PSI), pentes por slot, discos SMART/NVMe, sensores, PCI/USB e recomendações de upgrade.',
      },
      {
        title: 'Serviços, Docker, Rede e Manutenção',
        description:
          'Controle unidades systemd, containers e imagens Docker, portas abertas com túnel SSH em um clique, UFW, Tailscale Serve, túneis Cloudflare e limpeza de caches.',
      },
      {
        title: 'Orquestrador de LAN, Wake-on-LAN e multiambientes',
        description:
          'Gerencie vários servidores Linux, Macs (com desbloqueio de FileVault), Raspberry Pi, Smart TVs e consoles na rede local, cada um com certificado fixado no Keychain.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'docker', 'python'],
    distribution: [
      { channel: 'Homebrew', status: 'pipeline', note: 'DMG universal publicado em GitHub Releases (v5.6.0) e cask em BarretoDiego/homebrew-tap' },
      { channel: 'Docker (GHCR)', status: 'nao-aplicavel', note: 'Aplicativo nativo macOS + pacote .deb para hosts Debian/Ubuntu' },
      { channel: 'App Store', status: 'nao-aplicavel', note: 'Invoca SSH, FreeRDP e Keychain fora do sandbox da Mac App Store' },
      { channel: 'Google Play', status: 'nao-aplicavel', note: 'Exclusivo para macOS (controlando hosts Linux/Mac)' },
      { channel: 'F-Droid', status: 'nao-aplicavel', note: 'Exclusivo para macOS' },
    ],
    integrations: [
      {
        targetSlug: 'engine-room',
        label: 'Agente HTTP :7420 nos nós',
        description: 'Conversa com o agente Rust do Engine Room na porta 7420 para análise profunda de disco, jobs em segundo plano, ponte Raspberry Pi e gestão de aparelhos Android.',
        status: 'ativa',
      },
      {
        targetSlug: 'lobby',
        label: 'Descoberta na malha',
        description: 'Integrar os ambientes e saúde dos hosts gerenciados ao painel central do Lobby.',
        status: 'planejada',
      },
    ],
    tailscaleServeCmd: `# Comunicação direta via SSH na malha (sem expor porta extra)\nbrew install --cask barretodiego/tap/homelab-controller`,
    caddySnippet: `# O Home Lab fala direto via SSH e FreeRDP dentro da malha Tailscale/Headscale.
# No host Debian/Ubuntu, opcionalmente instale o pacote:
# sudo apt install ./homelab-host_1.4_all.deb && homelab-host setup`,
    capabilities: ['virtual-rdp', 'hardware-smart', 'docker-systemd', 'lan-wol'],
  },
  {
    slug: 'obtura',
    order: 18,
    name: 'Obtura',
    tagline: 'Câmera Android, laboratório digital e escola de fotografia.',
    shortDescription: 'Fotografe em RAW, revele com 35 receitas e pratique composição com missões e um atlas de locais.',
    longDescription: 'O Obtura reúne câmera manual, edição de fotos e formação fotográfica no Android. O Companion leva as capturas à Darkroom no computador pela sua rede privada, com análise e ferramentas de revelação.',
    replaces: 'Câmera manual, editor de fotos e caderno de campo',
    category: 'midia',
    categoryLabel: 'Fotografia',
    tailnetPorts: '8600',
    primaryPort: 8600,
    localEndpoint: '127.0.0.1:4600',
    ports: [{ tailnetPort: '8600', localPort: '127.0.0.1:4600', service: 'Companion e Darkroom', friendAccess: 'Aparelhos aprovados no pareamento' }],
    scheme: 'obtura://',
    bundleId: 'org.selfstream.obtura',
    suiteIds: 'adotado',
    friendAccessSummary: 'Acesso individual para aparelhos aprovados na rede privada.',
    platforms: ['Android', 'Web PWA', 'Linux', 'macOS', 'Homelab'],
    // Conferido em apps/obtura@4797125: APK ARM64 na release v0.1.0, Companion Rust com Darkroom Web,
    // 35 receitas e 530 localidades no Atlas; licença AGPL-3.0-or-later.
    stack: ['React Native e Expo', 'Android Camera2 e Kotlin', 'C++ para telemetria e edição', 'Rust e Axum no Companion'],
    repoName: 'obtura',
    sourcePublic: true,
    features: [
      { title: 'Câmera no seu ritmo', description: 'Comece no automático ou use os modos Guiado e Pro para ajustar foco, tempo, ISO e balanço de branco. Use RAW DNG, bracketing e câmeras simultâneas conforme as capacidades do aparelho.' },
      { title: 'Revelação com 35 receitas', description: 'Explore retrato, rua, paisagem, baixa luz, P&B e texturas. Ajuste curvas, cor, grão, difusão e halos, compare Antes/Depois e preserve o original ao salvar.' },
      { title: 'Academia com prática em campo', description: 'Há 120 microaulas, 24 missões rápidas, estudos de fotógrafos e 530 localidades no Atlas. Encontre referências de composição, luz e ângulos para fotografar.' },
      { title: 'Darkroom no computador', description: 'Sincronize pela sua malha, consulte metadados e exporte sidecars XMP. A Darkroom mede exposição, cor e nitidez para sugerir ajustes.' },
      { title: 'Retrato e profundidade', description: 'A edição local de retratos usa segmentação de pessoa no Android. Na Darkroom, aplique desfoque com um mapa de profundidade fornecido e controle a faixa de foco.' },
      { title: 'Integração Android', description: 'Use widgets, atalhos, botão de volume e feedback háptico. A integração com o atalho de câmera e a tela bloqueada depende das opções do aparelho.' },
      { title: 'Visor ao vivo e elenco de câmeras', description: 'Troque entre as lentes físicas, ative câmeras paralelas com PiP e veja composição, histograma, zebra, foco e efeitos da receita reagirem na hora; no Android, a prévia ao vivo aplica o look de forma simplificada.' },
      { title: 'Desempenho nativo e háptica', description: 'Telemetria do visor em C++ NEON e revelação RAW em C++20 no aparelho, somadas a obturador usinado, texturas táteis e vibração calibrada para o motor linear do Galaxy S24.' },
    ],
    dependencies: ['tailscale', 'headscale', 'wireguard', 'caddy', 'rust-axum'],
    distribution: [
      { channel: 'Google Play', status: 'planejado', note: 'A versão Android é distribuída como APK no GitHub Releases.' },
      { channel: 'F-Droid', status: 'planejado', note: 'O código está disponível para compilação.' },
      { channel: 'Docker (GHCR)', status: 'pipeline', note: 'Dockerfile e Compose disponíveis no repositório para build do Companion.' },
    ],
    integrations: [
      { targetSlug: 'revela-photos', label: 'Exportação para a inbox do Revela', description: 'O Companion pode entregar cópias à pasta compartilhada configurada pelo operador. A importação e o backup externo são fluxos próprios do Revela.', status: 'ativa' },
      { targetSlug: 'lobby', label: 'Descoberta do serviço', description: 'O Companion anuncia o manifesto e usa o protocolo de pareamento v2 da Suite.', status: 'ativa' },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8600 http://127.0.0.1:4600',
    caddySnippet: `homelab.mesh.seudominio.com:8600 {\n  reverse_proxy 127.0.0.1:4600\n}`,
    capabilities: ['camera2', 'raw-dng', 'film-recipes', 'photo-academy', 'darkroom', 'pairing-v2'],
  },
  {
    slug: 'cadencia',
    order: 19,
    name: 'Cadência',
    tagline: 'Treino de força, ciclismo e saúde com biomecânica em C++20.',
    shortDescription:
      'Registre treinos, consulte 57 exercícios com anatomia, acompanhe volume e prontidão e receba os treinos na agenda.',
    longDescription:
      `O Cadência é o estúdio pessoal de treino do ${BRAND.name}: guia de 57 exercícios em pt-BR, rotinas A–D em 7 fases (6 meses + manutenção), agenda com notificações e feed .ics para o Almanaque, dupla progressão, volume muscular e prontidão ACWR calculados em C++20, medidas corporais e guia nutricional. O Companion em Rust sincroniza o app mobile e o PWA pela rede privada com Pareamento v2, e o Cadência Desktop para macOS é um app nativo em Rust (Tauri 2) com Companion, motor e interface embutidos, sem navegador.`,
    replaces: 'Planilhas de treino, apps de fitness e caderno de academia',
    category: 'saude',
    categoryLabel: 'Saúde & Treino',
    tailnetPorts: '8610–8612',
    primaryPort: 8610,
    localEndpoint: '127.0.0.1:4610',
    ports: [
      {
        tailnetPort: '8610',
        localPort: '127.0.0.1:4610',
        service: 'Cadência Companion Hub (API REST + motor C++20 + Web PWA + SSE + Pareamento v2 + feed .ics)',
        friendAccess: 'Aparelhos aprovados no pareamento',
      },
      {
        tailnetPort: '8611',
        localPort: '127.0.0.1:4611',
        service: 'Cadência Analytics / Worker (reservado)',
        friendAccess: 'Não (exclusivo do dono)',
      },
      {
        tailnetPort: '8612',
        localPort: '127.0.0.1:4612',
        service: 'Cadência Admin (reservado)',
        friendAccess: 'Não (exclusivo do dono)',
      },
    ],
    scheme: 'cadencia://',
    bundleId: 'org.selfstream.cadencia',
    suiteIds: 'adotado',
    friendAccessSummary: 'Acesso individual para aparelhos aprovados na rede privada.',
    platforms: ['Android', 'iOS', 'Web PWA', 'Linux', 'macOS', 'Homelab'],
    // Conferido em apps/cadencia@local: pasta local ainda sem repositório público em 2026-12-29;
    // motor C++20, Companion Rust + axum, app Expo e PWA Web servido pelo Companion.
    stack: [
      'Motor nativo C++20 (dupla progressão, volume, ACWR e busca fuzzy)',
      'Servidor Companion em Rust + Axum com FFI C++ e JNI',
      'App React Native + Expo (Android, iOS e Web)',
      'PWA Web zero-dependência servido pelo Companion',
    ],
    repoName: 'cadencia',
    sourcePublic: false,
    features: [
      {
        title: 'Guia de 57 exercícios',
        description:
          'Catálogo em português com músculos primário/secundário/terciário, cadência recomendada, respiração, erros comuns, variações e busca fuzzy tolerante a acentos.',
      },
      {
        title: 'Rotinas A–D e 7 fases',
        description:
          'Plano de 6 meses até a manutenção, com dupla progressão automática, registro de séries, cargas sugeridas e descanso guiado.',
      },
      {
        title: 'Agenda e lembretes',
        description:
          'Organize força, esporte e bike por dia e horário, remarque sessões e receba notificações nativas e lembretes antes do treino.',
      },
      {
        title: 'Feed .ics para o Almanaque',
        description:
          'Assine o calendário RFC 5545 com VALARM no Almanaque, Apple Calendar ou Google Agenda para levar os treinos para a sua agenda.',
      },
      {
        title: 'Métricas, volume e prontidão',
        description:
          'Acompanhe volume semanal por músculo, estimativa de 1RM, prontidão EWMA/ACWR, medidas corporais, sono e energia com o motor C++20.',
      },
      {
        title: 'Nutrição e suplementos',
        description:
          'Plano alimentar flexível de 6 refeições, check-in diário e guia de suplementos baseado em evidências, com hidratação e metas.',
      },
      {
        title: 'Companion Rust, app desktop e Pareamento v2',
        description:
          'No macOS, o Cadência Desktop (Rust + Tauri v2) embute Companion, motor C++20 e interface sem navegador. Sincronize app e PWA pela malha privada com HMAC-SHA256 (vetor 625877), SSE em tempo real, backup JSON e modo demonstração.',
      },
    ],
    dependencies: ['tailscale', 'wireguard', 'headscale', 'caddy', 'rust-axum', 'expo'],
    distribution: [
      {
        channel: 'Google Play',
        status: 'planejado',
        note: 'Em preparação: app Expo compila localmente; publicação ainda não iniciada.',
      },
      {
        channel: 'F-Droid',
        status: 'planejado',
        note: 'Em preparação, sem publicação de APK.',
      },
      {
        channel: 'App Store',
        status: 'planejado',
        note: 'Em preparação, sem publicação.',
      },
      {
        channel: 'Docker (GHCR)',
        status: 'planejado',
        note: 'Compose presente no repositório; imagem ainda não publicada.',
      },
      {
        channel: 'Homebrew',
        status: 'nao-aplicavel',
        note: 'O Companion roda como binário do servidor e o PWA é servido por ele.',
      },
    ],
    integrations: [
      {
        targetSlug: 'almanaque',
        label: 'Agenda via feed .ics',
        description:
          'O Companion publica /v1/calendar.ics em RFC 5545 com VALARM para assinatura direta no Almanaque, Apple Calendar ou Google Agenda.',
        status: 'ativa',
      },
      {
        targetSlug: 'lobby',
        label: 'Descoberta e pareamento',
        description:
          'Anuncia /.well-known/suite-service.json e usa o protocolo de pareamento v2 da suíte para conectar aparelhos.',
        status: 'ativa',
      },
    ],
    tailscaleServeCmd: 'tailscale serve --bg --https=8610 http://127.0.0.1:4610',
    caddySnippet: `homelab.mesh.seudominio.com:8610 {\n  reverse_proxy 127.0.0.1:4610\n}`,
    capabilities: [
      'workout-catalog',
      'double-progression',
      'acwr-readiness',
      'ics-calendar',
      'nutrition-guide',
      'pairing-v2',
    ],
  },
];

export function getAppBySlug(slug: string): SuiteApp | undefined {
  return SUITE_APPS.find((app) => app.slug === slug);
}

export const APP_CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'nucleo-infra', label: 'Hub & Infraestrutura' },
  { id: 'midia', label: 'Mídia & Cultura' },
  { id: 'produtividade', label: 'Produtividade & Conhecimento' },
  { id: 'saude', label: 'Saúde & Treino' },
] as const;
