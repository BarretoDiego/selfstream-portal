import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { SUITE_APPS } from '../../data/apps';
import { SITE } from '../../data/site';
import { appColor } from '../../lib/catalog';

/**
 * Imagens Open Graph (1200×630) geradas no build a partir da marca e do catálogo,
 * para nunca ficarem com nome ou app desatualizado.
 */
interface Card {
  title: string;
  subtitle: string;
  eyebrow: string;
  color: string;
}

export const getStaticPaths = (() => [
  {
    params: { slug: 'default' },
    props: {
      title: SITE.name,
      subtitle: SITE.tagline,
      eyebrow: `${SUITE_APPS.length} apps self-hosted · AGPL-3.0`,
      color: '#2dd4bf',
    },
  },
  ...SUITE_APPS.map((app) => ({
    params: { slug: app.slug },
    props: {
      title: app.name,
      subtitle: app.tagline,
      eyebrow: SITE.name,
      color: appColor(app.slug),
    },
  })),
]) satisfies GetStaticPaths;

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Quebra o texto em linhas de até `max` caracteres, sem cortar palavras. */
function wrap(text: string, max: number, limit: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if ((line + ' ' + word).trim().length > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = (line + ' ' + word).trim();
    }
  }
  if (line) lines.push(line);
  if (lines.length > limit) {
    lines.length = limit;
    lines[limit - 1] = lines[limit - 1].replace(/[\s,.;:]*$/, '…');
  }
  return lines;
}

function svg({ title, subtitle, eyebrow, color }: Card): string {
  const titleSize = title.length > 14 ? 92 : 112;
  const sub = wrap(subtitle, 44, 3);
  const font = "'Helvetica Neue', Helvetica, Arial, 'DejaVu Sans', sans-serif";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="0.85" cy="0.15" r="0.75">
      <stop offset="0" stop-color="${color}" stop-opacity="0.45"/>
      <stop offset="1" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#07131A"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="80" y="96" width="96" height="10" rx="5" fill="${color}"/>
  <g transform="translate(980 70) scale(4.2)" fill="none">
    <path d="m16 5 11 5.6-11 5.6-11-5.6z" fill="${color}"/>
    <path d="m5 16.2 11 5.6 11-5.6M5 21.4l11 5.6 11-5.6" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
  </g>
  <text x="80" y="170" font-family="${font}" font-size="34" font-weight="600" fill="#9fb6bc">${escape(eyebrow)}</text>
  <text x="76" y="${170 + titleSize + 40}" font-family="${font}" font-size="${titleSize}" font-weight="800" fill="#F0F5F5" letter-spacing="-2">${escape(title)}</text>
  ${sub
    .map(
      (line, i) =>
        `<text x="80" y="${170 + titleSize + 120 + i * 56}" font-family="${font}" font-size="44" fill="#cfe0e3">${escape(line)}</text>`,
    )
    .join('\n  ')}
</svg>`;
}

export const GET: APIRoute = async ({ props }) => {
  const png = await sharp(Buffer.from(svg(props as Card)))
    .png({ compressionLevel: 9 })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
