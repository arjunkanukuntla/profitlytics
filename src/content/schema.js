import {
  SITE_URL,
  SYNLIV_URL,
  SYNLIV_PRODUCT_URL,
  OG_IMAGE_URL,
  APP_PREVIEW_URL,
  OFFICIAL_DESCRIPTION,
  HOME_META,
  HOME_FAQS,
  LAST_UPDATED,
  SUPPORTED_CURRENCIES,
} from './siteMeta.js';

export const SYNLIV_ORG_ID = `${SYNLIV_URL}/#organization`;
export const PROFITLYTICS_APP_ID = `${SITE_URL}/#app`;
export const PROFITLYTICS_SITE_ID = `${SITE_URL}/#website`;

export function buildOrganizationSchema() {
  return {
    '@type': 'Organization',
    '@id': SYNLIV_ORG_ID,
    name: 'Synliv',
    url: `${SYNLIV_URL}/`,
    logo: `${SYNLIV_URL}/brand/synliv-symbol.png`,
    email: 'mailto:grievance@synliv.com',
    foundingDate: '2025-05',
    founder: {
      '@type': 'Person',
      name: 'Arjun Kanukuntla',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Warangal',
      addressRegion: 'Telangana',
      addressCountry: 'IN',
    },
    description:
      'Independent product studio in Warangal, Telangana, India building practical digital products across consumer technology, applied AI, productivity, and business software.',
  };
}

export function buildWebSiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': PROFITLYTICS_SITE_ID,
    name: 'Profitlytics by Synliv',
    alternateName: 'Profitlytics',
    url: `${SITE_URL}/`,
    description: OFFICIAL_DESCRIPTION,
    publisher: { '@id': SYNLIV_ORG_ID },
  };
}

export function buildWebAppSchema() {
  return {
    '@type': 'WebApplication',
    '@id': PROFITLYTICS_APP_ID,
    name: 'Profitlytics',
    alternateName: 'Profitlytics by Synliv',
    url: `${SITE_URL}/`,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'FinancialModelingApplication',
    operatingSystem: 'Web (browser-based)',
    browserRequirements: 'Requires JavaScript enabled in a modern web browser.',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description: OFFICIAL_DESCRIPTION,
    image: OG_IMAGE_URL,
    screenshot: APP_PREVIEW_URL,
    logo: `${SITE_URL}/profitlytics-logo-512.png`,
    creator: { '@id': SYNLIV_ORG_ID },
    publisher: { '@id': SYNLIV_ORG_ID },
    sameAs: [SYNLIV_PRODUCT_URL, 'https://github.com/arjunkanukuntla/profitlytics'],
    featureList: [
      'Dynamic multi-tier subscription pricing with annual billing mix and conversion modeling',
      'Independent vs Included free-user baseline cost models with Active Free %, trial mode, and reset cadence',
      'Optional ad and sponsorship revenue modeling to test free-tier cost coverage',
      'Percentage plus flat per-transaction fee presets and inclusive/exclusive tax (GST/VAT) modeling',
      'Break-even conversion percentage, paid user count, and custom Target Monthly Profit solver',
      'Split-screen Scenario Workshop comparing baseline and hypothetical models',
      'Static multi-currency conversion across 10 currencies (' + SUPPORTED_CURRENCIES.map((c) => c.code).join(', ') + ') in both V1 and V2',
      'V2 Studio with per-tier unit costs, margin-adjusted LTV/CAC, payback, Quick Ratio, NRR, Magic Number, cash runway, fragility stress tests, and 12/24-month projections',
      'Shareable URL state, CSV export, JSON backup/import, and localStorage persistence with no signup required',
    ],
  };
}

export function buildBreadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqSchema(faqs) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
}

export function buildHomeJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationSchema(),
      buildWebSiteSchema(),
      buildWebAppSchema(),
      {
        '@type': 'WebPage',
        url: `${SITE_URL}/`,
        name: HOME_META.title,
        description: HOME_META.description,
        isPartOf: { '@id': PROFITLYTICS_SITE_ID },
        about: { '@id': PROFITLYTICS_APP_ID },
        dateModified: LAST_UPDATED,
      },
      buildFaqSchema(HOME_FAQS),
    ],
  };
}

export function buildLandingJsonLd(page) {
  const url = `${SITE_URL}${page.path}`;
  const graph = [
    buildOrganizationSchema(),
    buildWebSiteSchema(),
    {
      '@type': 'WebPage',
      url,
      name: page.title,
      description: page.description,
      isPartOf: { '@id': PROFITLYTICS_SITE_ID },
      about: { '@id': PROFITLYTICS_APP_ID },
      dateModified: LAST_UPDATED,
    },
    buildBreadcrumbSchema([
      { name: 'Profitlytics', url: `${SITE_URL}/` },
      { name: page.h1, url },
    ]),
  ];
  if (page.faqs && page.faqs.length > 0) {
    graph.push(buildFaqSchema(page.faqs));
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function buildGuidesHubJsonLd(guidesHubMeta, guides) {
  const url = `${SITE_URL}${guidesHubMeta.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationSchema(),
      buildWebSiteSchema(),
      {
        '@type': 'CollectionPage',
        url,
        name: guidesHubMeta.title,
        description: guidesHubMeta.description,
        isPartOf: { '@id': PROFITLYTICS_SITE_ID },
        dateModified: LAST_UPDATED,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: guides.map((g, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: g.title,
            url: `${SITE_URL}${g.path}`,
          })),
        },
      },
      buildBreadcrumbSchema([
        { name: 'Profitlytics', url: `${SITE_URL}/` },
        { name: 'Guides', url },
      ]),
    ],
  };
}

export function buildGuideArticleJsonLd(guide) {
  const url = `${SITE_URL}${guide.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationSchema(),
      buildWebSiteSchema(),
      {
        '@type': 'Article',
        headline: guide.title,
        description: guide.description,
        url,
        mainEntityOfPage: url,
        image: OG_IMAGE_URL,
        datePublished: guide.published,
        dateModified: guide.modified,
        articleSection: guide.category,
        author: { '@id': SYNLIV_ORG_ID },
        publisher: { '@id': SYNLIV_ORG_ID },
        isPartOf: { '@id': PROFITLYTICS_SITE_ID },
      },
      buildBreadcrumbSchema([
        { name: 'Profitlytics', url: `${SITE_URL}/` },
        { name: 'Guides', url: `${SITE_URL}/guides` },
        { name: guide.title, url },
      ]),
    ],
  };
}
