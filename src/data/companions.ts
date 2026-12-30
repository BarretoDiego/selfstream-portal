/**
 * Guia de cada app para o site: resumo em linguagem de usuário, passos de uso e os
 * companions (apps clientes e complementos que acompanham o servidor).
 * Fonte: leitura do código e dos READMEs de cada repositório.
 */
export type CompanionKind =
  | 'mobile'
  | 'desktop'
  | 'menubar'
  | 'teclado'
  | 'mcp'
  | 'cli'
  | 'agente'
  | 'extensao'
  | 'pwa';

/** `publicado`: há download hoje. `so-codigo`: existe no repositório, sem pacote pronto. */
export type CompanionAvailability = 'publicado' | 'so-codigo' | 'planejado';

export interface Companion {
  name: string;
  kind: CompanionKind;
  platforms: string[];
  role: string;
  stack?: string;
  availability: CompanionAvailability;
  availabilityNote: string;
}

export interface AppGuide {
  summary: string;
  howItWorks: string[];
  highlights?: string[];
  companions: Companion[];
}

export const KIND_LABELS: Record<CompanionKind, string> = {
  mobile: 'App de celular',
  desktop: 'App de desktop',
  menubar: 'App de barra de menus',
  teclado: 'Teclado',
  mcp: 'Servidor MCP',
  cli: 'Linha de comando',
  agente: 'Agente',
  extensao: 'Extensão de navegador',
  pwa: 'Web app instalável',
};

export const AVAILABILITY_LABELS: Record<CompanionAvailability, string> = {
  publicado: 'Disponível para baixar',
  'so-codigo': 'Compile do código-fonte',
  planejado: 'Planejado',
};

export const APP_GUIDES: Record<string, AppGuide> = {
  obtura: {
    summary: 'Fotografe no Android, encontre sua própria receita de cor e continue a edição no computador. O Obtura combina ferramentas de câmera com exercícios para sair e fotografar.',
    howItWorks: [
      'Instale o APK Android da versão e conceda acesso à câmera ao abrir o visor.',
      'Escolha Simples, Guiado ou Pro. Em Lab, filtre as receitas pelo tipo de luz ou pela textura.',
      'Para sincronizar, inicie o Companion no seu computador ou homelab e exponha a porta 8600 exclusivamente pela sua malha.',
      'Em Sistema, abra o link de pareamento criado pelo Companion e aprove o aparelho conferindo o código de confirmação.',
      'Abra a Darkroom na rede privada para inspecionar, analisar e editar as capturas sincronizadas.',
    ],
    highlights: [
      'Visor em retrato ou paisagem, controles manuais e leitura das capacidades do sensor.',
      'Personalização dos looks, processamento local e exportação de cópias da foto.',
      'Academia e Atlas disponíveis no aparelho durante a sessão de fotografia.',
    ],
    companions: [
      { name: 'Obtura para Android', kind: 'mobile', platforms: ['Android 11 ou superior (ARM64)'], role: 'Câmera, edição, Academia e sincronização.', availability: 'publicado', availabilityNote: 'APK assinado no GitHub Releases.' },
      { name: 'Darkroom', kind: 'pwa', platforms: ['Navegador', 'Companion para Linux e macOS'], role: 'Mesa de contato e edição no computador pela malha privada.', availability: 'publicado', availabilityNote: 'A interface vem junto do Companion.' },
    ],
  },
  cadencia: {
    summary: 'O Cadência reúne seus treinos de força, ciclismo e esporte, um guia de 57 exercícios com anatomia, agenda de lembretes e acompanhamento de volume, prontidão e nutrição. O Companion em Rust sincroniza tudo entre celular e computador pela sua rede privada.',
    howItWorks: [
      'Inicie o Companion no computador ou homelab e publique a porta 8610 exclusivamente pela malha Tailscale ou Headscale.',
      'Abra https://<seu-no>:8610 para usar o PWA, ou pareie o app mobile em Conectar pelo QR Code e código de 6 dígitos.',
      'Em Hoje, escolha uma rotina A–D para registrar séries e cargas, ou veja a agenda de força, esporte e bike do dia.',
      'Use Guia para consultar os 57 exercícios por músculo, aparelho ou busca; em Evolução acompanhe volume muscular, prontidão ACWR e o simulador de dupla progressão.',
      'Assine o feed .ics no Almanaque ou no seu calendário para receber os treinos e lembretes na agenda — os dados ficam no seu Companion.',
    ],
    highlights: [
      'Motor C++20 para dupla progressão, 1RM, volume semanal e prontidão EWMA/ACWR, com busca fuzzy em português.',
      'Rotinas A–D em 7 fases (6 meses até a manutenção), agenda com notificações e integração RFC 5545 com VALARM.',
      'Nutrição flexível de 6 refeições, check-in diário, medidas corporais e guia de suplementos baseado em evidências.',
      'Pareamento v2 com HMAC-SHA256 e tokens revogáveis por aparelho, SSE em tempo real e backup completo em JSON.',
    ],
    companions: [
      { name: 'Cadência para Android, iOS e Web', kind: 'mobile', platforms: ['Android', 'iOS', 'Navegador'], role: 'Registro de treinos, guia de exercícios, agenda, evolução e nutrição.', availability: 'so-codigo', availabilityNote: 'Em preparação: o app Expo ainda não tem repositório público nem pacote publicado.' },
      { name: 'Cadência Desktop para macOS', kind: 'desktop', platforms: ['macOS 12+ (Apple Silicon)'], role: 'App nativo em Rust (Tauri 2) com Companion, motor C++20 e interface embutidos; funciona sem navegador e sem servidor externo.', availability: 'so-codigo', availabilityNote: 'Em preparação: build local em desktop/; distribuição pública ainda não iniciada.' },
      { name: 'Cadência Companion + PWA', kind: 'pwa', platforms: ['Linux', 'macOS', 'Navegador'], role: 'Servidor Rust local, sincronização, backup, feed .ics e interface PWA.', availability: 'so-codigo', availabilityNote: 'Em preparação: compila do código-fonte com Cargo; sem imagem pública.' },
    ],
  },
  "lobby": {
    summary: "O Lobby é a porta de entrada da sua suíte: encontra os apps que estão rodando na sua rede privada, pareia cada celular ou computador por QR Code e controla o que família e amigos podem acessar. É para quem hospeda os apps em casa e quer um único lugar para conectar aparelhos.",
    howItWorks: ["Instale o servidor do Lobby na sua máquina de casa e publique-o na rede privada (Tailscale ou Headscale).", "Abra o painel: o Lobby lista os apps da suíte que encontrou na rede e o estado de cada um.", "Gere um QR Code de pareamento, escaneie no celular e confira o código de seis dígitos nos dois lados.", "Aprove o aparelho no painel: o app recebe uma sessão própria e passa a abrir por link direto.", "Em Amigos, cadastre convidados, escolha o que cada um acessa e copie a política de acesso pronta para a Tailscale ou o Headscale."],
    highlights: ["Descoberta automática dos apps na rede privada: lê o estado da Tailscale e consulta o manifesto de cada serviço nas portas conhecidas da suíte.", "Pareamento por QR Code com código de seis dígitos para aprovar cada aparelho, com um token por aparelho.", "Pacotes de sessão assinados (Ed25519) que entregam o login para os apps compatíveis por link <app>://pair.", "Central de amigos e convites com permissões por app (álbum, sala, conta, calendário), convite com validade e QR.", "Gera a política de acesso (Grants da Tailscale ou ACL e Caddyfile do Headscale), liberando só as portas de cliente.", "Modo demonstração para testar sem rede nem servidores; painel web (PWA) e app para celular."],
    companions: [
      {
        name: "Lobby Mobile",
        kind: "mobile",
        platforms: ["Android", "iOS"],
        role: "Lê o QR Code do pareamento, mostra o painel dos apps encontrados e abre cada um por link direto; tem modo demonstração.",
        stack: "Expo / React Native",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "revela-photos": {
    summary: "O Revela Photos guarda as fotos e os vídeos originais no seu servidor de casa e mostra miniaturas leves no celular e no navegador. Faz backup automático do aparelho e deixa compartilhar álbuns com família e amigos sem nuvem de terceiros.",
    howItWorks: ["Instale o servidor na sua máquina de casa e publique-o na rede privada.", "No celular, pareie lendo o QR Code e confira o código de seis dígitos.", "Conceda acesso às fotos e toque em Sincronizar agora: o app envia só o que falta, em blocos que podem ser retomados.", "Navegue pela galeria por mês, álbuns, mapa de lugares e vídeos; baixe o original só quando quiser.", "Use Liberar espaço: o servidor reconfere os arquivos e só então o sistema pede a confirmação para apagar do celular."],
    highlights: ["Originais guardados sem duplicar (SHA-256), com EXIF, câmera, data e GPS no catálogo.", "Miniaturas leves (ThumbHash e WebP) e prévia de até 1600 px; vídeos com pôster, MP4 e streaming adaptativo (HLS).", "Backup do celular em lote, com envio retomável e associação dos componentes de Live Photos (iOS).", "Liberar espaço só depois de o servidor recalcular os hashes dos arquivos.", "Álbuns compartilhados, contas de amigos, links com validade e mapa de lugares.", "Abre HEIC e a prévia embutida de fotos RAW; os demais formatos ficam disponíveis para baixar o original."],
    companions: [
      {
        name: "Revela Photos Mobile",
        kind: "mobile",
        platforms: ["iOS", "Android"],
        role: "Navega a biblioteca por miniaturas e faz o backup automático do aparelho (módulo nativo lê os originais pelo PhotoKit no iOS); pareia por QR Code.",
        stack: "Expo / React Native com módulo nativo (fototeca-originals)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Revela Photos Desktop",
        kind: "desktop",
        platforms: ["macOS", "Linux"],
        role: "Janela própria do app web: pareia por QR Code, guarda o token no cofre do sistema, abre links revela-photos:// e se atualiza por feed assinado do Lobby.",
        stack: "Tauri v2 (shell compartilhado selfstream-desktop, Rust)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "matine": {
    summary: "O Matinê é um cinema privado para a sua coleção de filmes e séries, com jeito de cinemateca: dossiês, mostras temáticas e um caderno de cinema. Você assiste pelo navegador, sozinho ou em sessão sincronizada com amigos.",
    howItWorks: ["Instale o servidor, aponte para a pasta com seus filmes e publique-o na rede privada.", "Abra o Matinê no navegador: Em Cartaz, Catálogo e Mostras & Ciclos organizam a coleção.", "Abra um filme na Sala de Projeção; o servidor toca o arquivo direto ou converte em streaming adaptativo.", "Anote cenas no Caderno de Cinema, preso ao minuto exato do filme.", "Convide amigos para uma sessão compartilhada com reações e chat."],
    highlights: ["Sala de Projeção com streaming adaptativo (HLS) ou reprodução direta, seleção de áudio e legendas (ajuste fino de ±100 ms) e capítulos.", "Modo TV (10-foot), navegável por setas e controle remoto.", "Sessão Compartilhada (Watch Party) em sincronia, com compensação de latência, reações e chat.", "Caderno de Cinema: diário de sessões, notas no timecode, Quero Ver e coleções.", "Mostras e ciclos curatoriais, com dossiê (ficha técnica, créditos, elenco) e dois climas visuais (Sala Escura e Programa Impresso).", "Pontes com a suíte: liga o filme ao livro original (Lume Books) e à trilha sonora (Vitrola)."],
    companions: [
      {
        name: "Matinê Mobile",
        kind: "mobile",
        platforms: ["Android", "iOS"],
        role: "App para navegar Em Cartaz, Mostras, Caderno e baixar filmes para ver offline; pareia por QR Code.",
        stack: "Expo / React Native (SDK 52)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "vitrola": {
    summary: "A Vitrola é o seu streaming de música sem perdas, hospedado em casa: toca os álbuns no arquivo original, organiza playlists, podcasts e rádios e guarda cópias para ouvir sem internet. Funciona no navegador, no celular e no Mac.",
    howItWorks: ["Instale o servidor de música (Navidrome) e a Vitrola Web na sua máquina de casa e publique-os na rede privada.", "Abra a Vitrola Web para curar o acervo, ver o que falta baixar e ouvir no navegador.", "No celular ou no Mac, pareie com o convite (QR Code ou link) e confira o código de seis dígitos; ou entre com uma conta do Navidrome em Avançado.", "Toque, busque, monte playlists e baixe faixas para ouvir offline.", "Para amigos, crie uma conta individual e compartilhe só a porta da biblioteca."],
    highlights: ["Reproduz o arquivo original (FLAC) pelo protocolo OpenSubsonic; funciona com o Navidrome e com qualquer cliente compatível.", "Letra sincronizada (LRC), playlists, rádios e podcasts do servidor mantidos fora da música.", "Downloads offline na web, no celular e no Mac.", "Catálogo curado na versão web: o que falta baixar, discografias pendentes e lançamentos (o celular e o Mac só tocam).", "Aparência por capa, fila A seguir, busca global e atalhos de teclado no Mac.", "O Sarau usa a biblioteca da Vitrola nos decks DJ e nos pads."],
    companions: [
      {
        name: "Vitrola Mac",
        kind: "desktop",
        platforms: ["macOS"],
        role: "Player nativo no estilo Apple Music: lê a biblioteca do servidor, toca o original, guarda faixas offline e pode servir uma biblioteca local deste Mac (Navidrome embutido como processo filho).",
        stack: "Swift / SwiftUI (macOS 14+)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Vitrola Mobile",
        kind: "mobile",
        platforms: ["Android", "iOS"],
        role: "Player com início, busca, biblioteca, downloads offline, letra sincronizada, fila e áudio em segundo plano; pareia por QR Code ou entra com conta do Navidrome.",
        stack: "Expo / React Native (SDK 58) com expo-audio",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Vitrola CLI",
        kind: "cli",
        platforms: ["Linux"],
        role: "Cliente de terminal (Python 3.10+) que pareia com o servidor, lista, busca e baixa faixas originais; também diagnostica a publicação do servidor.",
        stack: "Python (scripts/discoteca-companion.py)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "lume-books": {
    summary: "O Lume Books é a sua biblioteca digital pessoal: catálogo com capas, status de leitura e notas, leitor de EPUB no navegador, leitura offline e narração em áudio. Também conversa com leitores e-ink pelos padrões OPDS e KOSync.",
    howItWorks: ["Instale o servidor na sua máquina de casa e aponte para a pasta do acervo.", "Abra o portal no navegador e instale como app (PWA) no celular ou no computador.", "Marque cada obra como A baixar, Baixado, Lendo ou Lido e salve notas; a primeira alteração pede a senha do portal.", "Use Salvar offline para ler EPUB e PDF sem internet; as alterações feitas offline sincronizam ao reconectar.", "Em um leitor e-ink compatível, adicione o catálogo OPDS para baixar EPUBs e use o KOSync para continuar a leitura de onde parou."],
    highlights: ["Leitor EPUB integrado com progresso e leitura offline (EPUB e PDF), com fila de alterações e resolução de conflito entre aparelhos.", "Modo Ouvir: narração com voz local (Kokoro) em que tocar numa palavra leva a narração até ela.", "Catálogo de livros, quadrinhos e Biblioteca Zero com filtros, coleções e backup do acompanhamento em JSON.", "Catálogo OPDS (/opds/epub) e servidor KOSync nativo para leitores e-ink (KOReader, CrossInk/CrossPoint).", "Preparo para o leitor Xteink X4 Pro: pacote de cartão, conversão de PDF para XTC e um simulador no navegador.", "Busca de edições em acervos legais (Gutenberg, Standard Ebooks, Internet Archive, SciELO…)."],
    companions: [

    ],
  },
  "dita": {
    summary: "O Dita é um teclado para Android com ditado por voz que usa as assinaturas de IA que você já paga (ChatGPT, Claude) ou um modelo local gratuito, em vez de chaves de API. Tem teclas por deslize, emojis, figurinhas, reescrita de texto e uma área de transferência compartilhada entre seus aparelhos.",
    howItWorks: ["Instale o Dita Desktop no seu computador (ou o relay no servidor de casa) e entre nas contas de IA que já usa.", "No desktop, abra Parear celular: ele mostra um QR Code válido por 10 minutos.", "No Android, leia o QR Code, confira o código de seis dígitos e aprove o pedido no computador.", "Ative o Dita como teclado e dite: o áudio vai ao computador, vira texto e entra no campo.", "Pareie mais de um computador: se o primeiro falhar, o app tenta o próximo."],
    highlights: ["Ditado em português com termos técnicos em inglês, por quatro motores: GPT, Claude, Gemini (chave gratuita) e um modelo local.", "O áudio fica salvo no celular até virar texto e pode ser reenviado se a rede falhar.", "Dicionário de termos e correções fixas; correção opcional do texto por IA.", "Figurinhas de WhatsApp: converte imagem ou vídeo curto em figurinha no formato certo.", "Reescrita de texto (tom e modelo à escolha) via Ollama ou uma API compatível.", "Área de transferência na rede entre celular, Mac, Linux e servidor, com cliente de terminal."],
    companions: [
      {
        name: "Dita Keyboard (Android)",
        kind: "teclado",
        platforms: ["Android"],
        role: "O teclado em si: teclas com deslizar para digitar, emojis, figurinhas, ditado e reescrita; manda o áudio ao relay do computador pareado.",
        stack: "Kotlin / Jetpack Compose (minSdk 31, versão 0.12.0)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Dita Desktop",
        kind: "desktop",
        platforms: ["macOS", "Windows", "Linux"],
        role: "Roda o relay no seu computador com as contas de IA já logadas, mostra o QR de pareamento, sincroniza tema e teclado com o celular e gerencia o Dita em outros computadores da rede por SSH; fica na bandeja.",
        stack: "Tauri v2 (Rust + TypeScript, versão 0.3.5)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Dita Relay",
        kind: "agente",
        platforms: ["Linux", "macOS", "Windows"],
        role: "Serviço que recebe o áudio do celular, transcreve com o motor escolhido, reescreve, converte figurinhas e sincroniza a área de transferência; roda no servidor de casa ou dentro do Dita Desktop.",
        stack: "Rust (binário dita-relay) e Node/TypeScript",
        availability: "publicado",
        availabilityNote: "Binário para macOS (Apple Silicon) e Linux nas versões do GitHub, com cask do Homebrew (brew install --cask dita).",
      },
      {
        name: "dita-clip",
        kind: "cli",
        platforms: ["Linux"],
        role: "Cliente de terminal da área de transferência da rede: copia texto para o relay e cola o que chegou (serve para Raspberry Pi sem tela).",
        stack: "Script de shell (desktop/linux/dita-clip)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "bau-drive": {
    summary: "O Baú Drive é a sua nuvem de arquivos privada: guarda documentos com versões e lixeira, busca dentro do texto (inclusive de fotos e digitalizações, por OCR) e compartilha com links temporários. Funciona no navegador e no celular, sem serviço de terceiros.",
    howItWorks: ["Instale o servidor na sua máquina de casa e publique-o na rede privada.", "Abra a PWA no navegador, organize pastas e envie arquivos: o envio é em blocos e pode ser retomado.", "No celular, pareie por QR Code ou link e use Capturar e enviar ou Digitalizar para mandar documentos.", "Busque por palavras do conteúdo; o OCR indexa fotos e PDFs digitalizados.", "Marque Manter offline nos arquivos que quer ter sem internet e crie links temporários, com senha, para compartilhar."],
    highlights: ["Armazenamento sem duplicar (SHA-256), com versões, restauração e lixeira.", "Busca de texto completo (SQLite FTS5) com OCR por Tesseract.", "Prévia de Markdown e imagem sem baixar o arquivo.", "Upload retomável em blocos; digitalizar e enviar pelo celular.", "Links de compartilhamento temporários, com senha e revogáveis.", "Cópias offline por escolha do usuário e fila de redundância opcional para nuvem (demonstrada em modo de teste)."],
    companions: [
      {
        name: "Baú Drive Mobile",
        kind: "mobile",
        platforms: ["Android", "iOS"],
        role: "Navega os arquivos, envia e digitaliza documentos pela câmera, retoma envios interrompidos e guarda cópias offline; pareia por QR Code ou link.",
        stack: "Expo / React Native com módulo TLS nativo (arquivoteca-tls)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "nota-bene": {
    summary: "O Nota Bene é o seu caderno digital privado: notas em Markdown, tarefas com prazo e links entre notas, sempre sincronizados entre seus aparelhos e guardados como arquivos que você controla. Dá para capturar por voz e fazer perguntas às suas notas com IA local.",
    howItWorks: ["Instale o servidor na sua máquina de casa e publique-o na rede privada.", "Abra a PWA, escolha conectar ao servidor e crie o primeiro aparelho dono.", "Em Pareamento, gere o QR Code; leia no celular ou no desktop e aprove o código de seis dígitos.", "Escreva notas, tarefas e checklists; tudo funciona offline e sincroniza quando a conexão volta.", "Para compartilhar, aprove um amigo e dê leitura ou edição a uma nota ou caderno."],
    highlights: ["Cada nota é um arquivo .md legível, com busca instantânea sem distinção de acentos, #tags, [[links]] com backlinks e cadernos.", "Tarefas e checklists com prazos, visão Hoje e Caixa de Entrada.", "Sincronização por diferença que preserva cópias em caso de conflito e avisa os outros aparelhos em tempo real.", "Captura por voz ou texto rápido: extrai tarefas, prazos e tags do que foi ditado.", "Busca por significado e perguntas sobre as notas com Ollama local, com volta automática para a busca comum.", "Compartilhamento com amigos por nota ou caderno; tema Papel e Tinta."],
    companions: [
      {
        name: "Nota Bene Mobile",
        kind: "mobile",
        platforms: ["Android", "iOS"],
        role: "Notas rápidas, editor Markdown e tarefas/Hoje no celular, offline-first; pareia por QR Code e verifica o certificado do servidor com módulo TLS nativo.",
        stack: "Expo / React Native com módulo TLS nativo (caderno-tls)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Nota Bene Desktop",
        kind: "desktop",
        platforms: ["macOS", "Linux"],
        role: "Janela própria do app: pareia por QR Code, guarda o token no cofre do sistema, fica na bandeja ao fechar a janela e aceita links nota-bene://.",
        stack: "Tauri v2 (shell compartilhado selfstream-desktop, Rust)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "folio": {
    summary: "O Folio é o seu arquivo pessoal de leitura: salva artigos para ler depois, assina feeds RSS, recebe newsletters e guarda vídeos, tudo sem algoritmo. O leitor tem temas, destaques e leitura offline.",
    howItWorks: ["Instale o servidor na sua máquina de casa e publique-o na rede privada.", "Abra a PWA e pareie com o link ou o QR Code; ou teste no Modo Demonstração.", "Salve artigos por link, assine feeds (ou importe um OPML) e receba newsletters na mesma fila Para Ler.", "Leia com os temas Papel, Sépia ou Noite; o progresso e os destaques sincronizam entre aparelhos.", "Exporte destaques para o Nota Bene ou o artigo em EPUB."],
    highlights: ["Fila Para Ler única para artigos, newsletters e vídeos, com tags e coleções.", "Feeds RSS, Atom e JSON Feed organizados em pastas, com importação e exportação OPML.", "Leitor com temas Papel, Sépia e Noite, controle de tipografia, progresso salvo e cópia offline.", "Destaques e citações com notas, e exportação para o Nota Bene.", "Exportar o artigo em EPUB; busca de texto completo (FTS5).", "Rotas de ponte para enviar itens ao Lume Books, ao Matinê e ao Nota Bene."],
    companions: [
      {
        name: "Folio Mobile",
        kind: "mobile",
        platforms: ["Android", "iOS"],
        role: "Leitor para celular: salva artigos, assina feeds e pede ao servidor para baixar vídeos; pareia por QR Code ou link.",
        stack: "Expo / React Native",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "almanaque": {
    summary: "O Almanaque é a sua agenda e lista de contatos privadas, no padrão CalDAV/CardDAV: funciona com o calendário e os contatos do iPhone, do Mac e do Android, sem depender do Google. Compartilha calendários com a família e mostra as tarefas com prazo do Nota Bene.",
    howItWorks: ["Instale o servidor na sua máquina de casa e publique-o na rede privada.", "Abra a PWA, pareie o aparelho e crie seus calendários coloridos e contatos.", "No iPhone ou Mac, gere o perfil de configuração e instale; no Android, gere uma senha de app e use o DAVx⁵.", "Veja Mês, Semana, Dia ou Pauta; eventos, lembretes e aniversários aparecem em todos os aparelhos.", "Compartilhe um calendário com a família ou amigos, só leitura ou com edição."],
    highlights: ["Calendários e contatos pelos padrões abertos CalDAV e CardDAV, compatíveis com os apps nativos do iPhone, Mac e Android.", "Eventos recorrentes, dia inteiro, fuso, lembretes e importação e exportação de .ics e .vcf.", "Aniversários dos contatos projetados no calendário automaticamente.", "Senha de app por aparelho, revogável, e perfil .mobileconfig para Apple.", "Calendários compartilhados (leitura ou leitura e escrita) e as tarefas com prazo do Nota Bene como calendário.", "Visões Mês, Semana, Dia e Pauta, com modo demonstração."],
    companions: [
      {
        name: "Almanaque Mobile",
        kind: "mobile",
        platforms: ["Android", "iOS"],
        role: "Agenda e contatos no celular; pareia por QR Code e gera a senha para o DAVx⁵ (Android) ou o perfil de configuração Apple para sincronizar com os apps nativos.",
        stack: "Expo / React Native com módulo de transporte nativo (agenda-transport)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "engine-room": {
    summary: "O Engine Room é o painel de controle do seu homelab: mostra o estado dos serviços e das máquinas (Mac, servidor Linux, Raspberry Pi) e deixa administrá-las pelo navegador ou pelo celular Android. É para quem mantém vários servidores em casa.",
    howItWorks: ["Suba os serviços do homelab pelos arquivos Docker Compose do projeto (painel, monitoramento e extras).", "Instale o agente em cada máquina (Mac, Linux, Raspberry Pi) com os scripts install-mac.sh e install-homelab.sh.", "Abra o dashboard web para ver o inventário de serviços e buscar por nome.", "No app Android, informe o endereço e o token de cada agente em Ajustes.", "Use as telas do app para ver rede, hardware, arquivos, terminal e manutenção."],
    highlights: ["Dashboard web com inventário de serviços, estado e escopo de cada um, e busca.", "Agente leve em Rust (macOS, Linux e Raspberry Pi) com API autenticada: saúde, informações, comandos, terminal rápido e download de arquivos.", "App Android com visão geral, serviços, rede, hardware, arquivos, terminal, manutenção, análise profunda, agentes de IA, S24, PS4 e TV.", "Provisionamento de Raspberry Pi por cloud-init com o agente já embutido.", "Stack pronta de monitoramento (Grafana e Prometheus) e utilitários (code-server, terminal do host, LocalStack Admin).", "Script verify-mesh.sh para checar a malha entre os nós."],
    companions: [
      {
        name: "Engine Room para Android",
        kind: "mobile",
        platforms: ["Android"],
        role: "App que conversa com os agentes de cada máquina: serviços, rede, hardware, arquivos, terminal, manutenção e controles do aparelho; endereços e token ficam no armazenamento seguro.",
        stack: "Expo / React Native com módulo nativo (s24-inspector)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Engine Room Agent",
        kind: "agente",
        platforms: ["macOS", "Linux"],
        role: "Daemon (homelab-agentd) que expõe os comandos da máquina por HTTP autenticado na rede privada; roda também em Raspberry Pi (musl aarch64 e armv7).",
        stack: "Rust",
        availability: "publicado",
        availabilityNote: "Binário para macOS (Apple Silicon) e Linux nas versões do GitHub, com cask do Homebrew.",
      },
    ],
  },
  "enxame": {
    summary: "O Enxame é o seu gerenciador de downloads e torrents distribuído: você cola um magnet, link ou vídeo e ele manda o download para a máquina mais livre da sua rede (servidor, Raspberry Pi ou Mac), entregando o arquivo na pasta certa do app (Matinê, Vitrola, Lume Books, Baú Drive).",
    howItWorks: ["Instale o controlador no servidor e o agente de nó em cada máquina que vai baixar.", "Pareie o app ou o desktop por QR Code e aprove o código de seis dígitos.", "Cole um magnet, link HTTP, link de vídeo ou solte um .torrent: o Enxame preenche tipo, nome, categoria, destino e o nó mais livre.", "Acompanhe o progresso ao vivo, pause, retome ou cancele pela fila.", "Ao terminar, o arquivo é conferido (SHA-256) e entregue no destino definido pelas regras."],
    highlights: ["Auto-preenchimento ao colar o link: tipo de origem, nome, categoria, destino e nó.", "Regras de destino: pasta de entrada dos outros apps da suíte, montagem, rclone ou outro nó.", "Motor nativo próprio (HTTP com retomada e BitTorrent), com aria2 e yt-dlp opcionais para swarm completo e vídeos.", "Progresso em tempo real, verificação SHA-256 e limites de banda.", "Servidor MCP em Rust com 26 ferramentas e 5 recursos, para controlar tudo por assistentes de IA.", "Sem busca em indexadores ou trackers públicos: você fornece o link ou o .torrent."],
    companions: [
      {
        name: "Enxame Desktop",
        kind: "desktop",
        platforms: ["macOS", "Linux"],
        role: "App nativo com bandeja que abre magnet: e enxame://, conversa com o controlador pelo Rust (sem CORS) e controla a fila.",
        stack: "Tauri v2 (Rust) + enxame-core",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Enxame Mobile",
        kind: "mobile",
        platforms: ["Android", "iOS"],
        role: "Lê o QR Code do pareamento, abre links magnet: e enxame://pair, preenche automático e controla a fila.",
        stack: "Expo / React Native",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Enxame MCP",
        kind: "mcp",
        platforms: ["macOS", "Linux"],
        role: "Servidor MCP (stdio) que dá a assistentes de IA acesso a status, fila, regras, nós, aparelhos e pareamento do Enxame; reaproveita a sessão pareada do CLI.",
        stack: "Rust (crate enxame-mcp)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Enxame CLI",
        kind: "cli",
        platforms: ["macOS", "Linux"],
        role: "Comando enxame para adicionar, listar e parear downloads pelo terminal.",
        stack: "Rust (crate enxame-cli)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Enxame Node",
        kind: "agente",
        platforms: ["Linux", "macOS"],
        role: "Agente que executa os downloads em cada máquina da rede (servidor, Raspberry Pi, Mac) e entrega nos destinos configurados.",
        stack: "Go (enxame-node) com aria2 e yt-dlp opcionais",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "sarau": {
    summary: "O Sarau é o estúdio de música do seu homelab: toque como DJ com dois decks, dispare amostras em pads no estilo MPC, grave no estúdio e escreva música em código, usando as faixas lossless da Vitrola e o seu acervo de sons.",
    howItWorks: ["Instale o servidor de acervo na sua máquina de casa e publique-o na rede privada.", "No celular, tablet ou Mac, pareie lendo o QR Code (ou cole o convite) e aprove o código de seis dígitos; pareie também a Vitrola para usar as músicas.", "Escolha o modo: DJ, Pads, Estúdio ou Código.", "Carregue faixas nos decks (BPM e tom são analisados pelo servidor), dispare pads e grave a saída.", "As gravações ficam no aparelho como arquivos WAV de 24 bits."],
    highlights: ["DJ com dois decks, mixer, SYNC de BPM, keylock, cues, loops e waveforms de três bandas.", "Pads 4×4 em 8 bancos, velocidade pela posição do toque, note repeat e tap tempo.", "Modo Código com live coding no estilo Strudel e editor de nós sobre a mesma estrutura.", "Gravação do master em WAV 24 bits; motor de áudio em Rust sem alocação no caminho de áudio.", "Acervo no servidor: catálogo de sons, área do usuário e análise de BPM, tom e volume.", "Links sarau://dj, sarau://pads e sarau://pair para abrir direto no modo certo."],
    companions: [
      {
        name: "Sarau Mobile",
        kind: "mobile",
        platforms: ["iPhone", "iPad", "Android"],
        role: "O app em si nos aparelhos: DJ, Pads, Estúdio e Código com o motor de áudio Rust nativo; pareia com o acervo do Sarau e com a Vitrola.",
        stack: "Expo / React Native (SDK 58) com Skia e módulo nativo do motor (sarau-engine)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Sarau para Mac",
        kind: "desktop",
        platforms: ["macOS"],
        role: "O mesmo app do iPad rodando no Mac como app Mac Catalyst, com o motor de áudio ligado ao CoreAudio.",
        stack: "Mac Catalyst (Expo/React Native + Rust)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "muro": {
    summary: "O Muro é um ateliê de desenho, pintura e graffiti que roda no navegador, no Android e no Mac, com suporte a caneta e mesa digitalizadora. Seus projetos sincronizam entre os aparelhos pelo seu servidor, sem nuvem de terceiros.",
    howItWorks: ["Instale o servidor na sua máquina de casa e publique-o na rede privada.", "Abra o Muro no navegador, no app Android ou no app do Mac: a galeria e o desenho funcionam sem rede.", "Em Preferências › Sincronização, leia o QR Code ou abra o convite muro://pair e confira o código de seis dígitos.", "Desenhe com pincéis, camadas e as ferramentas de graffiti (muro por foto, estêncil, projetor).", "Seus projetos e sua biblioteca de pincéis, paletas e texturas aparecem nos outros aparelhos pareados."],
    highlights: ["Editor com motor WebGL2, pincéis, camadas e sinais de caneta e mesa digitalizadora.", "Sincronização de projetos (.muro) e da biblioteca; a edição mais recente vence em caso de conflito.", "Graffiti: muro por foto com perspectiva, estimativa de latas, projetor com calibração, estêncil em SVG ou PDF e letras.", "Funciona offline depois da primeira abertura; exporta e reimporta projetos.", "Revisões anteriores por projeto e lixeira de 30 dias.", "Importação e exportação de projetos pelos seletores de arquivos do próprio sistema."],
    companions: [
      {
        name: "Muro para Android",
        kind: "mobile",
        platforms: ["Android"],
        role: "App que embute o editor completo (galeria e projetos locais funcionam offline) e usa o seletor de documentos do Android; pareia por QR Code ou muro://pair.",
        stack: "Java (Android nativo) com WebView e o editor web empacotado (minSdk 28)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Muro para Mac",
        kind: "desktop",
        platforms: ["macOS"],
        role: "App nativo (macOS 14+) com o editor dentro do pacote e janela AppKit/WebKit; desenha sem rede e sincroniza por uma ponte nativa HTTPS.",
        stack: "Swift / AppKit + WebKit",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "esteira": {
    summary: "A Esteira é a sua CI/CD pessoal: você dá git push para o servidor de casa e ele constrói em contêineres isolados, faz o deploy, espelha o código para GitHub ou Bitbucket e publica o status do commit. O que já foi construído, no Mac ou no servidor, não é construído de novo.",
    howItWorks: ["Instale a Esteira no servidor de casa (script de instalação com Docker rootless) e crie um repositório de destino.", "No Mac, rode esteira login com o convite e aprove o código de seis dígitos no servidor.", "Escreva um .esteira.yml no projeto com os jobs de build e os deploys.", "Faça git push esteira main (ou esteira run no Mac): a Esteira reaproveita o que já foi construído, constrói o resto e faz o deploy.", "Acompanhe execuções, logs ao vivo e relatórios de teste no painel web, no desktop ou no celular."],
    highlights: ["Não constrói duas vezes: a chave do build é o conteúdo do commit, então amend, rebase e tag no mesmo commit reaproveitam o resultado.", "Pipelines como no GitHub Actions: grafo build, espelhos e deploy, steps, grupos e logs ao vivo, relatórios JUnit e artefatos.", "Roda no servidor (contêiner) e no Mac (nativo) e mostra os runners e o tempo economizado.", "Espelha para GitHub, Bitbucket ou Forgejo por SSH e publica o status do commit.", "Tap próprio do Homebrew gerado ao fechar uma tag verde.", "Segurança: builds sem acesso a segredos (só o deploy recebe), Docker rootless, caches isolados e limpeza automática do disco."],
    companions: [
      {
        name: "Esteira CLI",
        kind: "cli",
        platforms: ["macOS", "Linux"],
        role: "Comando esteira: faz login, adiciona o destino de push, roda os jobs no Mac (esteira run), lista execuções e logs e serve de credential helper do git.",
        stack: "Go (mesmo binário do servidor: esteira serve no homelab, esteira run no Mac)",
        availability: "publicado",
        availabilityNote: "Binários para macOS, Linux e Windows (ainda não validado) nas versões do GitHub, com cask do Homebrew.",
      },
      {
        name: "Esteira Desktop",
        kind: "desktop",
        platforms: ["macOS", "Linux"],
        role: "Janela com o painel de execuções, logs, runners e insights, pareada por QR Code, com atualização assinada.",
        stack: "Tauri v2 (shell compartilhado selfstream-desktop)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "Esteira Mobile",
        kind: "mobile",
        platforms: ["Android", "iOS"],
        role: "Monitor no celular: execuções, logs, ações de reexecutar e cancelar, configuração e limpeza de disco; pareia por QR Code.",
        stack: "Expo / React Native",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
    ],
  },
  "altspace": {
    summary: "O AltSpace é um app da barra de menus do Mac que substitui o Mission Control, o App Exposé, o ⌘Tab e o Launchpad. Dá nome e cor a cada Space, troca de desktop sem animação, mostra todas as janelas, organiza janelas em grade e restaura o arranjo de cada monitor.",
    howItWorks: ["Instale o AltSpace pelo DMG, pelo Homebrew (brew install --cask altspace) ou pelo comando de terminal do site.", "Na primeira vez, conceda as permissões de Acessibilidade (atalhos e janelas) e Gravação de Tela (miniaturas).", "Use ⌃⌥1…0 para trocar de Space, ⌥Tab e ⌘Tab para janelas e apps, e o painel de visão geral para nomear e organizar.", "Ligue ou desligue cada módulo (Snap, Exposé, Launchpad…) em Ajustes › Módulos.", "Opcional: conecte um assistente de IA ao servidor MCP local ou dispare ações por links altspace://.", "Em breve: controle o Mac pelo celular com o AltSpace Companion (iOS e Android), pareado por QR Code na sua rede privada."],
    highlights: ["Visão geral dos Spaces de todos os monitores, com prévias ao vivo, nome, ícone, cor e nota por Space.", "Troca instantânea de Space e alternador de janelas e apps com busca (⌥Tab e ⌘Tab).", "Exposé em três modos, superfície de Mission Control opcional e Launchpad com pastas, ocultar e busca.", "Snap no estilo Rectangle e arrasto no estilo Swift Shift.", "Ambientes: salva Spaces, apps e posição das janelas por arranjo de monitores e reaplica ao reconectar as telas.", "Automação local: esquema altspace:// e servidor MCP; sem acesso à rede, sem root e com SIP ligado.", "Controle pelo celular: o AltSpace Companion (iOS e Android, em desenvolvimento) traz janelas para a frente, troca de desktop por gestos e aplica ambientes pela sua rede privada."],
    companions: [
      {
        name: "AltSpace para Mac",
        kind: "menubar",
        platforms: ["macOS"],
        role: "O app em si: item na barra de menus com a visão geral dos Spaces, o alternador, o Exposé, o Launchpad e o Snap; atualiza-se sozinho (Sparkle).",
        stack: "Swift / SwiftUI + AppKit (macOS 14+, Apple Silicon)",
        availability: "publicado",
        availabilityNote: "DMG assinado nas versões do GitHub, cask do Homebrew (brew install --cask altspace) e atualização automática.",
      },
      {
        name: "AltSpace MCP",
        kind: "mcp",
        platforms: ["macOS"],
        role: "Servidor MCP local (stdio) para Claude Code, Codex, Gemini CLI, Cursor e Claude Desktop: lista, troca, renomeia e colore Spaces, lista e move janelas e abre links; fala com o app por altspace:// e lê o estado em um arquivo local.",
        stack: "Node.js 18+ (SDK MCP oficial)",
        availability: "so-codigo",
        availabilityNote: "Código no repositório do app, sem pacote pronto. Compile a partir do código-fonte.",
      },
      {
        name: "AltSpace Companion",
        kind: "mobile",
        platforms: ["iOS", "Android"],
        role: "Controle remoto do Mac pelo celular, pela sua rede privada: traz qualquer janela para a frente em qualquer desktop ou monitor, troca de desktop com gestos num trackpad, ajusta o layout de cada desktop, abre apps e aplica ambientes. Pareia por QR Code com código de 6 dígitos, o mesmo Pareamento v2 da suíte, e só fala HTTPS.",
        stack: "Expo / React Native (iOS e Android); o Mac expõe a API /v1 e eventos ao vivo na porta 8590",
        availability: "planejado",
        availabilityNote: "Em desenvolvimento: ainda não está nos repositórios públicos nem tem pacote para baixar.",
      },
    ],
  },
  "homelab-controller": {
    summary: "O Home Lab é um app nativo para macOS (barra de menus e janela completa) que monitora e controla servidores Linux com GNOME e outros Macs pela sua rede privada. Junta área de trabalho remota RDP com tela virtual sem monitor físico, saúde de CPU/GPU/RAM/SMART, systemd, Docker, limpeza, Wake-on-LAN e túneis SSH em um só painel.",
    howItWorks: [
      "Instale no Mac pelo Homebrew (brew install --cask barretodiego/tap/homelab-controller), pelo Terminal ou baixando o DMG, e instale o FreeRDP (brew install freerdp) para área de trabalho remota.",
      "Abra o assistente Novo ambiente e informe o host Linux (ou Mac) na sua rede Tailscale, Headscale ou LAN.",
      "O assistente prepara a máquina por SSH automaticamente — nenhuma porta pública precisa ser aberta no roteador.",
      "Acompanhe CPU, RAM, GPU, discos e serviços na Visão geral, abra sessões RDP com tela virtual em um clique e faça limpeza de cache ou atualizações direto do Mac.",
      "Adicione outros ambientes (outros servidores Linux, Macs, Raspberry Pi, Smart TVs ou consoles) e alterne entre eles pela barra superior.",
    ],
    highlights: [
      "Área de trabalho remota RDP (FreeRDP + NLA + certificado fixado) com tela virtual na resolução escolhida, mesmo sem monitor ligado no servidor.",
      "Visão geral em tempo real: saúde do host, CPU, temperatura, GPU/VRAM, memória (com pressão PSI e explorador hexadecimal), discos SMART/NVMe e tráfego de rede.",
      "Gestão completa de unidades systemd, containers/imagens Docker, portas abertas com túnel SSH automático, UFW, Tailscale Serve e túneis Cloudflare.",
      "Manutenção e limpeza de caches, atualizações de pacotes (apt/Homebrew), desbloqueio de cofres GNOME/FileVault e orquestrador de LAN com Wake-on-LAN.",
      "Integração direta com o agente Rust do Engine Room (:7420) para análise profunda de disco, jobs em segundo plano e inspeção de aparelhos Android.",
      "Auto-atualizador nativo que baixa novas versões do GitHub Releases com conferência SHA-256.",
    ],
    companions: [
      {
        name: "Home Lab para Mac",
        kind: "menubar",
        platforms: ["macOS"],
        role: "Aplicativo nativo universal (Apple Silicon e Intel) na barra de menus e janela completa: painel de telemetria, RDP com tela virtual, Docker, systemd, hardware, manutenção e atualização automática.",
        stack: "Swift / SwiftUI + AppKit (macOS 14+)",
        availability: "publicado",
        availabilityNote: "DMG universal e app.zip publicados nas versões do GitHub (v5.6.0) e cask no Homebrew (brew install --cask barretodiego/tap/homelab-controller).",
      },
      {
        name: "homelab-host (Agente Linux)",
        kind: "agente",
        platforms: ["Linux", "Homelab"],
        role: "Script Python 3 enviado sob demanda por SSH ou instalado via pacote .deb em hosts Debian/Ubuntu: coleta métricas, hardware SMART, Docker, systemd, rede, RDP e executa ações administrativas e de LAN/Wake-on-LAN.",
        stack: "Python 3 (pacote .deb sem dependências externas)",
        availability: "publicado",
        availabilityNote: "Incluído dentro do Home Lab.app e publicado separadamente como homelab-host_1.4_all.deb nas Releases do GitHub.",
      },
      {
        name: "homelab-mac (Agente macOS)",
        kind: "agente",
        platforms: ["macOS"],
        role: "Agente Python para gerenciar outros Macs da sua rede (ou o próprio Mac local): launchd, Homebrew, limpeza de caches, telemetria de hardware e desbloqueio remoto de FileVault.",
        stack: "Python 3 (embutido no Home Lab.app)",
        availability: "publicado",
        availabilityNote: "Embutido no bundle oficial do Home Lab.app para macOS.",
      },
    ],
  },
};

export function guideFor(slug: string): AppGuide | undefined {
  return APP_GUIDES[slug];
}
