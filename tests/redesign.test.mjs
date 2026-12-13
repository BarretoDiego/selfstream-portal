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

// CSS publicado: arquivos .css e blocos <style> inline (build.inlineStylesheets).
const allCss = () => [
  ...files.filter((f) => f.endsWith('.css')).map(read),
  ...pages.flatMap((page) => [...read(page).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => css)),
].join('\n');

const meta = (html, attr, key) =>
  html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1];

test('o catálogo declara exatamente 16 apps com slugs únicos', () => {
  assert.equal(slugs.length, 16);
  assert.equal(new Set(slugs).size, 16);
  assert.equal(names.length, 16);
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
    assert.ok(html.includes(`/icons/${slug}.webp`), 'imagem do ícone ausente');
    assert.ok(existsSync(join('public', 'icons', `${slug}.webp`)), 'arquivo do ícone ausente');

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
  assert.equal((home.match(/data-shelf-filter="/g) ?? []).length, 6, 'filtros Todos + 5 prateleiras');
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
  const css = allCss();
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
    assert.doesNotMatch(content, /tail[0-9a-f]{5,}/i, file);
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

test('tokens de cor e tipografia vivem em um único arquivo, com os dois temas', () => {
  const tokens = readFileSync('src/styles/tokens.css', 'utf8');
  assert.match(tokens, /color-scheme:\s*light dark/);
  assert.match(tokens, /--bg:\s*light-dark\(/);
  assert.match(tokens, /\[data-theme='dark'\]/);
  assert.match(tokens, /--font-display:/);
  const global = readFileSync('src/styles/global.css', 'utf8');
  assert.match(global, /@import '\.\/tokens\.css'/);
  assert.doesNotMatch(global, /^\s*--(bg|ink|accent|surface):/m, 'global.css não redefine tokens de cor');
});

test('home traz benefícios, três passos numerados e a constelação', () => {
  const home = read('index.html');
  for (const id of ['beneficios', 'como-funciona', 'integracoes', 'modos-de-rede', 'faq']) {
    assert.ok(home.includes(`id="${id}"`), id);
  }
  const steps = home.slice(home.indexOf('id="como-funciona"'), home.indexOf('id="integracoes"'));
  assert.equal((steps.match(/<li class="step(?: astro-[a-z0-9]+)?"/g) ?? []).length, 3);
  assert.equal((home.match(/<article class="perk /g) ?? []).length, 4, 'quatro benefícios');
  assert.match(home, /nav class="dock(?: astro-[a-z0-9]+)?"/, 'fileira com os 16 apps');
});

test('cada recurso das fichas de app tem ícone próprio', () => {
  for (const slug of slugs) {
    const html = read(`apps/${slug}/index.html`);
    const features = (html.match(/<article class="feature(?: astro-[a-z0-9]+)?"/g) ?? []).length;
    const icons = (html.match(/class="feature__icon(?: astro-[a-z0-9]+)?"/g) ?? []).length;
    assert.ok(features >= 3, `${slug}: recursos`);
    assert.equal(icons, features, `${slug}: ícone por recurso`);
  }
});

test('texto e link em linha mantêm o espaço entre si', () => {
  const home = read('index.html');
  assert.doesNotMatch(home, /sob a<a|sob a<!---->/);
  assert.match(home, /sob a\s+<a href="\/docs\/licenca"/);
});

test('animações respeitam prefers-reduced-motion', () => {
  const css = allCss();
  const block = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*\{[^}]*\}/)?.[0] ?? '';
  assert.match(block, /animation-duration/);
  assert.match(block, /transition-duration/);
});
