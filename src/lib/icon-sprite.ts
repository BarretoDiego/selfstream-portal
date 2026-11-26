import { createHash } from 'node:crypto';
import { ICONS } from '../data/icons';

/**
 * Todos os ícones num único sprite externo (/icons.svg), referenciado por <use>.
 * Cada página deixa de repetir o mesmo desenho dezenas de vezes no HTML e o
 * navegador guarda o sprite em cache entre as páginas.
 */
export const ICON_SPRITE = `<svg xmlns="http://www.w3.org/2000/svg">${Object.entries(ICONS)
  .map(([name, markup]) => `<symbol id="${name}" viewBox="0 0 24 24">${markup}</symbol>`)
  .join('')}</svg>`;

/** Versão no endereço: muda quando qualquer ícone muda, então o cache pode ser longo. */
export const ICON_SPRITE_URL = `/icons.svg?v=${createHash('sha256').update(ICON_SPRITE).digest('hex').slice(0, 10)}`;
