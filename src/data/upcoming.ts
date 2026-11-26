/**
 * Apps registrados no kit que ainda não entraram no catálogo público.
 * Não são renderizados: servem para a próxima rodada ligar o status "em breve".
 */
export interface UpcomingApp {
  slug: string;
  name: string;
  tagline: string;
  tailnetPorts: string;
  status: 'em-breve';
}

export const UPCOMING_APPS: readonly UpcomingApp[] = [
  {
    slug: 'sarau',
    name: 'Sarau',
    tagline: 'DJ, pads e estúdio sobre a biblioteca do Vitrola.',
    tailnetPorts: '8560–8562',
    status: 'em-breve',
  },
  {
    slug: 'muro',
    name: 'Muro',
    tagline: 'Desenho e pintura com projetos sincronizados.',
    tailnetPorts: '8570–8572',
    status: 'em-breve',
  },
];
