/**
 * Marca da suite. ÚNICO lugar com o nome: trocar aqui troca o site inteiro
 * (cabeçalho, títulos, SEO, OpenGraph, RSS, rodapé, docs e textos).
 * Um teste (tests/brand.test.mjs) falha se o nome aparecer fora deste arquivo.
 * Em Markdown e frontmatter, use os marcadores {{marca}} e {{marca-curta}}.
 */
export const BRAND = {
  name: 'SelfStream Hub',
  short: 'SelfStream Hub',
  tagline: 'Sua nuvem privada, gratuita e open source.',
  byline: 'por Diego Barreto',
} as const;

const BRAND_TOKENS: Record<string, string> = {
  '{{marca}}': BRAND.name,
  '{{marca-curta}}': BRAND.short,
  '{{marca-minuscula}}': BRAND.name.toLowerCase(),
};

/** Substitui os marcadores de marca em textos de conteúdo. */
export function brandify(text: string): string {
  return text.replace(/\{\{marca(?:-curta|-minuscula)?\}\}/g, (token) => BRAND_TOKENS[token] ?? token);
}

export const SITE = {
  name: BRAND.name,
  shortName: BRAND.short,
  brand: BRAND,
  tagline: BRAND.tagline,
  description:
    'Coleção integrada de 19 aplicativos open source (GNU AGPL-3.0-or-later) para fotos, fotografia, cinema, música lossless, livros, notas, arquivos, agenda, ditado, downloads, criação musical, desenho, saúde e treino, CI/CD e infraestrutura, rodando no seu homelab via Tailscale ou Headscale + Caddy.',
  url: 'https://selfsuite.diegobarreto.dev',
  locale: 'pt_BR',
  lang: 'pt-BR',
  author: {
    name: 'Diego Barreto',
    github: 'https://github.com/BarretoDiego',
  },
  license: {
    spdx: 'AGPL-3.0-or-later',
    name: 'GNU AGPL-3.0-or-later',
    url: 'https://www.gnu.org/licenses/agpl-3.0.html',
  },
  examples: {
    tailnetHost: 'homelab.sua-tailnet.ts.net',
    headscaleHost: 'homelab.mesh.seudominio.com',
    headscaleControl: 'https://headscale.seudominio.com',
  },
  ogImage: '/og/default.png',
} as const;

export const NAV_LINKS = [
  { href: '/', label: 'Início' },
  { href: '/apps', label: 'Aplicativos' },
  { href: '/downloads', label: 'Downloads' },
  { href: '/ecossistema', label: 'Ecossistema' },
  { href: '/#integracoes', label: 'Integrações' },
  { href: '/docs/inicio-rapido', label: 'Documentação' },
] as const;

export interface FaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQ: readonly FaqItem[] = [
  {
    question: `O ${BRAND.name} é realmente gratuito e open source?`,
    answer:
      'Sim. Todo o código original da suite é distribuído sob a licença GNU AGPL-3.0-or-later. Você pode usar, auditar, modificar e hospedar no seu próprio computador ou homelab sem assinaturas, sem anúncios e sem telemetria. Qualquer versão modificada disponibilizada em rede também deve permanecer open source com atribuição a Diego Barreto.',
  },
  {
    question: 'Preciso abrir portas no roteador ou expor meu servidor na internet pública?',
    answer:
      'Não. Os serviços da suite ficam no homelab e só são publicados dentro da sua rede mesh criptografada: no Modo Easy, com Tailscale (HTTPS automático em *.ts.net via tailscale serve), ou no Modo Full Self-Hosted, com Headscale + Caddy (certificados Let’s Encrypt no seu próprio domínio).',
  },
  {
    question: 'Qual a diferença entre o Modo Easy (Tailscale) e o Modo Full Self-Hosted (Headscale)?',
    answer:
      'No Modo Easy você usa o plano gratuito do Tailscale como servidor de coordenação, obtendo HTTPS automático (*.ts.net), NAT traversal imediato e Tailscale Sharing em menos de 5 minutos. No Modo Full Self-Hosted você substitui o plano de controle por um servidor Headscale próprio com Caddy e MagicDNS no seu domínio, mantendo o controle da malha no seu servidor.',
  },
  {
    question: 'Como funciona o compartilhamento com amigos e família?',
    answer:
      'O compartilhamento combina isolamento de rede (Tailscale Sharing com Grants restritos às portas de cliente, ou ACLs HuJSON no Headscale) com convites escopados na aplicação. Amigos acessam apenas álbuns, salas de Watch Party, calendários ou catálogos autorizados — nunca portas administrativas como Lidarr, importadores ou SSH.',
  },
  {
    question: 'Preciso instalar todos os 19 aplicativos de uma vez?',
    answer:
      'Não. Cada aplicativo funciona sozinho, com seu próprio contêiner Docker ou serviço systemd. O Lobby encontra os apps que publicam /.well-known/suite-service.json, e as pontes entre apps entram em funcionamento à medida que ficam prontas: cada ficha mostra quais já funcionam e quais estão planejadas.',
  },
];

export const DOCS_NAV = [
  {
    slug: 'inicio-rapido',
    title: 'Início Rápido',
    shortDesc: 'Visão geral, requisitos e escolha do modo de rede',
    order: 1,
  },
  {
    slug: 'tailscale-easy',
    title: 'Modo Easy (Tailscale)',
    shortDesc: 'HTTPS automático *.ts.net, tailscale serve e Grants',
    order: 2,
  },
  {
    slug: 'headscale-self-hosted',
    title: 'Modo Full Self-Hosted (Headscale)',
    shortDesc: 'Servidor Headscale próprio, Caddy, MagicDNS e ACLs',
    order: 3,
  },
  {
    slug: 'pareamento',
    title: 'Protocolo de Pareamento',
    shortDesc: 'QR Code, verificação 6 dígitos HMAC-SHA256 e modo Avançado',
    order: 4,
  },
  {
    slug: 'integracao',
    title: 'Integração da Suite',
    shortDesc: 'Descoberta /.well-known/suite-service.json e pontes entre apps',
    order: 5,
  },
  {
    slug: 'amigos',
    title: 'Compartilhamento com Amigos',
    shortDesc: 'Acesso seguro para família e amigos sem portas públicas',
    order: 6,
  },
  {
    slug: 'licenca',
    title: 'Licença AGPLv3 & Contribuição',
    shortDesc: 'GNU AGPL-3.0-or-later, atribuição e boas práticas',
    order: 7,
  },
] as const;
