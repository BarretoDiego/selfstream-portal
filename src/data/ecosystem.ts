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
  license: string;
  summary: string;
  roleInSuite: string;
  usedBy: string[]; // app slugs
}

export const ECOSYSTEM_CATEGORIES: Record<
  EcosystemCategory,
  { label: string; description: string }
> = {
  rede: {
    label: 'Rede Mesh, DNS & Reverse Proxy',
    description:
      'Camada criptografada ponto a ponto, descoberta privada de nós, TLS automático e controle fino de saída.',
  },
  midia: {
    label: 'Mídia, Transcodificação & Catalogação',
    description:
      'Motores especializados de áudio lossless, vídeo adaptativo HLS, captura offline e organização de acervo.',
  },
  'ia-busca': {
    label: 'IA Local, Voz & Indexação',
    description:
      'Transcrição local, síntese de audiobooks, OCR de documentos e busca semântica sem enviar dados para terceiros.',
  },
  'clientes-infra': {
    label: 'Plataformas de App, Banco & Contêineres',
    description:
      'Fundação multiplataforma para entregar apps nativos leves e servidores reprodutíveis em qualquer homelab.',
  },
  protocolos: {
    label: 'Protocolos Abertos & Clientes Compatíveis',
    description:
      'Interoperabilidade com clientes consolidados da comunidade para evitar lock-in em qualquer camada.',
  },
};

export const ECOSYSTEM_PROJECTS: readonly EcosystemProject[] = [
  {
    id: 'tailscale',
    name: 'Tailscale',
    category: 'rede',
    url: 'https://tailscale.com',
    repoUrl: 'https://github.com/tailscale/tailscale',
    license: 'BSD-3-Clause (clientes) / Serviço gerenciado',
    summary: 'Rede mesh privada baseada em WireGuard com MagicDNS e HTTPS automático.',
    roleInSuite:
      'Viabiliza o Modo Easy da suite: conecta todos os aparelhos sem abrir portas no roteador, emite TLS automático (*.ts.net) via tailscale serve e isola amigos com Tailscale Sharing + Grants.',
    usedBy: [
      'nucleo',
      'fototeca',
      'cinemateca',
      'discoteca',
      'biblioteca',
      'dita',
      'arquivoteca',
      'caderno',
      'hemeroteca',
      'agenda',
      'homelab',
      'network-console',
    ],
  },
  {
    id: 'headscale',
    name: 'Headscale',
    category: 'rede',
    url: 'https://headscale.net',
    repoUrl: 'https://github.com/juanfont/headscale',
    license: 'BSD-3-Clause',
    summary: 'Implementação open source e auto-hospedada do servidor de coordenação do Tailscale.',
    roleInSuite:
      'Coração do Modo Full Self-Hosted: substitui completamente o servidor de controle da Tailscale por uma instância sob seu domínio, com MagicDNSSuffix próprio e ACLs em HuJSON.',
    usedBy: ['nucleo', 'homelab', 'network-console'],
  },
  {
    id: 'caddy',
    name: 'Caddy',
    category: 'rede',
    url: 'https://caddyserver.com',
    repoUrl: 'https://github.com/caddyserver/caddy',
    license: 'Apache-2.0',
    summary: 'Servidor web e proxy reverso moderno com HTTPS automático via Let’s Encrypt.',
    roleInSuite:
      'No Modo Full Self-Hosted com Headscale, termina TLS com certificados válidos (HTTP-01 ou DNS-01) para todos os serviços em 127.0.0.1 e preserva cabeçalhos X-Forwarded-For para rate limiting.',
    usedBy: [
      'nucleo',
      'fototeca',
      'cinemateca',
      'discoteca',
      'biblioteca',
      'dita',
      'arquivoteca',
      'caderno',
      'hemeroteca',
      'agenda',
    ],
  },
  {
    id: 'wireguard',
    name: 'WireGuard',
    category: 'rede',
    url: 'https://www.wireguard.com',
    license: 'GPL-2.0',
    summary: 'Protocolo VPN moderno, enxuto e auditável no núcleo do sistema.',
    roleInSuite:
      'Camada criptográfica de transporte subjacente ao Tailscale/Headscale e aos túneis externos gerenciados no Network Console.',
    usedBy: ['network-console', 'homelab', 'nucleo'],
  },
  {
    id: 'sing-box',
    name: 'sing-box',
    category: 'rede',
    url: 'https://sing-box.sagernet.org',
    repoUrl: 'https://github.com/SagerNet/sing-box',
    license: 'GPL-3.0-or-later',
    summary: 'Plataforma universal de proxy e roteamento com suporte a TUN, DNS e múltiplos protocolos.',
    roleInSuite:
      'Plano de dados local do Network Console: garante split-tunneling para que o tráfego privado da suite vá direto à tailnet/LAN sem vazar por VPNs de saída externa.',
    usedBy: ['network-console'],
  },
  {
    id: 'nextdns',
    name: 'NextDNS',
    category: 'rede',
    url: 'https://nextdns.io',
    license: 'Serviço DNS com clientes open source (MIT)',
    summary: 'Resolvedor DNS criptografado (DoH/DoT) com filtragem de rastreadores e perfis por rede.',
    roleInSuite:
      'Integrado ao Network Console para proteção de privacidade em DNS sem quebrar a resolução interna do MagicDNS da tailnet.',
    usedBy: ['network-console'],
  },
  {
    id: 'docker',
    name: 'Docker & Compose',
    category: 'clientes-infra',
    url: 'https://www.docker.com',
    repoUrl: 'https://github.com/moby/moby',
    license: 'Apache-2.0 (Moby / Compose)',
    summary: 'Empacotamento e orquestração reprodutível de serviços em contêineres Linux multi-arch.',
    roleInSuite:
      'Permite subir cada app da suite no homelab (x86_64 e arm64/Raspberry Pi) com volumes isolados, bind estrito em 127.0.0.1 e imagens publicadas no GHCR.',
    usedBy: [
      'nucleo',
      'fototeca',
      'cinemateca',
      'discoteca',
      'biblioteca',
      'arquivoteca',
      'caderno',
      'hemeroteca',
      'agenda',
      'homelab',
    ],
  },
  {
    id: 'navidrome',
    name: 'Navidrome',
    category: 'midia',
    url: 'https://www.navidrome.org',
    repoUrl: 'https://github.com/navidrome/navidrome',
    license: 'GPL-3.0',
    summary: 'Servidor pessoal de música leve compatível com a API OpenSubsonic.',
    roleInSuite:
      'Motor de streaming lossless (FLAC/Hi-Res) e biblioteca da Discoteca na porta 8470, com contas isoladas para amigos e transcodificação sob demanda.',
    usedBy: ['discoteca'],
  },
  {
    id: 'beets',
    name: 'Beets',
    category: 'midia',
    url: 'https://beets.io',
    repoUrl: 'https://github.com/beetbox/beets',
    license: 'MIT',
    summary: 'Catalogador obsessivo de bibliotecas musicais integrado ao MusicBrainz.',
    roleInSuite:
      'Normaliza metadados, capas, ReplayGain e organização de diretórios lossless antes de entrarem no acervo da Discoteca.',
    usedBy: ['discoteca'],
  },
  {
    id: 'lidarr',
    name: 'Lidarr',
    category: 'midia',
    url: 'https://lidarr.audio',
    repoUrl: 'https://github.com/Lidarr/Lidarr',
    license: 'GPL-3.0',
    summary: 'Gestor automatizado de discografias e lançamentos musicais.',
    roleInSuite:
      'Serviço administrativo opcional da Discoteca (porta 8471, restrito exclusivamente ao dono) para monitorar discografias completas.',
    usedBy: ['discoteca'],
  },
  {
    id: 'filebrowser',
    name: 'FileBrowser',
    category: 'midia',
    url: 'https://filebrowser.org',
    repoUrl: 'https://github.com/filebrowser/filebrowser',
    license: 'Apache-2.0',
    summary: 'Interface web leve para administração de diretórios de mídia no servidor.',
    roleInSuite:
      'Ferramenta administrativa auxiliar da Discoteca (porta 8473, somente dono) para inspeção e manutenção rápida de pastas de áudio.',
    usedBy: ['discoteca'],
  },
  {
    id: 'ffmpeg',
    name: 'FFmpeg',
    category: 'midia',
    url: 'https://ffmpeg.org',
    repoUrl: 'https://git.ffmpeg.org/ffmpeg.git',
    license: 'LGPL-2.1+ / GPL-2.0+',
    summary: 'Canivete suíço universal de processamento de áudio, vídeo e imagem.',
    roleInSuite:
      'Alimenta transcodificação adaptativa HLS (NVENC/VAAPI) na Cinemateca, miniaturas/previews de vídeo na Fototeca, áudio no Dita (incluindo figurinhas WebP animadas) e extração na Hemeroteca.',
    usedBy: ['fototeca', 'cinemateca', 'discoteca', 'dita', 'hemeroteca'],
  },
  {
    id: 'yt-dlp',
    name: 'yt-dlp',
    category: 'midia',
    url: 'https://github.com/yt-dlp/yt-dlp',
    repoUrl: 'https://github.com/yt-dlp/yt-dlp',
    license: 'Unlicense',
    summary: 'Extrator de áudio e vídeo de linha de comando compatível com centenas de sites.',
    roleInSuite:
      'Baixa vídeos e podcasts sob demanda no homelab para consumo offline sem anúncios na Hemeroteca e alimenta o atalho de busca no YouTube do Dita.',
    usedBy: ['hemeroteca', 'dita'],
  },
  {
    id: 'readability',
    name: 'Mozilla Readability',
    category: 'midia',
    url: 'https://github.com/mozilla/readability',
    repoUrl: 'https://github.com/mozilla/readability',
    license: 'Apache-2.0',
    summary: 'Biblioteca standalone do Modo Leitura do Firefox para extração limpa de artigos.',
    roleInSuite:
      'Extrai texto editorial, imagens e metadados de páginas web na Hemeroteca para leitura sem ruído e exportação em EPUB para a Biblioteca.',
    usedBy: ['hemeroteca'],
  },
  {
    id: 'ollama',
    name: 'Ollama',
    category: 'ia-busca',
    url: 'https://ollama.com',
    repoUrl: 'https://github.com/ollama/ollama',
    license: 'MIT',
    summary: 'Runtime local simples para executar LLMs e modelos de embeddings no seu hardware.',
    roleInSuite:
      'Fornece busca semântica híbrida (nomic-embed-text) e perguntas sobre suas notas (llama3.2) no Caderno, além de reescrita local de texto no Dita — sempre degradando graciosamente sem GPU.',
    usedBy: ['caderno', 'dita'],
  },
  {
    id: 'tesseract',
    name: 'Tesseract OCR',
    category: 'ia-busca',
    url: 'https://tesseract-ocr.github.io',
    repoUrl: 'https://github.com/tesseract-ocr/tesseract',
    license: 'Apache-2.0',
    summary: 'Motor de reconhecimento óptico de caracteres open source com suporte multilíngue.',
    roleInSuite:
      'Extrai automaticamente texto de PDFs digitalizados, notas fiscais, recibos e contratos enviados à Arquivoteca, alimentando o índice SQLite FTS5.',
    usedBy: ['arquivoteca'],
  },
  {
    id: 'kokoro',
    name: 'Kokoro TTS',
    category: 'ia-busca',
    url: 'https://huggingface.co/hexgrad/Kokoro-82M',
    license: 'Apache-2.0',
    summary: 'Modelo leve e expressivo de síntese de voz neural (82M parâmetros).',
    roleInSuite:
      'Converte obras da Biblioteca em audiobooks sincronizados sob demanda diretamente no homelab, preservando sua leitura offline.',
    usedBy: ['biblioteca'],
  },
  {
    id: 'transcribe-cpp',
    name: 'transcribe.cpp & Qwen3-ASR',
    category: 'ia-busca',
    url: 'https://github.com/QwenLM/Qwen3-ASR',
    license: 'Apache-2.0 / MIT',
    summary: 'Inferência local de reconhecimento de fala com aceleração Vulkan.',
    roleInSuite:
      'Garante ditado 100% privado no Dita sem nenhum byte de áudio sair do homelab — ideal para textos sensíveis.',
    usedBy: ['dita'],
  },
  {
    id: 'rclone',
    name: 'rclone',
    category: 'clientes-infra',
    url: 'https://rclone.org',
    repoUrl: 'https://github.com/rclone/rclone',
    license: 'MIT',
    summary: 'Ferramenta de sincronização e backup criptografado para dezenas de provedores de nuvem.',
    roleInSuite:
      'Executa jobs agendados de redundância secundária do homelab para nuvem externa (Google Drive, S3, B2) na Arquivoteca e na estratégia de backup da Fototeca.',
    usedBy: ['arquivoteca', 'fototeca', 'homelab'],
  },
  {
    id: 'expo',
    name: 'Expo & React Native',
    category: 'clientes-infra',
    url: 'https://expo.dev',
    repoUrl: 'https://github.com/expo/expo',
    license: 'MIT',
    summary: 'Ecossistema multiplataforma para construir aplicativos nativos iOS e Android.',
    roleInSuite:
      'Base dos aplicativos móveis de Fototeca, Cinemateca, Discoteca, Caderno, Hemeroteca, Agenda e Network Console, com armazenamento seguro em Keychain/Keystore.',
    usedBy: [
      'fototeca',
      'cinemateca',
      'discoteca',
      'arquivoteca',
      'caderno',
      'hemeroteca',
      'agenda',
      'network-console',
    ],
  },
  {
    id: 'tauri',
    name: 'Tauri',
    category: 'clientes-infra',
    url: 'https://v2.tauri.app',
    repoUrl: 'https://github.com/tauri-apps/tauri',
    license: 'MIT / Apache-2.0',
    summary: 'Framework leve com backend Rust para aplicativos desktop macOS, Linux e Windows.',
    roleInSuite:
      'Entrega apps desktop enxutos e de baixo consumo de memória como o Dita Desktop (relay local + área de transferência da rede) e companheiros de gerenciamento.',
    usedBy: ['dita', 'homelab'],
  },
  {
    id: 'sqlite',
    name: 'SQLite & FTS5',
    category: 'clientes-infra',
    url: 'https://www.sqlite.org',
    license: 'Public Domain',
    summary: 'Banco de dados embarcado em arquivo único com busca full-text nativa (FTS5).',
    roleInSuite:
      'Armazena catálogos, metadados EXIF, notas Markdown indexadas, documentos com OCR e eventos sem exigir servidores pesados de banco de dados — backups simples e atômicos.',
    usedBy: [
      'nucleo',
      'fototeca',
      'cinemateca',
      'biblioteca',
      'arquivoteca',
      'caderno',
      'hemeroteca',
      'agenda',
    ],
  },
  {
    id: 'davx5',
    name: 'DAVx⁵',
    category: 'protocolos',
    url: 'https://www.davx5.com',
    repoUrl: 'https://github.com/bitfireAT/davx5-ose',
    license: 'GPL-3.0',
    summary: 'Adaptador open source de sincronização CalDAV/CardDAV para Android.',
    roleInSuite:
      'Permite conectar o servidor Agenda diretamente aos aplicativos nativos de Calendário e Contatos do Android, enquanto iOS e macOS conectam nativamente.',
    usedBy: ['agenda'],
  },
  {
    id: 'koreader',
    name: 'KOReader',
    category: 'protocolos',
    url: 'https://koreader.rocks',
    repoUrl: 'https://github.com/koreader/koreader',
    license: 'AGPL-3.0',
    summary: 'Leitor open source de e-books (EPUB, PDF, DjVu) para Kindles, Kobos e Android.',
    roleInSuite:
      'Integra-se ao catálogo da Biblioteca (OPDS / sincronização de progresso) para estender sua estante privada a leitores e-ink.',
    usedBy: ['biblioteca'],
  },
  {
    id: 'astro',
    name: 'Astro',
    category: 'clientes-infra',
    url: 'https://astro.build',
    repoUrl: 'https://github.com/withastro/astro',
    license: 'MIT',
    summary: 'Framework web focado em conteúdo estático, performance e zero JavaScript desnecessário.',
    roleInSuite:
      'Gera este próprio Portal da Suite com HTML estático limpo, SEO técnico completo, sitemap automático, RSS e documentação em Markdown.',
    usedBy: ['nucleo'],
  },
];

export function getEcosystemById(id: string): EcosystemProject | undefined {
  return ECOSYSTEM_PROJECTS.find((p) => p.id === id);
}
