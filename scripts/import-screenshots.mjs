import { mkdir, readFile, readdir, realpath, unlink, writeFile } from 'node:fs/promises';
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../', import.meta.url));
const slugs = [...(await readFile(resolve(root, 'src/data/apps.ts'), 'utf8'))
  .matchAll(/^    slug: '([a-z-]+)',/gm)].map((match) => match[1]);
const [slug, ...approvedFiles] = process.argv.slice(2);
if (!slugs.includes(slug) || !approvedFiles.length || new Set(approvedFiles).size !== approvedFiles.length) {
  throw new Error('Uso: npm run screenshots:import -- <app> <arquivo revisado> [...]');
}

const APP_SLUG_TO_DIR = {
  lobby: 'nucleo',
  'revela-photos': 'fototeca',
  matine: 'cinemateca',
  vitrola: 'discoteca',
  'lume-books': 'biblioteca',
  dita: 'dita',
  'bau-drive': 'arquivoteca',
  'nota-bene': 'caderno',
  folio: 'hemeroteca',
  almanaque: 'agenda',
  'engine-room': 'homelab',
};

const source = await realpath(resolve(root, '..', APP_SLUG_TO_DIR[slug] ?? slug, 'docs/screenshots'));
const manifest = JSON.parse(await readFile(resolve(source, 'manifest.json'), 'utf8'));
if (!Array.isArray(manifest)) throw new Error('O manifesto deve ser um array.');

const screenshots = [];
for (const file of approvedFiles) {
  const entries = manifest.filter((entry) => entry?.file === file);
  if (entries.length !== 1) throw new Error(`Entrada ausente ou duplicada: ${file}`);
  const { feature, platform, alt, caption } = entries[0];
  if (![feature, platform, alt, caption].every((value) => typeof value === 'string' && value.trim())) {
    throw new Error(`Metadados incompletos: ${file}`);
  }
  const path = await realpath(resolve(source, file));
  const subpath = relative(source, path);
  if (subpath.startsWith('..') || isAbsolute(subpath) || !['.png', '.jpg', '.jpeg', '.webp'].includes(extname(path).toLowerCase())) {
    throw new Error(`Arquivo fora da pasta de origem ou formato inválido: ${file}`);
  }
  const original = await readFile(path);
  const metadata = await sharp(original).metadata();
  if (!['png', 'jpeg', 'webp'].includes(metadata.format) || (metadata.pages ?? 1) !== 1) {
    throw new Error(`Formato de captura inválido: ${file}`);
  }
  const variants = [];
  // Capturas em retrato aparecem estreitas (moldura de celular): ganham também uma variante de 320 px.
  const portrait = metadata.autoOrient.height > metadata.autoOrient.width;
  const widths = portrait ? [320, 480, 720, 960, 1600] : [480, 720, 960, 1600];
  for (const width of [...new Set(widths.map((size) => Math.min(size, metadata.autoOrient.width)))]) {
    const { data, info } = await sharp(original).autoOrient().resize({ width }).webp({ quality: 82, effort: 6, smartSubsample: true }).toBuffer({ resolveWithObject: true });
    const hash = createHash('sha256').update(data).digest('hex').slice(0, 20);
    variants.push({ file: `/screenshots/${slug}/${hash}.webp`, width: info.width, height: info.height, data });
  }
  screenshots.push({ file, feature, platform, alt, caption, variants });
}

const indexPath = resolve(root, 'src/data/screenshots.json');
const index = JSON.parse(await readFile(indexPath, 'utf8'));
for (const screenshot of screenshots) {
  screenshot.variants = await Promise.all(screenshot.variants.map(async ({ data, ...variant }) => {
    const destination = resolve(root, 'public', variant.file.slice(1));
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, data);
    return variant;
  }));
}
index[slug] = screenshots;
const sorted = Object.fromEntries(Object.entries(index).sort(([left], [right]) => left.localeCompare(right, 'en')));
await writeFile(indexPath, JSON.stringify(sorted, null, 2) + '\n');

// Remove generated variants superseded by the reviewed manifest.
const assetDir = resolve(root, 'public/screenshots', slug);
const active = new Set(screenshots.flatMap((capture) => capture.variants.map(({ file }) => file.split('/').at(-1))));
for (const name of await readdir(assetDir)) {
  if (/^[a-f0-9]{20}\.webp$/.test(name) && !active.has(name)) await unlink(resolve(assetDir, name));
}
