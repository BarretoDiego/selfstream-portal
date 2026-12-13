import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import sharp from 'sharp';

const index = JSON.parse(await readFile('src/data/screenshots.json', 'utf8'));

/** Apps ainda sem captura real: a ficha mostra o estado pendente. */
const PENDING_CAPTURES = new Set(['enxame', 'esteira']);

test('fichas declaram cobertura real e referenciam variantes responsivas válidas', async () => {
  const apps = await readdir('dist/apps', { withFileTypes: true });
  let verifiedApps = 0;
  for (const { name: slug } of apps.filter((entry) => entry.isDirectory())) {
    const html = await readFile(`dist/apps/${slug}/index.html`, 'utf8');
    if (/<meta http-equiv="refresh" content="0;url=/i.test(html)) continue;
    const captures = index[slug] ?? [];
    if (PENDING_CAPTURES.has(slug)) {
      assert.equal(captures.length, 0, `${slug} ainda não tem captura real`);
      assert.ok(html.includes('Captura real deste fluxo pendente'), slug);
      continue;
    }
    verifiedApps += 1;
    assert.ok(captures.length > 0, `A ficha de ${slug} precisa de uma captura real`);
    assert.ok(!html.includes('Captura real deste fluxo pendente'), slug);
    for (const capture of captures) {
      assert.ok(capture.alt.trim() && capture.caption.trim());
      for (const { file, width, height } of capture.variants) {
        assert.match(file, new RegExp(`^/screenshots/${slug}/[a-f0-9]{20}\\.webp$`));
        const blob = await readFile(`dist${file}`);
        const image = sharp(blob);
        const metadata = await image.metadata();
        await image.stats();
        assert.equal(metadata.format, 'webp');
        assert.equal(metadata.width, width);
        assert.equal(metadata.height, height);
        assert.ok(!metadata.exif && !metadata.xmp && !metadata.iptc);
        assert.ok(html.includes(`${file} ${width}w`), file);
      }
    }
  }
  assert.equal(verifiedApps, 14);
  assert.equal(PENDING_CAPTURES.size, 2);
});

test('guias exibem somente a captura pertinente ao fluxo', async () => {
  const examples = {
    'inicio-rapido': 'Descoberta e catálogo da Suite',
    integracao: 'Descoberta e catálogo da Suite',
    pareamento: 'Pareamento',
    amigos: 'Amigos e convites',
  };
  for (const [slug, feature] of Object.entries(examples)) {
    const html = await readFile(`dist/docs/${slug}/index.html`, 'utf8');
    const captures = (index.lobby ?? []).filter((capture) => capture.feature === feature);
    const expected = captures.flatMap((capture) => capture.variants.map(({ file }) => file));
    const actual = [...new Set(html.match(/\/screenshots\/lobby\/[a-f0-9]{20}\.webp/g) ?? [])];
    assert.deepEqual(actual.sort(), expected.sort(), slug);
  }
});
