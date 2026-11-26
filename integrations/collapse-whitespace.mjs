import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Encolhe o recuo do HTML gerado sem o risco do compressHTML do Astro, que removia
 * o espaço entre um texto e o link seguinte. Cada sequência de quebra de linha +
 * recuo vira uma única quebra de linha: o espaço entre palavras e tags continua lá.
 * <pre> e <textarea> ficam intactos, porque neles o espaço é conteúdo.
 */
export function collapseWhitespace(html) {
  return html
    .split(/(<pre\b[\s\S]*?<\/pre>|<textarea\b[\s\S]*?<\/textarea>)/i)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/\n[ \t\r\n]+/g, '\n')))
    .join('');
}

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

export default function collapseWhitespaceIntegration() {
  return {
    name: 'portal:collapse-whitespace',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        for await (const file of htmlFiles(fileURLToPath(dir))) {
          await writeFile(file, collapseWhitespace(await readFile(file, 'utf8')));
        }
      },
    },
  };
}
