import { SITE } from '../data/site';
import { sourceRepoUrl, type SuiteApp } from '../data/apps';
import type { FaqItem } from '../data/site';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function absoluteUrl(path: string, siteBase: string = SITE.url): string {
  const base = siteBase.replace(/\/+$/, '');
  if (!path || path === '/') return `${base}/`;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized.replace(/\/+$/, '')}`;
}

export function buildOrganizationSchema(siteBase: string = SITE.url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${absoluteUrl('/', siteBase)}#organizacao`,
    name: SITE.name,
    url: absoluteUrl('/', siteBase),
    logo: absoluteUrl('/favicon.svg', siteBase),
    description: SITE.description,
    founder: {
      '@type': 'Person',
      name: SITE.author.name,
      url: SITE.author.github,
    },
    sameAs: [SITE.author.github],
  };
}

export function buildWebSiteSchema(siteBase: string = SITE.url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    alternateName: SITE.shortName,
    url: absoluteUrl('/', siteBase),
    inLanguage: SITE.lang,
    description: SITE.description,
    license: SITE.license.url,
    publisher: {
      '@id': `${absoluteUrl('/', siteBase)}#organizacao`,
    },
  };
}

export function buildBreadcrumbSchema(
  items: BreadcrumbItem[],
  siteBase: string = SITE.url,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, siteBase),
    })),
  };
}

export function buildFaqSchema(items: readonly FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildSoftwareAppSchema(
  app: SuiteApp,
  siteBase: string = SITE.url,
) {
  const repoUrl = sourceRepoUrl(app);
  const categoryMap: Record<SuiteApp['category'], string> = {
    'nucleo-infra': 'UtilitiesApplication',
    midia: 'MultimediaApplication',
    produtividade: 'ProductivityApplication',
    saude: 'HealthApplication',
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${app.name} — ${SITE.name}`,
    alternateName: app.name,
    applicationCategory: categoryMap[app.category],
    operatingSystem: app.platforms.join(', '),
    description: app.longDescription,
    url: absoluteUrl(`/apps/${app.slug}`, siteBase),
    ...(repoUrl ? { downloadUrl: repoUrl } : {}),
    license: SITE.license.url,
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'BRL',
    },
    author: {
      '@type': 'Person',
      name: SITE.author.name,
      url: SITE.author.github,
    },
    featureList: app.features.map((f) => f.title),
  };
}

/** Só existe quando o repositório é público; sem ele, a ficha não declara código-fonte. */
export function buildSoftwareSourceCodeSchema(
  app: SuiteApp,
  siteBase: string = SITE.url,
) {
  const repoUrl = sourceRepoUrl(app);
  if (!repoUrl) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: app.name,
    description: app.shortDescription,
    codeRepository: repoUrl,
    url: absoluteUrl(`/apps/${app.slug}`, siteBase),
    license: SITE.license.url,
    author: {
      '@type': 'Person',
      name: SITE.author.name,
      url: SITE.author.github,
    },
    isPartOf: {
      '@type': 'SoftwareApplication',
      name: SITE.name,
      url: absoluteUrl('/', siteBase),
    },
  };
}

export function buildTechArticleSchema(params: {
  title: string;
  description: string;
  path: string;
  updatedAt?: string;
  siteBase?: string;
}) {
  const siteBase = params.siteBase ?? SITE.url;
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: params.title,
    description: params.description,
    url: absoluteUrl(params.path, siteBase),
    inLanguage: SITE.lang,
    dateModified: params.updatedAt ?? '2026-11-24',
    license: SITE.license.url,
    author: {
      '@type': 'Person',
      name: SITE.author.name,
      url: SITE.author.github,
    },
    publisher: {
      '@type': 'Person',
      name: SITE.author.name,
      url: SITE.author.github,
    },
  };
}
