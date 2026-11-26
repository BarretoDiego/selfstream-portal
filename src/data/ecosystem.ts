export type EcosystemCategory =
  | 'rede'
  | 'midia'
  | 'ia-busca'
  | 'clientes-infra'
  | 'protocolos';

export interface EcosystemProject {
  id: string;
  name: string;
  category: EcosystemCategory;
  url: string;
  repoUrl?: string;
  /** Identificador SPDX (ou combinação) da licença do projeto. */
  license: string;
  summary: string;
  roleInSuite: string;
  /** Slugs dos apps que usam o projeto. Lista vazia: usado só por este portal. */
  usedBy: string[];
}

export const ECOSYSTEM_CATEGORIES: Record<
  EcosystemCategory,
  { label: string; description: string }
> = {
  rede: {
    label: 'Rede mesh, DNS e proxy reverso',
    description:
      'Camada criptografada ponto a ponto, descoberta privada de nós e TLS automático sem abrir portas públicas.',
  },
  midia: {
    label: 'Mídia, transcodificação e catalogação',
    description:
      'Motores de áudio lossless, vídeo HLS, imagens, downloads e organização de acervo.',
  },
  'ia-busca': {
    label: 'IA local, voz e indexação',
    description:
      'Transcrição, síntese de audiobooks, OCR e busca semântica sem enviar dados para terceiros.',
  },
  'clientes-infra': {
    label: 'Linguagens, frameworks, banco e contêineres',
    description:
      'A base em que os servidores, os apps e este portal são escritos e empacotados.',
  },
  protocolos: {
    label: 'Clientes compatíveis',
    description:
      'Apps consolidados da comunidade que conversam com a suite por protocolos abertos.',
  },
};

const ALL_SERVER_APPS = [
  'lobby',
  'revela-photos',
  'matine',
  'vitrola',
  'lume-books',
  'dita',
  'bau-drive',
  'nota-bene',
  'folio',
  'almanaque',
  'engine-room',
  'enxame',
];

export const ECOSYSTEM_PROJECTS: readonly EcosystemProject[] = [
  // Rede
  {
    id: 'tailscale',
    name: 'Tailscale',
    category: 'rede',
    url: 'https://tailscale.com',
    repoUrl: 'https://github.com/tailscale/tailscale',
    license: 'BSD-3-Clause (cliente)',
    summary: 'Rede mesh privada sobre WireGuard, com MagicDNS e HTTPS automático.',
    roleInSuite:
      'Base do Modo Easy: conecta os aparelhos sem abrir portas no roteador, publica cada app com tailscale serve e isola amigos com Sharing + Grants. O Lobby lê os nós pelo tailscale status.',
    usedBy: ALL_SERVER_APPS,
  },
  {
    id: 'headscale',
    name: 'Headscale',
    category: 'rede',
    url: 'https://headscale.net',
    repoUrl: 'https://github.com/juanfont/headscale',
    license: 'BSD-3-Clause',
    summary: 'Servidor de coordenação compatível com o Tailscale, auto-hospedado.',
    roleInSuite:
      'Base do Modo Full Self-Hosted: substitui o plano de controle da Tailscale por um servidor seu, com MagicDNS no seu domínio. O Lobby gera as ACLs em HuJSON.',
    usedBy: ['lobby'],
  },
  {
    id: 'caddy',
    name: 'Caddy',
    category: 'rede',
    url: 'https://caddyserver.com',
    repoUrl: 'https://github.com/caddyserver/caddy',
    license: 'Apache-2.0',
    summary: 'Servidor web e proxy reverso com HTTPS automático via Let’s Encrypt.',
    roleInSuite:
      'No Modo Full Self-Hosted, termina o TLS no seu domínio para os serviços que escutam em 127.0.0.1. O Lobby exporta um Caddyfile pronto.',
    usedBy: ['lobby', 'revela-photos', 'matine', 'vitrola', 'lume-books', 'bau-drive', 'nota-bene', 'folio', 'almanaque'],
  },
  {
    id: 'wireguard',
    name: 'WireGuard',
    category: 'rede',
    url: 'https://www.wireguard.com',
    repoUrl: 'https://git.zx2c4.com/wireguard-go',
    license: 'MIT (wireguard-go) / GPL-2.0-only (módulo do kernel)',
    summary: 'Protocolo de VPN moderno, enxuto e auditável.',
    roleInSuite:
      'Transporte criptografado por baixo do Tailscale e do Headscale em todos os nós da malha.',
    usedBy: ALL_SERVER_APPS,
  },

  // Mídia
  {
    id: 'navidrome',
    name: 'Navidrome',
    category: 'midia',
    url: 'https://www.navidrome.org',
    repoUrl: 'https://github.com/navidrome/navidrome',
    license: 'GPL-3.0-only',
    summary: 'Servidor pessoal de música compatível com a API OpenSubsonic.',
    roleInSuite:
      'Motor de streaming e biblioteca do Vitrola na porta 8470, com contas próprias para amigos e transcodificação sob demanda.',
    usedBy: ['vitrola'],
  },
  {
    id: 'beets',
    name: 'beets',
    category: 'midia',
    url: 'https://beets.io',
    repoUrl: 'https://github.com/beetbox/beets',
    license: 'MIT',
    summary: 'Catalogador de bibliotecas musicais integrado ao MusicBrainz.',
    roleInSuite:
      'Corrige metadados, capas, letras e ReplayGain antes de a música entrar no acervo do Vitrola (porta 8472, só o dono).',
    usedBy: ['vitrola'],
  },
  {
    id: 'lidarr',
    name: 'Lidarr',
    category: 'midia',
    url: 'https://lidarr.audio',
    repoUrl: 'https://github.com/Lidarr/Lidarr',
    license: 'GPL-3.0-only',
    summary: 'Gestor de discografias e lançamentos musicais.',
    roleInSuite:
      'Serviço administrativo do Vitrola (porta 8471, só o dono), sincronizado pela API para acompanhar discografias.',
    usedBy: ['vitrola'],
  },
  {
    id: 'filebrowser',
    name: 'File Browser',
    category: 'midia',
    url: 'https://filebrowser.org',
    repoUrl: 'https://github.com/filebrowser/filebrowser',
    license: 'Apache-2.0',
    summary: 'Interface web leve para administrar pastas no servidor.',
    roleInSuite:
      'Ferramenta administrativa do Vitrola (porta 8473, só o dono) para inspecionar e arrumar as pastas de áudio.',
    usedBy: ['vitrola'],
  },
  {
    id: 'transmission',
    name: 'Transmission',
    category: 'midia',
    url: 'https://transmissionbt.com',
    repoUrl: 'https://github.com/transmission/transmission',
    license: 'GPL-2.0-only OR GPL-3.0-only',
    summary: 'Cliente BitTorrent leve com interface web.',
    roleInSuite:
      'Faz parte da pilha Docker Compose do Vitrola, ao lado do Lidarr, para baixar lançamentos acompanhados.',
    usedBy: ['vitrola'],
  },
  {
    id: 'aria2',
    name: 'aria2',
    category: 'midia',
    url: 'https://aria2.github.io',
    repoUrl: 'https://github.com/aria2/aria2',
    license: 'GPL-2.0-or-later',
    summary: 'Utilitário de download multiprotocolo (HTTP, BitTorrent, Metalink).',
    roleInSuite:
      'Motor opcional dos agentes do Enxame quando é preciso DHT, magnets sem WebSeed ou Metalink.',
    usedBy: ['enxame'],
  },
  {
    id: 'ffmpeg',
    name: 'FFmpeg',
    category: 'midia',
    url: 'https://ffmpeg.org',
    repoUrl: 'https://git.ffmpeg.org/ffmpeg.git',
    license: 'LGPL-2.1-or-later (builds GPL-2.0-or-later)',
    summary: 'Processamento de áudio, vídeo e imagem.',
    roleInSuite:
      'HLS por hardware (NVENC/VAAPI) no Matinê, prévias de vídeo no Revela Photos, ReplayGain e podcasts no Vitrola, figurinhas animadas no Dita Keyboard, áudio dos audiobooks no Lume Books e junção de áudio e vídeo no Folio.',
    usedBy: ['revela-photos', 'matine', 'vitrola', 'lume-books', 'dita', 'folio'],
  },
  {
    id: 'hls-js',
    name: 'hls.js',
    category: 'midia',
    url: 'https://github.com/video-dev/hls.js',
    repoUrl: 'https://github.com/video-dev/hls.js',
    license: 'Apache-2.0',
    summary: 'Reprodutor HLS em JavaScript para o navegador.',
    roleInSuite: 'Toca no navegador os fluxos HLS adaptativos que o Matinê gera na sala de projeção.',
    usedBy: ['matine'],
  },
  {
    id: 'yt-dlp',
    name: 'yt-dlp',
    category: 'midia',
    url: 'https://github.com/yt-dlp/yt-dlp',
    repoUrl: 'https://github.com/yt-dlp/yt-dlp',
    license: 'Unlicense',
    summary: 'Extrator de áudio e vídeo de linha de comando para centenas de sites.',
    roleInSuite:
      'Baixa vídeos longos para ver offline no Folio, atualiza podcasts no Vitrola, roda tarefas de vídeo nos agentes do Enxame e resolve a busca de links do Dita Keyboard.',
    usedBy: ['folio', 'vitrola', 'enxame', 'dita'],
  },
  {
    id: 'readability',
    name: 'Mozilla Readability',
    category: 'midia',
    url: 'https://github.com/mozilla/readability',
    repoUrl: 'https://github.com/mozilla/readability',
    license: 'Apache-2.0',
    summary: 'Biblioteca do Modo Leitura do Firefox para extrair o texto de artigos.',
    roleInSuite:
      'Extrai texto, imagens e metadados das páginas salvas no Folio para leitura limpa e exportação em EPUB.',
    usedBy: ['folio'],
  },
  {
    id: 'epubjs',
    name: 'epub.js',
    category: 'midia',
    url: 'https://github.com/futurepress/epub.js',
    repoUrl: 'https://github.com/futurepress/epub.js',
    license: 'BSD-2-Clause',
    summary: 'Renderizador de EPUB para o navegador.',
    roleInSuite: 'Motor do leitor de livros do Lume Books, inclusive offline.',
    usedBy: ['lume-books'],
  },
  {
    id: 'sharp',
    name: 'sharp (libvips)',
    category: 'midia',
    url: 'https://sharp.pixelplumbing.com',
    repoUrl: 'https://github.com/lovell/sharp',
    license: 'Apache-2.0 (libvips: LGPL-2.1-or-later)',
    summary: 'Processamento de imagens rápido para Node.js.',
    roleInSuite:
      'Gera as miniaturas e prévias do Revela Photos. Também converte as capturas deste portal para WebP.',
    usedBy: ['revela-photos'],
  },
  {
    id: 'libheif',
    name: 'libheif',
    category: 'midia',
    url: 'https://github.com/strukturag/libheif',
    repoUrl: 'https://github.com/strukturag/libheif',
    license: 'LGPL-3.0-or-later',
    summary: 'Decodificador de imagens HEIF/HEIC.',
    roleInSuite: 'Converte as fotos HEIC do iPhone para gerar miniaturas e prévias no Revela Photos.',
    usedBy: ['revela-photos'],
  },
  {
    id: 'exiftool',
    name: 'ExifTool',
    category: 'midia',
    url: 'https://exiftool.org',
    repoUrl: 'https://github.com/exiftool/exiftool',
    license: 'Artistic-1.0-Perl OR GPL-1.0-or-later',
    summary: 'Leitor e editor de metadados de imagens e vídeos.',
    roleInSuite: 'Lê os metadados de arquivos RAW e vídeos que chegam ao Revela Photos.',
    usedBy: ['revela-photos'],
  },
  {
    id: 'poppler',
    name: 'Poppler',
    category: 'midia',
    url: 'https://poppler.freedesktop.org',
    repoUrl: 'https://gitlab.freedesktop.org/poppler/poppler',
    license: 'GPL-2.0-or-later',
    summary: 'Biblioteca e utilitários de PDF (pdftotext, pdftoppm).',
    roleInSuite:
      'Extrai texto e gera prévias página a página dos PDFs no Baú Drive e rasteriza PDFs para o OCR na conversão em EPUB do Lume Books.',
    usedBy: ['bau-drive', 'lume-books'],
  },

  // IA, voz e indexação
  {
    id: 'ollama',
    name: 'Ollama',
    category: 'ia-busca',
    url: 'https://ollama.com',
    repoUrl: 'https://github.com/ollama/ollama',
    license: 'MIT',
    summary: 'Runtime local para modelos de linguagem e de embeddings.',
    roleInSuite:
      'Busca semântica (nomic-embed-text, Apache-2.0) e perguntas às notas (Llama 3.2, licença comunitária da Meta) no Nota Bene, e reescrita local de texto no Dita Keyboard.',
    usedBy: ['nota-bene', 'dita'],
  },
  {
    id: 'tesseract',
    name: 'Tesseract OCR',
    category: 'ia-busca',
    url: 'https://tesseract-ocr.github.io',
    repoUrl: 'https://github.com/tesseract-ocr/tesseract',
    license: 'Apache-2.0',
    summary: 'Motor de OCR open source com suporte a vários idiomas.',
    roleInSuite:
      'Extrai o texto de recibos, contratos e PDFs digitalizados no Baú Drive e de PDFs escaneados convertidos em EPUB pelo Lume Books.',
    usedBy: ['bau-drive', 'lume-books'],
  },
  {
    id: 'kokoro',
    name: 'Kokoro TTS',
    category: 'ia-busca',
    url: 'https://huggingface.co/hexgrad/Kokoro-82M',
    repoUrl: 'https://github.com/hexgrad/kokoro',
    license: 'Apache-2.0',
    summary: 'Modelo leve de síntese de voz neural (82M parâmetros).',
    roleInSuite:
      'Narra os audiobooks do Lume Books no homelab, rodando pelo mlx-audio (MIT) no macOS ou pelo Speaches (MIT) no Linux, com Whisper para alinhar palavra a palavra.',
    usedBy: ['lume-books'],
  },
  {
    id: 'transcribe-cpp',
    name: 'transcribe.cpp e Qwen3-ASR',
    category: 'ia-busca',
    url: 'https://github.com/handy-computer/transcribe.cpp',
    repoUrl: 'https://github.com/QwenLM/Qwen3-ASR',
    license: 'MIT (transcribe.cpp) / Apache-2.0 (Qwen3-ASR)',
    summary: 'Reconhecimento de fala local, com aceleração Vulkan.',
    roleInSuite:
      'Ditado 100% local no relay do Dita Keyboard: nenhum byte de áudio sai do homelab.',
    usedBy: ['dita'],
  },

  // Linguagens, frameworks, banco e contêineres
  {
    id: 'node',
    name: 'Node.js',
    category: 'clientes-infra',
    url: 'https://nodejs.org',
    repoUrl: 'https://github.com/nodejs/node',
    license: 'MIT',
    summary: 'Runtime JavaScript com SQLite embutido (node:sqlite).',
    roleInSuite:
      'Roda os servidores do Lobby, Revela Photos, Matinê, Lume Books, Nota Bene, Folio e Almanaque e o relay do Dita Keyboard.',
    usedBy: ['lobby', 'revela-photos', 'matine', 'lume-books', 'dita', 'nota-bene', 'folio', 'almanaque'],
  },
  {
    id: 'python',
    name: 'Python',
    category: 'clientes-infra',
    url: 'https://www.python.org',
    repoUrl: 'https://github.com/python/cpython',
    license: 'PSF-2.0',
    summary: 'Linguagem de script com biblioteca padrão ampla.',
    roleInSuite:
      'Servidor do Vitrola, worker de audiobooks do Lume Books e rotinas de manutenção chamadas pelo agente do Engine Room.',
    usedBy: ['vitrola', 'lume-books', 'engine-room'],
  },
  {
    id: 'rust-axum',
    name: 'Rust, axum e Tokio',
    category: 'clientes-infra',
    url: 'https://www.rust-lang.org',
    repoUrl: 'https://github.com/tokio-rs/axum',
    license: 'MIT OR Apache-2.0 (Rust) / MIT (axum e Tokio)',
    summary: 'Linguagem de sistemas com servidor HTTP assíncrono.',
    roleInSuite:
      'Servidor do Baú Drive (com rusqlite) e agente dos nós do Engine Room. A CLI e o servidor MCP do Enxame também são escritos em Rust.',
    usedBy: ['bau-drive', 'engine-room'],
  },
  {
    id: 'go-chi',
    name: 'Go e chi',
    category: 'clientes-infra',
    url: 'https://go.dev',
    repoUrl: 'https://github.com/go-chi/chi',
    license: 'BSD-3-Clause (Go) / MIT (chi)',
    summary: 'Linguagem compilada e roteador HTTP leve.',
    roleInSuite:
      'Controlador e agentes do Enxame, com SQLite em Go puro (modernc.org/sqlite, BSD-3-Clause) e motor BitTorrent só com a biblioteca padrão.',
    usedBy: ['enxame'],
  },
  {
    id: 'fastify',
    name: 'Fastify',
    category: 'clientes-infra',
    url: 'https://fastify.dev',
    repoUrl: 'https://github.com/fastify/fastify',
    license: 'MIT',
    summary: 'Framework web rápido para Node.js.',
    roleInSuite: 'Servidor HTTP do Revela Photos, do Nota Bene e do Folio.',
    usedBy: ['revela-photos', 'nota-bene', 'folio'],
  },
  {
    id: 'express',
    name: 'Express',
    category: 'clientes-infra',
    url: 'https://expressjs.com',
    repoUrl: 'https://github.com/expressjs/express',
    license: 'MIT',
    summary: 'Framework web minimalista para Node.js.',
    roleInSuite: 'Servidor HTTP do Matinê, ao lado do ws para o Watch Party.',
    usedBy: ['matine'],
  },
  {
    id: 'react-vite',
    name: 'React e Vite',
    category: 'clientes-infra',
    url: 'https://react.dev',
    repoUrl: 'https://github.com/vitejs/vite',
    license: 'MIT',
    summary: 'Biblioteca de interface e ferramenta de build para a web.',
    roleInSuite: 'Base das Web PWAs de quase todos os apps da suite.',
    usedBy: ['lobby', 'revela-photos', 'matine', 'lume-books', 'bau-drive', 'nota-bene', 'folio', 'almanaque', 'enxame'],
  },
  {
    id: 'expo',
    name: 'Expo e React Native',
    category: 'clientes-infra',
    url: 'https://expo.dev',
    repoUrl: 'https://github.com/expo/expo',
    license: 'MIT',
    summary: 'Ecossistema para apps nativos de iOS e Android.',
    roleInSuite:
      'Base dos apps móveis, com Keychain/Keystore para os tokens de pareamento e módulos nativos próprios (Swift e Kotlin) onde é preciso.',
    usedBy: ['lobby', 'revela-photos', 'matine', 'vitrola', 'bau-drive', 'nota-bene', 'folio', 'almanaque', 'engine-room', 'enxame'],
  },
  {
    id: 'kotlin-compose',
    name: 'Kotlin e Jetpack Compose',
    category: 'clientes-infra',
    url: 'https://kotlinlang.org',
    repoUrl: 'https://github.com/JetBrains/kotlin',
    license: 'Apache-2.0',
    summary: 'Linguagem e toolkit de interface nativos do Android.',
    roleInSuite: 'Teclado Android (IME) do Dita Keyboard.',
    usedBy: ['dita'],
  },
  {
    id: 'tauri',
    name: 'Tauri',
    category: 'clientes-infra',
    url: 'https://tauri.app',
    repoUrl: 'https://github.com/tauri-apps/tauri',
    license: 'Apache-2.0 OR MIT',
    summary: 'Framework leve com núcleo em Rust para apps de desktop.',
    roleInSuite:
      'Dita Desktop (relay local e área de transferência da rede) e o app de desktop do Enxame, para macOS, Linux e Windows.',
    usedBy: ['dita', 'enxame'],
  },
  {
    id: 'sqlite',
    name: 'SQLite e FTS5',
    category: 'clientes-infra',
    url: 'https://www.sqlite.org',
    repoUrl: 'https://sqlite.org/src',
    license: 'blessing (domínio público)',
    summary: 'Banco embarcado em arquivo único, com busca de texto completo (FTS5).',
    roleInSuite:
      'Guarda catálogos, metadados, notas indexadas, documentos com OCR, eventos e filas sem servidor de banco: backups simples e atômicos.',
    usedBy: ['lobby', 'revela-photos', 'matine', 'vitrola', 'bau-drive', 'nota-bene', 'folio', 'almanaque', 'enxame'],
  },
  {
    id: 'docker',
    name: 'Docker e Compose',
    category: 'clientes-infra',
    url: 'https://www.docker.com',
    repoUrl: 'https://github.com/moby/moby',
    license: 'Apache-2.0',
    summary: 'Empacotamento e orquestração de serviços em contêineres.',
    roleInSuite:
      'Sobe os servidores no homelab (x86_64 e arm64) com volumes isolados e bind em 127.0.0.1. O Engine Room limpa imagens sem uso e reinicia contêineres.',
    usedBy: ['lobby', 'revela-photos', 'matine', 'vitrola', 'bau-drive', 'nota-bene', 'folio', 'almanaque', 'engine-room', 'enxame'],
  },
  {
    id: 'rclone',
    name: 'rclone',
    category: 'clientes-infra',
    url: 'https://rclone.org',
    repoUrl: 'https://github.com/rclone/rclone',
    license: 'MIT',
    summary: 'Sincronização e backup cifrado para dezenas de provedores de nuvem.',
    roleInSuite:
      'Cópia externa cifrada do Baú Drive, adaptador de redundância do Revela Photos e destino de entrega do Enxame.',
    usedBy: ['bau-drive', 'revela-photos', 'enxame'],
  },
  {
    id: 'astro',
    name: 'Astro',
    category: 'clientes-infra',
    url: 'https://astro.build',
    repoUrl: 'https://github.com/withastro/astro',
    license: 'MIT',
    summary: 'Framework web para sites de conteúdo, com HTML estático.',
    roleInSuite:
      'Gera este portal: HTML estático, sitemap, RSS e documentação em Markdown, com as fontes Bricolage Grotesque, Inter e JetBrains Mono (OFL-1.1).',
    usedBy: [],
  },

  // Clientes compatíveis
  {
    id: 'davx5',
    name: 'DAVx⁵',
    category: 'protocolos',
    url: 'https://www.davx5.com',
    repoUrl: 'https://github.com/bitfireAT/davx5-ose',
    license: 'GPL-3.0-only',
    summary: 'Sincronização CalDAV e CardDAV para Android.',
    roleInSuite:
      'Liga o Almanaque aos apps de Calendário e Contatos do Android; no iPhone e no Mac, a conexão é nativa.',
    usedBy: ['almanaque'],
  },
  {
    id: 'koreader',
    name: 'KOReader',
    category: 'protocolos',
    url: 'https://koreader.rocks',
    repoUrl: 'https://github.com/koreader/koreader',
    license: 'AGPL-3.0-only',
    summary: 'Leitor de e-books (EPUB, PDF, DjVu) para Kindle, Kobo e Android.',
    roleInSuite:
      'Sincroniza o progresso com o Lume Books pelo KOSync e navega na estante pelo catálogo OPDS.',
    usedBy: ['lume-books'],
  },
];

export function getEcosystemById(id: string): EcosystemProject | undefined {
  return ECOSYSTEM_PROJECTS.find((p) => p.id === id);
}
