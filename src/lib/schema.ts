// JSON-LD builders for content pages (topic pages, guides hub).
import { SITE } from '../data/content';

const PUBLISHER = {
  '@type': 'Organization',
  name: '12F ApS',
  url: 'https://12f.dk',
  logo: { '@type': 'ImageObject', url: `${SITE}/img/icon.png` },
};

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

export function faqLd(faq: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function articleLd(o: {
  url: string;
  headline: string;
  description: string;
  image: string;
  inLanguage: string;
  updated?: string;
}) {
  return {
    '@type': 'Article',
    '@id': `${o.url}#article`,
    mainEntityOfPage: o.url,
    url: o.url,
    headline: o.headline,
    description: o.description,
    image: `${SITE}${o.image}`,
    inLanguage: o.inLanguage,
    ...(o.updated ? { datePublished: o.updated, dateModified: o.updated } : {}),
    author: { '@type': 'Organization', name: '12F ApS', url: 'https://12f.dk' },
    publisher: PUBLISHER,
    about: {
      '@type': 'MobileApplication',
      name: 'SonicSnap: Toddler Learning',
      operatingSystem: 'iOS',
      applicationCategory: 'EducationalApplication',
    },
  };
}

/** Wraps nodes in one @graph document, as a JSON string for <script type="application/ld+json">. */
export function graph(...nodes: object[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}
