/**
 * Apps registrados no kit que ainda não entraram no catálogo público.
 * Todos os 15 apps da suíte (incluindo Sarau, Muro e Esteira) já estão publicados em src/data/apps.ts.
 */
export interface UpcomingApp {
  slug: string;
  name: string;
  tagline: string;
  tailnetPorts: string;
  status: 'em-breve';
}

export const UPCOMING_APPS: readonly UpcomingApp[] = [];
