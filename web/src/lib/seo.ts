import type { Metadata } from 'next';
import { AUTHOR, NPM, REPO, SITE, type FaqItem } from '@/content/site';
import { absoluteUrl } from '@/lib/url';

export type JsonLdObject = Record<string, unknown>;

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  markdownPath?: string;
}

const OG_IMAGE = { url: '/og.png', width: 1200, height: 630, alt: `${SITE.name}: ${SITE.tagline}` };

export const sharedOpenGraph = { siteName: SITE.name, locale: 'en_US', images: [OG_IMAGE] } satisfies Metadata['openGraph'];
export const sharedTwitter = { card: 'summary_large_image', creator: AUTHOR.x, images: [OG_IMAGE.url] } satisfies Metadata['twitter'];

export function pageMetadata({ title, description, path, type = 'website', markdownPath }: PageMetadataOptions): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      types: { 'text/plain': '/llms.txt', ...(markdownPath ? { 'text/markdown': markdownPath } : {}) },
    },
    openGraph: { ...sharedOpenGraph, type, title, description, url: path },
    twitter: { ...sharedTwitter, title, description },
  };
}

const person = {
  '@type': 'Person',
  name: AUTHOR.name,
  url: AUTHOR.site,
  sameAs: AUTHOR.sameAs,
};

export function websiteSchema(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: absoluteUrl('/'),
    description: SITE.description,
    author: person,
  };
}

export function softwareSchema(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE.name,
    description: SITE.description,
    url: absoluteUrl('/'),
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'macOS, Linux, Windows',
    softwareRequirements: 'Node.js 20.11+',
    license: 'https://opensource.org/licenses/MIT',
    downloadUrl: NPM,
    sameAs: [REPO, NPM],
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: person,
  };
}

export function faqSchema(faq: readonly FaqItem[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

export function breadcrumbSchema(items: readonly { name: string; path: string }[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleSchema(options: { title: string; description: string; path: string; section: string }): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: options.title,
    description: options.description,
    url: absoluteUrl(options.path),
    articleSection: options.section,
    inLanguage: 'en',
    author: person,
    publisher: person,
    isPartOf: { '@type': 'WebSite', name: `${SITE.name} docs` },
  };
}
