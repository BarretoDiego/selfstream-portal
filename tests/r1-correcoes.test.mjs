import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

// Travas das correções da rodada 1 do conselho (stack, código-fonte, pontes, capturas, home).
const files = readdirSync('dist', { recursive: true }).map(String);
const read = (file) => readFileSync(join('dist', file), 'utf8');
const pages = files.filter((file) => file.endsWith('.html'));
const appsSource = readFileSync('src/data/apps.ts', 'utf8');
const shots = JSON.parse(readFileSync('src/data/screenshots.json', 'utf8'));

const blocks = [...appsSource.matchAll(/slug: '([a-z-]+)'[\s\S]*?(?=\n {2}\{\n {4}slug:|\n\];)/g)];
const SLUGS = blocks.map(([, slug]) => slug);
const bridges = blocks.flatMap(([block, from]) =>
  [...block.matchAll(/targetSlug: '([a-z-]+)',[\s\S]*?status: '(ativa|planejada)'/g)]
    .map(([, to, status]) => ({ from, to, status })));
const publicRepos = [
  'selfstream-hub',
  'selfstream-portal',
  ...blocks
    .filter(([block]) => /sourcePublic: true/.test(block))
    .map(([block]) => block.match(/repoName: '([a-z-]+)'/)[1]),
];
const legacyFiles = new Set(Object.values(shots).flat()
  .filter((shot) => shot.legacyName)
  .flatMap((shot) => shot.variants.map((variant) => variant.file)));

test('nenhum link nem JSON-LD aponta para repositório que não é público', () => {
  for (const page of pages) {
    const html = read(page);
    for (const [, repo] of html.matchAll(/href="https:\/\/github\.com\/BarretoDiego\/([^"/?#]+)/g)) {
      assert.ok(publicRepos.includes(repo), `${page}: link para github.com/BarretoDiego/${repo}, que não é público`);
    }
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const schema = JSON.parse(json);
      for (const key of ['codeRepository', 'downloadUrl']) {
        const value = schema[key];
        if (!value) continue;
        const repo = value.match(/github\.com\/BarretoDiego\/([^/?#]+)/)?.[1];
        assert.ok(repo && publicRepos.includes(repo), `${page}: ${key} = ${value}`);
      }
    }
  }
  for (const slug of SLUGS) {
    const html = read(`apps/${slug}/index.html`);
    if (!publicRepos.length) assert.match(html, /data-source="em-preparacao"[^>]*>\s*Publicação em preparação/, `${slug}: aviso de código`);
  }
});

test('cada app registra o commit conferido e o runtime padrão sem Node onde já migrou', () => {
  for (const [block, slug] of blocks) {
    assert.match(block, /\/\/ Conferido em apps\/[a-z-]+@[0-9a-f]{7}/, `${slug}: commit conferido`);
    const stack = block.match(/stack: \[([^\]]*)\]/)[1];
    // Node só como legado, exceto no relay do Dita (Windows e serviço avulso).
    for (const item of stack.match(/'[^']*'/g)) {
      if (/Node\.js/.test(item) && slug !== 'dita') assert.match(item, /^'Legado:/, `${slug}: ${item}`);
    }
  }
  const eco = readFileSync('src/data/ecosystem.ts', 'utf8');
  for (const gone of ['fastify', 'express', 'readability']) {
    assert.doesNotMatch(eco, new RegExp(`id: '${gone}'`), `crédito ${gone} sem uso no runtime padrão`);
  }
});

test('toda ponte ativa aparece, ativa, nas fichas dos dois apps', () => {
  for (const { from, to, status } of bridges.filter((b) => b.status === 'ativa')) {
    for (const [here, there] of [[from, to], [to, from]]) {
      const html = read(`apps/${here}/index.html`);
      const items = [...html.matchAll(/<li class="bridge[^"]*"[\s\S]*?<\/li>/g)].map(([item]) => item);
      assert.ok(
        items.some((item) => item.includes(`href="/apps/${there}"`) && /bridge__status--ativa/.test(item)),
        `${status} ${from}→${to}: ficha de ${here} sem a ponte ativa com ${there}`,
      );
    }
  }
});

test('herói e destaques da home nunca usam captura marcada com nome antigo', () => {
  const home = read('index.html');
  const hero = home.slice(home.indexOf('class="hero__art'), home.indexOf('class="dock'));
  const showcases = [...home.matchAll(/<article class="showcase[\s\S]*?<\/article>/g)].map(([html]) => html).join('');
  const used = [...(hero + showcases).matchAll(/\/screenshots\/[a-z-]+\/[a-f0-9]{20}\.webp/g)].map(([file]) => file);
  assert.ok(used.length >= 4, 'herói e vitrines com capturas');
  for (const file of used) assert.ok(!legacyFiles.has(file), `${file} tem nome antigo`);
  // As marcadas seguem na galeria, com aviso de substituição.
  for (const [slug, list] of Object.entries(shots)) {
    const page = read(`apps/${slug}/index.html`);
    const marks = (page.match(/class="shot__legacy[^"]*" data-legacy-name=/g) ?? []).length;
    assert.equal(marks, list.filter((shot) => shot.legacyName).length, `${slug}: aviso nas capturas marcadas`);
  }
});

test('home não repete os destaques na grade e segue a ordem da fileira do herói', () => {
  const home = read('index.html');
  const dock = [...home.slice(home.indexOf('class="dock'), home.indexOf('id="aplicativos"'))
    .matchAll(/href="\/apps\/([a-z-]+)"/g)].map(([, slug]) => slug);
  const catalog = home.slice(home.indexOf('id="catalogo"'), home.indexOf('id="beneficios"'));
  const cards = [...catalog.matchAll(/<article class="(?:showcase|folder)[^"]*" data-slug="([a-z-]+)"/g)].map(([, slug]) => slug);
  assert.deepEqual([...cards].sort(), [...SLUGS].sort(), 'cada app uma vez');
  const rank = (slug) => dock.indexOf(slug);
  const featured = cards.slice(0, 3);
  const rest = cards.slice(3);
  for (const group of [featured, rest]) {
    assert.deepEqual(group, [...group].sort((a, b) => rank(a) - rank(b)), 'ordem da fileira');
  }
  assert.match(home, /role="status" aria-live="polite" data-shelf-status/, 'contagem anunciada no filtro');
});

test('portas acessíveis, tabela sem quebra no endereço e capturas em retrato com sizes estreito', () => {
  const home = read('index.html');
  assert.match(home, /class="folder__port[^"]*"><span class="visually-hidden[^"]*">Porta <\/span>\d/);
  const css = pages.map(read).join('').match(/\.data-table code[^{]*\{[^}]*\}/)?.[0] ?? '';
  assert.match(css, /white-space:\s*nowrap/);
  const dita = read('apps/dita/index.html');
  const portrait = [...dita.matchAll(/<figure class="shot shot--portrait[\s\S]*?<img[^>]*>/g)].map(([html]) => html);
  assert.ok(portrait.length > 0);
  for (const html of portrait) assert.match(html, /sizes="min\(94vw, \d+px\)"/);
});

test('texto de rede descreve a regra do 127.0.0.1 e as exceções', () => {
  const apps = read('apps/index.html');
  assert.doesNotMatch(apps, /estritamente em/);
  assert.match(apps, /:7420/);
  assert.match(apps, /3141/);
});

test('filtro de prateleira só liga depois que os cartões existem no documento', () => {
  // O filtro vem antes da grade no HTML; ligar na hora deixava os botões sem efeito.
  const home = read('index.html');
  const script = home.slice(home.indexOf('data-shelf-status'), home.indexOf('id="catalogo"'));
  assert.match(script, /DOMContentLoaded/);
});
