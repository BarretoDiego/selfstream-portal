import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

// Travas da rodada de fidelidade do catálogo: roster, pontes, créditos, SEO e imagens.
const files = readdirSync('dist', { recursive: true }).map(String);
const read = (file) => readFileSync(join('dist', file), 'utf8');
const isRedirect = (file) => /<meta http-equiv="refresh" content="0;url=/i.test(read(file));
const pages = files.filter((file) => file.endsWith('.html') && !isRedirect(file));
const textual = files.filter((file) => /\.(html|xml|txt|json|webmanifest)$/.test(file));

const ROSTER = {
  lobby: 'Lobby',
  vitrola: 'Vitrola',
  matine: 'Matinê',
  'revela-photos': 'Revela Photos',
  'lume-books': 'Lume Books',
  folio: 'Folio',
  'nota-bene': 'Nota Bene',
  'bau-drive': 'Baú Drive',
  almanaque: 'Almanaque',
  dita: 'Dita Keyboard',
  'engine-room': 'Engine Room',
  enxame: 'Enxame',
  sarau: 'Sarau',
  muro: 'Muro',
  esteira: 'Esteira',
  altspace: 'AltSpace',
  'homelab-controller': 'Home Lab',
  obtura: 'Obtura',
  cadencia: 'Cadência',
};

const appPages = pages.filter((file) => /^apps\/[^/]+\/index\.html$/.test(file));

test('o roster publicado é exatamente o dos 19 apps entregues', () => {
  const published = appPages.map((file) => file.split('/')[1]).sort();
  assert.deepEqual(published, Object.keys(ROSTER).sort());
  for (const [slug, name] of Object.entries(ROSTER)) {
    const h1 = read(`apps/${slug}/index.html`).match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
    assert.ok(h1.includes(name), `${slug}: h1 deveria trazer ${name}`);
  }
  const sitemap = read('sitemap-0.xml');
  for (const slug of Object.keys(ROSTER)) assert.ok(sitemap.includes(`/apps/${slug}</loc>`), `sitemap sem ${slug}`);
});

test('página /downloads lista executáveis para todos os 19 apps', () => {
  const html = read('downloads/index.html');
  for (const slug of Object.keys(ROSTER)) {
    if (slug === 'cadencia') {
      assert.ok(html.includes('href="/apps/cadencia"'), 'downloads sem link para cadencia');
      assert.ok(html.includes('Em preparação'), 'downloads sem aviso de preparação para cadencia');
      for (const os of ['macos', 'windows', 'linux', 'android']) {
        assert.ok(!html.includes(`cadencia-${os}`), `cadencia ainda não tem build público para ${os}`);
      }
      continue;
    }
    if (slug === 'altspace') {
      assert.ok(html.includes('AltSpace.dmg'), 'downloads sem AltSpace.dmg');
      continue;
    }
    if (slug === 'homelab-controller') {
      assert.ok(html.includes('homelab-controller-macos.dmg'), 'downloads sem homelab-controller-macos.dmg');
      assert.ok(html.includes('homelab-host_1.4_all.deb'), 'downloads sem homelab-host .deb');
      continue;
    }
    if (slug === 'obtura') {
      assert.ok(html.includes('obtura-android-arm64.apk'), 'downloads sem APK do Obtura');
      assert.ok(html.includes('obtura-linux-amd64.tar.gz'), 'downloads sem Companion Linux do Obtura');
      assert.ok(html.includes('obtura-macos-arm64.dmg'), 'downloads sem app nativo macOS do Obtura');
      assert.ok(html.includes('obtura-macos-arm64.tar.gz'), 'downloads sem Companion headless macOS do Obtura');
      assert.ok(!html.includes('obtura-windows-amd64.zip'), 'Obtura não oferece build Windows');
      continue;
    }
    assert.ok(html.includes(`${slug}-macos-arm64.tar.gz`), `downloads sem macOS para ${slug}`);
    if (['dita', 'engine-room'].includes(slug)) {
      assert.ok(!html.includes(`${slug}-windows-amd64.zip`), `${slug} é Unix-only e não deve oferecer Windows`);
    } else {
      assert.ok(html.includes(`${slug}-windows-amd64.zip`), `downloads sem Windows para ${slug}`);
    }
    assert.ok(html.includes(`${slug}-linux-amd64.tar.gz`), `downloads sem Linux para ${slug}`);
  }
});

test('nenhuma menção ao Network Console descontinuado', () => {
  for (const file of textual) {
    assert.doesNotMatch(read(file), /network[\s-]?console/i, file);
  }
  for (const source of ['README.md', 'astro.config.mjs']) {
    assert.doesNotMatch(readFileSync(source, 'utf8'), /network[\s-]?console/i, source);
  }
});

test('nenhum canal de distribuição aparece como publicado sem ser', () => {
  // Nenhum app tem build oficial publicado ainda (conferido nos repositórios).
  const source = readFileSync('src/data/apps.ts', 'utf8');
  assert.doesNotMatch(source, /status: '(disponivel|beta|publicado)'/);
});

test('cada ponte mostra se está ativa ou planejada, e o mapa da home só liga as ativas', () => {
  for (const file of appPages) {
    const html = read(file);
    const bridges = (html.match(/<li class="bridge/g) ?? []).length;
    const states = (html.match(/class="bridge__status bridge__status--(ativa|planejada)(?: astro-[a-z0-9]+)?"/g) ?? []).length;
    assert.ok(bridges > 0, `${file}: sem pontes`);
    assert.equal(states, bridges, `${file}: ponte sem estado`);
  }
  const home = read('index.html');
  const planned = [...readFileSync('src/data/apps.ts', 'utf8').matchAll(
    /slug: '([a-z-]+)'[\s\S]*?(?=\n {2}\{\n {4}slug:|\n\];)/g,
  )].flatMap(([block, from]) =>
    [...block.matchAll(/targetSlug: '([a-z-]+)',[\s\S]*?status: '(ativa|planejada)'/g)]
      .map(([, to, status]) => ({ from, to, status })));
  const active = new Set(planned.filter((b) => b.status === 'ativa').map((b) => [b.from, b.to].sort().join('|')));
  for (const [, a, b] of home.matchAll(/class="bridge(?: astro-[a-z0-9]+)?" data-a="([a-z-]+)" data-b="([a-z-]+)"/g)) {
    assert.ok(active.has([a, b].sort().join('|')), `linha ${a}↔${b} no mapa sem ponte ativa`);
  }
});

test('créditos: toda dependência da ficha tem cartão no ecossistema que cita o app', () => {
  const eco = read('ecossistema/index.html');
  const cards = new Map(
    [...eco.matchAll(/<article id="([a-z0-9-]+)" class="eco-card(?: astro-[a-z0-9]+)?"[\s\S]*?<\/article>/g)].map(([html, id]) => [id, html]),
  );
  for (const file of appPages) {
    const slug = file.split('/')[1];
    const html = read(file);
    const list = html.match(/<ul class="deps(?: astro-[a-z0-9]+)?"[\s\S]*?<\/ul>/)?.[0] ?? '';
    const deps = [...list.matchAll(/href="\/ecossistema#([a-z0-9-]+)"/g)].map(([, id]) => id);
    assert.ok(deps.length >= 3, `${slug}: poucas dependências`);
    for (const id of deps) {
      const card = cards.get(id);
      assert.ok(card, `${slug}: cartão ${id} ausente`);
      assert.ok(card.includes(`href="/apps/${slug}"`), `${id} não credita ${slug}`);
    }
  }
  for (const [id, card] of cards) {
    assert.match(card, /class="eco-card__license(?: astro-[a-z0-9]+)?"[^>]*>[^<]+</, `${id}: licença`);
    assert.match(card, /href="https:\/\/[^"]+"/, `${id}: link oficial`);
    for (const [, slug] of card.matchAll(/href="\/apps\/([a-z-]+)"/g)) {
      const page = read(`apps/${slug}/index.html`);
      const list = page.match(/<ul class="deps(?: astro-[a-z0-9]+)?"[\s\S]*?<\/ul>/)?.[0] ?? '';
      assert.ok(list.includes(`href="/ecossistema#${id}"`), `${id} credita ${slug}, mas a ficha não lista`);
    }
  }
});

test('SEO: hreflang, Open Graph com imagem própria e JSON-LD por tipo de página', () => {
  for (const page of pages) {
    const html = read(page);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(html.includes(`<link rel="alternate" hreflang="pt-BR" href="${canonical}"`), `${page}: hreflang`);
    assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${canonical}"`), `${page}: x-default`);
    const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    assert.ok(image, `${page}: og:image`);
    assert.ok(files.includes(new URL(image).pathname.slice(1)), `${page}: ${image} ausente`);
    assert.match(html, /property="og:image:alt" content="[^"]{10,}"/, `${page}: og:image:alt`);
  }
  for (const file of appPages) {
    const slug = file.split('/')[1];
    assert.ok(read(file).includes(`/og/${slug}.png"`), `${slug}: OG próprio`);
  }
  const types = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(([, json]) => JSON.parse(json)['@type']);
  assert.deepEqual(types(read('index.html')).sort(), ['FAQPage', 'Organization', 'WebSite']);
  for (const file of appPages) {
    const app = [...read(file).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map(([, json]) => JSON.parse(json)).find((schema) => schema['@type'] === 'SoftwareApplication');
    assert.ok(app?.name && app.applicationCategory && app.operatingSystem && app.offers, `${file}: SoftwareApplication`);
  }
});

test('headings descem um nível por vez em todas as páginas', () => {
  for (const page of pages) {
    const main = read(page).match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
    const levels = [...main.matchAll(/<h([1-6])[\s>]/g)].map(([, level]) => Number(level));
    assert.equal(levels[0], 1, `${page}: primeiro heading deve ser h1`);
    for (let i = 1; i < levels.length; i++) {
      assert.ok(levels[i] <= levels[i - 1] + 1, `${page}: h${levels[i - 1]} → h${levels[i]}`);
    }
  }
});

test('toda imagem tem alt, dimensões e carregamento declarado', () => {
  for (const page of pages) {
    for (const [tag] of read(page).matchAll(/<img\b[^>]*>/g)) {
      assert.match(tag, /\salt="[^"]*"/, `${page}: img sem alt — ${tag.slice(0, 80)}`);
      assert.match(tag, /\swidth="\d+"/, `${page}: img sem width`);
      assert.match(tag, /\sheight="\d+"/, `${page}: img sem height`);
      assert.match(tag, /\s(loading="lazy"|fetchpriority="high"|loading="eager")/, `${page}: img sem loading`);
    }
  }
});

test('capturas são WebP com perdas, em tamanhos responsivos', () => {
  const shots = JSON.parse(readFileSync('src/data/screenshots.json', 'utf8'));
  for (const [slug, list] of Object.entries(shots)) {
    for (const shot of list) {
      assert.ok(shot.variants.length >= 3, `${slug}/${shot.file}: variantes`);
      for (const variant of shot.variants) {
        assert.match(variant.file, /\.webp$/);
        const bytes = readFileSync(join('public', variant.file));
        // Cabeçalho VP8 (com perdas), não VP8L (sem perdas).
        assert.equal(bytes.subarray(12, 16).toString('latin1'), 'VP8 ', `${variant.file}: WebP sem perdas`);
      }
    }
  }
});
