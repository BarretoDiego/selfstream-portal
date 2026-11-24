import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

// A marca vive só em src/data/site.ts (BRAND). Trocar o nome deve ser uma linha.
const siteSource = readFileSync('src/data/site.ts', 'utf8');
const brandBlock = siteSource.slice(siteSource.indexOf('export const BRAND'), siteSource.indexOf('} as const;'));
const brandName = brandBlock.match(/name: '([^']+)'/)?.[1];
const brandShort = brandBlock.match(/short: '([^']+)'/)?.[1];

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const forbidden = [
  // nome atual e curto, como definidos em BRAND
  ...[brandName, brandShort].filter(Boolean).map((v) => new RegExp(escape(v), 'i')),
  // grafias antigas que não podem reaparecer espalhadas
  /Barreto\s+(Personal\s+)?Suite/i,
];

function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

test('BRAND define nome, nome curto, tagline e assinatura', () => {
  assert.ok(brandName, 'BRAND.name');
  assert.ok(brandShort, 'BRAND.short');
  assert.match(brandBlock, /tagline: '/);
  assert.match(brandBlock, /byline: '/);
});

test('o nome da suite não aparece fora de src/data/site.ts', () => {
  const sources = [
    ...walk('src').filter((f) => /\.(astro|ts|tsx|js|mjs|md|mdx|css|json)$/.test(f)),
    ...walk('public').filter((f) => /\.(svg|txt|webmanifest|json|xml|html)$/.test(f)),
    'astro.config.mjs',
  ].filter((f) => f !== join('src', 'data', 'site.ts'));

  const offenders = [];
  for (const file of sources) {
    const content = readFileSync(file, 'utf8');
    for (const pattern of forbidden) {
      const match = content.match(pattern);
      if (match) offenders.push(`${file}: "${match[0]}"`);
    }
  }
  assert.deepEqual(offenders, [], `Use SITE.brand / {{marca}} em vez do nome literal:\n${offenders.join('\n')}`);
});

test('o build aplica a marca de site.ts e não deixa marcadores', () => {
  const files = walk('dist').filter((f) => /\.(html|xml|txt)$/.test(f));
  for (const file of files) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /\{\{marca/, file);
  }
  const home = readFileSync('dist/index.html', 'utf8');
  assert.ok(home.includes(`<title>${brandName}`), 'title da home');
  assert.ok(home.includes(`content="${brandName}"`), 'og:site_name');
  assert.ok(home.includes(`>${brandShort}</span>`), 'nome no cabeçalho');
  assert.ok(readFileSync('dist/rss.xml', 'utf8').includes(brandName), 'RSS');
  assert.ok(readFileSync('dist/docs/licenca/index.html', 'utf8').includes(brandName), 'guia em Markdown');
});
