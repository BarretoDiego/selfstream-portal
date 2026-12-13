import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const files = readdirSync('dist', { recursive: true }).map(String);
const allHtml = files.filter((file) => file.endsWith('.html'));
const read = (file) => readFileSync(join('dist', file), 'utf8');
const isRedirect = (file) => /<meta http-equiv="refresh" content="0;url=/i.test(read(file));
const pages = allHtml.filter((file) => !isRedirect(file));
const redirects = allHtml.filter((file) => isRedirect(file));

const home = read('index.html');
const canonical = /<link rel="canonical" href="([^"]+)"/;
const origin = new URL(home.match(canonical)[1]).origin;

test('catálogo, documentação, redirects legados e artefatos de indexação', () => {
  assert.equal(pages.filter((file) => /^apps\/[^/]+\/index\.html$/.test(file)).length, 16);
  assert.equal(redirects.length, 10);
  assert.equal(pages.filter((file) => /^docs\/[^/]+\/index\.html$/.test(file)).length, 7);
  assert.ok(read('robots.txt').includes(`${origin}/sitemap-index.xml`));
  assert.ok(read('sitemap-index.xml').includes(`${origin}/sitemap-0.xml`));
  assert.ok(!read('sitemap-0.xml').includes('/404'));
  assert.ok(read('rss.xml').includes('<rss'));

  // Redirects legados apontam para as novas rotas
  const expectedRedirects = {
    'apps/nucleo/index.html': '/apps/lobby',
    'apps/discoteca/index.html': '/apps/vitrola',
    'apps/cinemateca/index.html': '/apps/matine',
    'apps/fototeca/index.html': '/apps/revela-photos',
    'apps/biblioteca/index.html': '/apps/lume-books',
    'apps/hemeroteca/index.html': '/apps/folio',
    'apps/caderno/index.html': '/apps/nota-bene',
    'apps/arquivoteca/index.html': '/apps/bau-drive',
    'apps/agenda/index.html': '/apps/almanaque',
    'apps/homelab/index.html': '/apps/engine-room',
  };
  for (const [file, target] of Object.entries(expectedRedirects)) {
    assert.ok(redirects.includes(file), `${file} deveria existir como redirect`);
    assert.ok(read(file).includes(`url=${target}`), `${file} -> ${target}`);
  }
});

for (const page of pages) {
  test(`links internos e SEO em ${page}`, () => {
    const html = read(page);
    const url = html.match(canonical)?.[1];
    assert.ok(url?.startsWith(origin));
    for (const required of ['<title>', 'name="description"', 'property="og:image"', 'name="twitter:card"']) {
      assert.ok(html.includes(required), required);
    }
    const image = new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
    assert.ok(existsSync(join('dist', image.pathname)));

    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      const target = new URL(href, url);
      if (target.origin !== origin) continue;
      const relative = decodeURIComponent(target.pathname).replace(/^\//, '');
      const file = [join(relative, 'index.html'), relative].find((candidate) => files.includes(candidate));
      assert.ok(file, href);
      if (target.hash && file.endsWith('.html')) {
        assert.ok(read(file).includes(`id="${decodeURIComponent(target.hash.slice(1))}"`), href);
      }
    }

    const schemas = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
      ([, json]) => JSON.parse(json));
    const requiredTypes = page === 'index.html' ? ['WebSite', 'FAQPage']
      // SoftwareSourceCode só existe quando o repositório do app é público (nenhum, hoje).
      : /^apps\/[^/]+\//.test(page) ? ['SoftwareApplication', 'BreadcrumbList']
      : page === '404.html' ? [] : ['BreadcrumbList'];
    for (const type of requiredTypes) {
      assert.ok(schemas.some((schema) => schema['@type'] === type && schema['@context'] === 'https://schema.org'), type);
    }
    assert.doesNotMatch(html, /tail[0-9a-f]{5,}\.ts\.net/i);
  });
}

test('fontes de metadados do Matinê nas duas páginas públicas', () => {
  for (const page of ['apps/matine/index.html', 'ecossistema/index.html']) {
    const html = read(page);
    for (const name of ['MDBList', 'IMDb', 'Rotten Tomatoes', 'Metacritic', 'TMDb', 'OMDb', 'Letterboxd', 'Wikidata']) {
      assert.ok(html.includes(`>${name}</a>`), name);
    }
    assert.match(html, /Planejado como fonte principal/);
  }
});
