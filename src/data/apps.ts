export type AppCategory = 'nucleo-infra' | 'midia' | 'produtividade';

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
    repoName: 'nucleo',
    sourcePublic: false,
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
    repoName: 'fototeca',
    sourcePublic: false,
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
    repoName: 'cinemateca',
    sourcePublic: false,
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
    repoName: 'discoteca',
    sourcePublic: false,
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
    repoName: 'biblioteca',
    sourcePublic: false,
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
    sourcePublic: false,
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
    repoName: 'arquivoteca',
    sourcePublic: false,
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
    repoName: 'caderno',
    sourcePublic: false,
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
    repoName: 'hemeroteca',
    sourcePublic: false,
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
    repoName: 'agenda',
    sourcePublic: false,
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
    repoName: 'homelab',
    sourcePublic: false,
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
    sourcePublic: false,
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
];

export function getAppBySlug(slug: string): SuiteApp | undefined {
  return SUITE_APPS.find((app) => app.slug === slug);
}

export const APP_CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'nucleo-infra', label: 'Hub & Infraestrutura' },
  { id: 'midia', label: 'Mídia & Cultura' },
  { id: 'produtividade', label: 'Produtividade & Conhecimento' },
] as const;
