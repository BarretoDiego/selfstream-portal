import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import collapseWhitespace from './integrations/collapse-whitespace.mjs';
import { brandify } from './src/data/site.ts';

/** Troca {{marca}} e afins nos textos dos guias pela marca definida em src/data/site.ts. */
function remarkBrand() {
  const visit = (node) => {
    if ((node.type === 'text' || node.type === 'inlineCode' || node.type === 'code') && typeof node.value === 'string') {
      node.value = brandify(node.value);
    }
    if (node.type === 'link' && typeof node.title === 'string') node.title = brandify(node.title);
    if (Array.isArray(node.children)) node.children.forEach(visit);
  };
  return (tree) => visit(tree);
}

const SITE_URL = process.env.SITE_URL || 'https://selfsuite.diegobarreto.dev';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  // Mantém o espaço entre texto e links em linha (a compressão o removia).
  compressHTML: false,
  trailingSlash: 'never',
  // Escopo de CSS por classe (astro-xxxx) em vez de atributo data-astro-cid-xxxx: o mesmo
  // isolamento com bem menos bytes repetidos em cada elemento do HTML.
  scopedStyleStrategy: 'class',
  build: {
    format: 'directory',
    // CSS inline no <head>: sem folhas bloqueando a primeira pintura.
    inlineStylesheets: 'always',
  },
  redirects: {
    '/apps/nucleo': '/apps/lobby',
    '/apps/discoteca': '/apps/vitrola',
    '/apps/cinemateca': '/apps/matine',
    '/apps/fototeca': '/apps/revela-photos',
    '/apps/biblioteca': '/apps/lume-books',
    '/apps/hemeroteca': '/apps/folio',
    '/apps/caderno': '/apps/nota-bene',
    '/apps/arquivoteca': '/apps/bau-drive',
    '/apps/agenda': '/apps/almanaque',
    '/apps/homelab': '/apps/engine-room',
  },
  integrations: [
    collapseWhitespace(),
    sitemap({
      i18n: {
        defaultLocale: 'pt-BR',
        locales: {
          'pt-BR': 'pt-BR',
        },
      },
    }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkBrand],
    }),
    shikiConfig: {
      themes: {
        // Alto contraste: comentários e strings passam AA sobre o fundo do bloco.
        light: 'github-light-high-contrast',
        dark: 'github-dark-dimmed',
      },
      wrap: false,
    },
  },
});
