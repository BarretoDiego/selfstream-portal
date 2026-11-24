import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const files = readdirSync('dist', { recursive: true }).map(String);
const read = (file) => readFileSync(join('dist', file), 'utf8');
const isRedirect = (file) => /<meta http-equiv="refresh" content="0;url=/i.test(read(file));
const pages = files.filter((file) => file.endsWith('.html') && !isRedirect(file));

// Slugs lidos da fonte de verdade, sem depender de execução de TypeScript.
const appsSource = readFileSync('src/data/apps.ts', 'utf8');
const slugs = [...appsSource.matchAll(/^\s{4}slug: '([^']+)'/gm)].map(([, slug]) => slug);
const names = [...appsSource.matchAll(/^\s{4}name: '([^']+)'/gm)].map(([, name]) => name);
const iconsSource = readFileSync('src/data/icons.ts', 'utf8');
const appIconsBlock = iconsSource.slice(iconsSource.indexOf('APP_ICONS'), iconsSource.indexOf('UI_ICONS'));

const meta = (html, attr, key) =>
  html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1];

test('o catálogo declara exatamente 11 apps com slugs únicos', () => {
  assert.equal(slugs.length, 11);
  assert.equal(new Set(slugs).size, 11);
  assert.equal(names.length, 11);
  assert.ok(!slugs.includes('network-console'), 'network-console descontinuado não deve constar');
});

for (const [index, slug] of slugs.entries()) {
  test(`página e ícone do app ${slug}`, () => {
    const page = `apps/${slug}/index.html`;
    assert.ok(files.includes(page), `${page} não foi gerada`);
    const html = read(page);

    // Ícone próprio no conjunto e renderizado na ficha.
    assert.match(appIconsBlock, new RegExp(`(^|\\s)'?${slug}'?:\\s*\``, 'm'), `ícone de ${slug} ausente em APP_ICONS`);
    assert.ok(html.includes(`data-app-icon="${slug}"`), 'placa do ícone ausente');
    assert.ok(html.includes(`data-icon="${slug}"`), 'svg do ícone ausente');

    // Título principal com o nome do app.
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
    assert.ok(h1.includes(names[index]), `h1 sem ${names[index]}`);

    // Capturas, recursos, portas e pontes.
    for (const id of ['capturas', 'recursos', 'rede', 'integracoes']) {
      assert.ok(html.includes(`id="${id}"`), id);
    }
  });
}

test('a página inicial mostra ícone, cartão e nó da constelação de todos os apps', () => {
  const home = read('index.html');
  const catalog = home.slice(home.indexOf('id="catalogo"'), home.indexOf('id="integracoes"'));
  for (const slug of slugs) {
    assert.ok(home.includes(`data-app-icon="${slug}"`), slug);
    assert.ok(catalog.includes(`data-slug="${slug}"`), `cartão ${slug}`);
    assert.ok(home.includes(`data-node="${slug}"`), `nó ${slug}`);
  }
  assert.equal((home.match(/<article class="showcase/g) ?? []).length, 3, 'vitrine com 3 apps');
  assert.equal((home.match(/data-shelf-filter="/g) ?? []).length, 5, 'filtros Todos + 4 prateleiras');
  assert.match(home, /class="hero__laptop/);
  assert.match(home, /class="hero__phone/);
});

test('toggle de tema presente e persistido com try/catch em todas as páginas', () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<button[^>]*id="theme-toggle"[^>]*aria-pressed=/, page);
    assert.match(html, /try\s*\{[^}]*localStorage\.getItem\('suite-theme'\)/, `${page}: leitura sem try`);
    assert.match(html, /try\s*\{\s*localStorage\.setItem\('suite-theme'/, `${page}: escrita sem try`);
  }
  const css = files.filter((f) => f.endsWith('.css')).map(read).join('\n');
  assert.match(css, /prefers-color-scheme:\s*dark/);
  assert.match(css, /\[data-theme=["']?dark["']?\]/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test('nenhum host *.ts.net pessoal nos artefatos publicados', () => {
  const allowed = new Set(['sua-tailnet.ts.net', 'homelab.sua-tailnet.ts.net']);
  const textual = files.filter((f) => /\.(html|xml|txt|css|js|json|webmanifest)$/.test(f));
  for (const file of textual) {
    const content = read(file);
    for (const [host] of content.matchAll(/\b(?:[a-z0-9-]+\.)+ts\.net\b/gi)) {
      assert.ok(allowed.has(host.toLowerCase()), `${file}: host ${host}`);
    }
    assert.doesNotMatch(content, /sua-tailnet/i, file);
  }
});

test('imagens e srcset apontam para arquivos existentes no dist', () => {
  for (const page of pages) {
    const html = read(page);
    const refs = [
      ...[...html.matchAll(/\ssrc="(\/[^"]+)"/g)].map(([, src]) => src),
      ...[...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap(([, set]) =>
        set.split(',').map((part) => part.trim().split(/\s+/)[0])),
    ];
    for (const ref of refs) {
      if (!ref.startsWith('/')) continue;
      assert.ok(existsSync(join('dist', decodeURIComponent(ref))), `${page}: ${ref}`);
    }
  }
});

test('sem scripts ou folhas de estilo de CDN externo', () => {
  for (const page of pages) {
    const html = read(page);
    assert.doesNotMatch(html, /<script[^>]+src="https?:/, page);
    assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"[^>]+href="https?:/, page);
  }
});

test('metadados SEO completos e únicos por página indexável', () => {
  const seen = { title: new Map(), description: new Map(), canonical: new Map() };
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<html lang="pt-BR"/, page);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = meta(html, 'name', 'description');
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(title && title.length >= 10, `${page}: title`);
    assert.ok(description && description.length >= 50, `${page}: description`);
    assert.ok(canonical, `${page}: canonical`);
    for (const [attr, key] of [
      ['property', 'og:title'],
      ['property', 'og:description'],
      ['property', 'og:url'],
      ['property', 'og:type'],
      ['name', 'twitter:title'],
      ['name', 'twitter:description'],
      ['name', 'robots'],
    ]) {
      assert.ok(meta(html, attr, key), `${page}: ${key}`);
    }
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${page}: deve ter um único h1`);

    if (page === '404.html') {
      assert.match(meta(html, 'name', 'robots'), /noindex/);
      continue;
    }
    for (const [key, value] of [['title', title], ['description', description], ['canonical', canonical]]) {
      assert.ok(!seen[key].has(value), `${page}: ${key} repetido em ${seen[key].get(value)}`);
      seen[key].set(value, page);
    }
  }
});
