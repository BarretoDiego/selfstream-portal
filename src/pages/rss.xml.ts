import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { SITE } from '../data/site';
import { SUITE_APPS } from '../data/apps';

export async function GET(context: APIContext) {
  const docs = (await getCollection('docs')).sort((a, b) => a.data.order - b.data.order);
  const site = context.site ?? new URL(SITE.url);

  const docItems = docs.map((doc) => ({
    title: `Guia: ${doc.data.title}`,
    description: doc.data.description,
    link: `/docs/${doc.id}`,
    pubDate: new Date(`${doc.data.updatedAt}T12:00:00Z`),
    categories: ['Documentação', doc.data.section],
  }));

  const appItems = SUITE_APPS.map((app) => ({
    title: `App: ${app.name} — ${app.tagline}`,
    description: app.shortDescription,
    link: `/apps/${app.slug}`,
    pubDate: new Date('2026-11-24T12:00:00Z'),
    categories: ['Aplicativos', app.categoryLabel],
  }));

  return rss({
    title: `${SITE.name} — Documentação e Catálogo`,
    description: SITE.description,
    site,
    customData: `<language>${SITE.lang}</language><copyright>Copyright (C) 2026 ${SITE.author.name} (GNU AGPL-3.0-or-later)</copyright>`,
    items: [...docItems, ...appItems],
  });
}
