import fs from 'node:fs';
import path from 'node:path';
import {
  SITE_URL,
  SYNLIV_URL,
  SYNLIV_PRODUCT_URL,
  GITHUB_URL,
  OG_IMAGE_URL,
  HOME_META,
  BRAND_LOCKUP,
  NAV_ITEMS,
  CALCULATOR_LINKS,
  SUPPORTED_CURRENCIES,
  FEE_PRESET_EXAMPLES,
  HOME_FAQS,
  LAST_UPDATED,
} from '../src/content/siteMeta.js';
import { LANDING_PAGES } from '../src/content/landingPages.js';
import { GUIDES, GUIDES_HUB_META } from '../src/content/guides.js';
import {
  buildHomeJsonLd,
  buildLandingJsonLd,
  buildGuidesHubJsonLd,
  buildGuideArticleJsonLd,
} from '../src/content/schema.js';

const DIST_DIR = path.join(process.cwd(), 'dist');
const PUBLIC_DIR = path.join(process.cwd(), 'public');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHeader(currentPath) {
  const navLinks = NAV_ITEMS.map((item) => {
    const active = item.href === '/' ? currentPath === '/' : currentPath === item.href || currentPath.startsWith(`${item.href}/`);
    return `<a href="${esc(item.href)}" class="site-nav-link${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`;
  }).join('');

  return `<header class="site-header">
  <div class="site-header-inner">
    <a href="/" class="site-brand" aria-label="Profitlytics by Synliv home">
      <img src="/profitlytics-logo.svg" alt="" width="28" height="28" style="display:block;flex-shrink:0;" />
      <span class="site-brand-text"><strong>Profitlytics</strong><span class="site-brand-sub">by Synliv</span></span>
    </a>
    <nav class="site-nav-desktop" aria-label="Primary navigation">${navLinks}<a href="/#v2" class="site-nav-cta">V2 Studio</a></nav>
  </div>
</header>`;
}

function renderFooter() {
  const calcLinks = CALCULATOR_LINKS.map(
    (item) => `<li><a href="${esc(item.href)}">${esc(item.title)}</a></li>`
  ).join('');
  const guideLinks = GUIDES.slice(0, 4)
    .map((g) => `<li><a href="${esc(g.path)}">${esc(g.title.replace(': A Practical Guide', ''))}</a></li>`)
    .join('');

  return `<footer class="site-footer">
  <div class="site-footer-inner">
    <div class="site-footer-brand">
      <div class="site-footer-lockup"><img src="/profitlytics-logo.svg" alt="" width="24" height="24" style="display:block;flex-shrink:0;" /><div class="site-footer-title">${esc(BRAND_LOCKUP)}</div></div>
      <p class="site-footer-copy">Local-first SaaS profitability and unit economics modeling directly in your browser. Built by <a href="${esc(SYNLIV_URL)}" rel="noopener noreferrer">Synliv</a>, an independent product studio in Warangal, Telangana, India.</p>
      <p class="site-footer-note">Calculations are mathematical planning projections based on user inputs, not financial, tax, or investment advice. Web usage analytics via Vercel Analytics.</p>
    </div>
    <div class="site-footer-col">
      <div class="site-footer-heading">Calculators</div>
      <ul>${calcLinks}</ul>
    </div>
    <div class="site-footer-col">
      <div class="site-footer-heading">Guides &amp; Studio</div>
      <ul>
        <li><a href="/guides">All SaaS Economics Guides</a></li>
        ${guideLinks}
        <li><a href="/about">About &amp; Methodology</a></li>
        <li><a href="${esc(SYNLIV_PRODUCT_URL)}" rel="noopener noreferrer">Profitlytics on Synliv</a></li>
        <li><a href="${esc(GITHUB_URL)}" rel="noopener noreferrer">Source on GitHub</a></li>
      </ul>
    </div>
  </div>
  <div class="site-footer-bottom">
    <span>&copy; ${new Date().getFullYear()} Synliv. Profitlytics is a product by Synliv.</span>
    <span><a href="${esc(SYNLIV_URL)}" rel="noopener noreferrer">synliv.app</a></span>
  </div>
</footer>`;
}

function renderContentSection(section) {
  const paras = (section.paragraphs || []).map((p) => `<p class="seo-prose">${esc(p)}</p>`).join('\n');
  const formulas =
    section.formulas && section.formulas.length > 0
      ? `<div class="seo-formula-box">${section.formulas.map((f) => `<code class="seo-formula-line">${esc(f)}</code>`).join('')}</div>`
      : '';
  const table = section.table
    ? `<div class="seo-table-wrap"><table class="seo-table"><thead><tr>${section.table.headers
        .map((h) => `<th>${esc(h)}</th>`)
        .join('')}</tr></thead><tbody>${section.table.rows
        .map(
          (row) =>
            `<tr>${row
              .map((cell, i) => `<td${i === 0 ? ' class="seo-td-strong"' : ''}>${esc(cell)}</td>`)
              .join('')}</tr>`
        )
        .join('')}</tbody></table></div>`
    : '';
  const after = (section.paragraphsAfter || []).map((p) => `<p class="seo-prose">${esc(p)}</p>`).join('\n');
  const note = section.note ? `<p class="seo-note">${esc(section.note)}</p>` : '';
  return `<section class="seo-article-section"><h2 class="seo-h2">${esc(section.heading)}</h2>${paras}${formulas}${table}${after}${note}</section>`;
}

function renderHomeBody() {
  const feeRows = FEE_PRESET_EXAMPLES.map(
    (r) => `<tr><td class="seo-td-strong">${esc(r.name)}</td><td class="seo-mono">${esc(r.rate)}</td><td>${esc(r.note)}</td></tr>`
  ).join('');
  const calcItems = CALCULATOR_LINKS.map(
    (c) => `<a href="${esc(c.href)}" class="seo-link-row"><span class="seo-link-row-title">${esc(c.title)}</span><span class="seo-link-row-desc">${esc(c.summary)}</span></a>`
  ).join('');
  const guideItems = GUIDES.slice(0, 6)
    .map(
      (g) => `<a href="${esc(g.path)}" class="seo-guide-item"><span class="seo-guide-cat">${esc(g.category)} · ${esc(g.readTime)}</span><span class="seo-guide-title">${esc(g.title)}</span><span class="seo-guide-excerpt">${esc(g.excerpt)}</span></a>`
    )
    .join('');
  const faqs = HOME_FAQS.map(
    (f) => `<details class="seo-faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`
  ).join('');

  return `<div class="app-shell">
${renderHeader('/')}
<main class="seo-home-section">
  <div class="seo-container">
    <header class="seo-page-header">
      <h1 class="seo-h1">SaaS Profitability &amp; Unit Economics Calculator</h1>
      <p class="seo-lead">Model multi-tier pricing, free-user costs, platform fees, break-even conversion, and scenarios directly in your browser. Free, local-first, no signup.</p>
      <div class="seo-cta-row">
        <a href="/guides" class="seo-btn-secondary">Read guides</a>
        <a href="/#v2" class="seo-btn-primary">Open V2 Studio</a>
      </div>
    </header>
    <div class="seo-lead-block">
      <h2 class="seo-h2">Local-first SaaS profitability and unit economics modeling</h2>
      <p class="seo-prose">Profitlytics is a browser-based financial modeling tool built by Synliv for SaaS founders, indie hackers, and independent product builders. Model subscription tiers, free-to-paid conversion rates, variable resource consumption, platform commissions, fixed monthly expenses, and break-even conversion percentage without maintaining complex spreadsheets.</p>
      <p class="seo-prose">V1 supports multi-tier pricing, Independent vs Included free-user cost models, static conversion across 10 currencies (${SUPPORTED_CURRENCIES.map((c) => c.code).join(', ')}), and split-screen scenario comparison. V2 Studio adds saved multi-scenario matrices, MRR/ARR waterfalls, LTV/CAC, payback period, Quick Ratio, NRR, cash runway estimation, and fragility stress tests.</p>
    </div>
    <figure class="seo-preview-figure">
      <img src="/profitlytics-app-preview.webp" alt="Profitlytics interactive SaaS profitability calculator showing sidebar inputs, net margin cards, and financial breakdown chart" width="1200" height="675" class="seo-preview-img" />
      <figcaption class="seo-figcaption">Profitlytics V1 workspace modeling subscription tiers, user cost assumptions, platform fees, and break-even conversion in the browser.</figcaption>
    </figure>
    <div class="seo-block">
      <h2 class="seo-h2">Configurable platform fee example presets</h2>
      <div class="seo-table-wrap"><table class="seo-table"><thead><tr><th>Preset label</th><th>Example rate</th><th>Scope note</th></tr></thead><tbody>${feeRows}</tbody></table></div>
    </div>
    <div class="seo-block">
      <h2 class="seo-h2">Dedicated modeling tools</h2>
      <div class="seo-link-list">${calcItems}</div>
    </div>
    <div class="seo-block">
      <h2 class="seo-h2">SaaS economics guides</h2>
      <div class="seo-guide-list">${guideItems}</div>
    </div>
    <div class="seo-block">
      <h2 class="seo-h2">Questions about Profitlytics</h2>
      <div class="seo-faq-list">${faqs}</div>
    </div>
  </div>
</main>
${renderFooter()}
</div>`;
}

function renderLandingBody(page) {
  const sections = page.sections.map(renderContentSection).join('\n');
  const faqs =
    page.faqs && page.faqs.length > 0
      ? `<section class="seo-article-section"><h2 class="seo-h2">Common questions</h2><div class="seo-faq-list">${page.faqs
          .map((f) => `<details class="seo-faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
          .join('')}</div></section>`
      : '';
  const related =
    page.relatedLinks && page.relatedLinks.length > 0
      ? `<aside class="seo-related-box"><h2 class="seo-h3">Related calculators and guides</h2><ul class="seo-related-list">${page.relatedLinks
          .map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`)
          .join('')}</ul></aside>`
      : '';

  return `<div class="app-shell">
${renderHeader(page.path)}
<main class="seo-page-main">
  <article class="seo-container seo-narrow">
    <nav class="seo-breadcrumb" aria-label="Breadcrumb"><a href="/">Profitlytics</a> / <span aria-current="page">${esc(page.navLabel)}</span></nav>
    <header class="seo-page-header">
      <h1 class="seo-h1">${esc(page.h1)}</h1>
      <p class="seo-lead">${esc(page.lead)}</p>
      <div class="seo-cta-row">
        <a href="${esc(page.ctaHref)}" class="seo-btn-primary">${esc(page.ctaLabel)}</a>
        ${page.secondaryCtaLabel ? `<a href="${esc(page.secondaryCtaHref)}" class="seo-btn-secondary">${esc(page.secondaryCtaLabel)}</a>` : ''}
      </div>
    </header>
    ${sections}
    ${faqs}
    ${related}
  </article>
</main>
${renderFooter()}
</div>`;
}

function renderGuidesHubBody() {
  const cards = GUIDES.map(
    (g) => `<a href="${esc(g.path)}" class="seo-guide-item"><span class="seo-guide-cat">${esc(g.category)} · ${esc(g.readTime)}</span><span class="seo-guide-title">${esc(g.title)}</span><span class="seo-guide-excerpt">${esc(g.excerpt)}</span></a>`
  ).join('');
  const calcItems = CALCULATOR_LINKS.map(
    (c) => `<a href="${esc(c.href)}" class="seo-link-row"><span class="seo-link-row-title">${esc(c.title)}</span><span class="seo-link-row-desc">${esc(c.summary)}</span></a>`
  ).join('');

  return `<div class="app-shell">
${renderHeader('/guides')}
<main class="seo-page-main">
  <div class="seo-container">
    <nav class="seo-breadcrumb" aria-label="Breadcrumb"><a href="/">Profitlytics</a> / <span aria-current="page">Guides</span></nav>
    <header class="seo-page-header">
      <h1 class="seo-h1">${esc(GUIDES_HUB_META.h1)}</h1>
      <p class="seo-lead">${esc(GUIDES_HUB_META.lead)}</p>
      <div class="seo-cta-row">
        <a href="/" class="seo-btn-primary">Open Interactive Calculator</a>
        <a href="/#v2" class="seo-btn-secondary">Open V2 Studio</a>
      </div>
    </header>
    <section class="seo-block"><h2 class="seo-h2">All guides (${GUIDES.length})</h2><div class="seo-guide-list seo-guide-list-2col">${cards}</div></section>
    <section class="seo-block"><h2 class="seo-h2">Jump to a calculator view</h2><div class="seo-link-list">${calcItems}</div></section>
  </div>
</main>
${renderFooter()}
</div>`;
}

function renderGuideBody(guide) {
  const sections = guide.sections.map(renderContentSection).join('\n');
  const related = guide.relatedSlugs
    .map((slug) => GUIDES.find((g) => g.slug === slug))
    .filter(Boolean)
    .map((g) => `<li><a href="${esc(g.path)}">${esc(g.title)}</a></li>`)
    .join('');

  return `<div class="app-shell">
${renderHeader(guide.path)}
<main class="seo-page-main">
  <article class="seo-container seo-narrow">
    <nav class="seo-breadcrumb" aria-label="Breadcrumb"><a href="/">Profitlytics</a> / <a href="/guides">Guides</a> / <span aria-current="page">${esc(guide.category)}</span></nav>
    <header class="seo-page-header">
      <p class="seo-meta-line">${esc(guide.category)} · ${esc(guide.readTime)} · Updated ${esc(guide.modified)} · Published by Synliv</p>
      <h1 class="seo-h1">${esc(guide.title)}</h1>
      <p class="seo-lead">${esc(guide.description)}</p>
    </header>
    ${sections}
    <div class="seo-cta-panel">
      <div><h2 class="seo-h3">Try these numbers with your own assumptions</h2><p class="seo-prose-sm">Profitlytics runs locally in your browser with no signup required.</p></div>
      <a href="${esc(guide.ctaHref)}" class="seo-btn-primary">${esc(guide.ctaLabel)}</a>
    </div>
    <aside class="seo-related-box"><h2 class="seo-h3">Continue reading</h2><ul class="seo-related-list">${related}</ul></aside>
  </article>
</main>
${renderFooter()}
</div>`;
}

function injectHeadAndBody(template, { path: pagePath, title, description, ogTitle, ogDescription, ogType = 'website', jsonLd, bodyHtml }) {
  const canonical = `${SITE_URL}${pagePath === '/' ? '/' : pagePath}`;
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`);
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${esc(canonical)}" />`
  );
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${esc(description)}" />`
  );
  html = html.replace(
    /<meta property="og:type" content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${esc(ogType)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${esc(canonical)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${esc(ogTitle || title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${esc(ogDescription || description)}" />`
  );
  html = html.replace(
    /<meta property="og:image" content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${esc(OG_IMAGE_URL)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${esc(ogTitle || title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${esc(ogDescription || description)}" />`
  );
  html = html.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${esc(OG_IMAGE_URL)}" />`
  );

  // Remove any prior generated JSON-LD block, then inject fresh route-specific schema.
  html = html.replace(/<script type="application\/ld\+json" data-profitlytics-ld="true">[\s\S]*?<\/script>\s*/gi, '');
  const ldScript = `    <script type="application/ld+json" data-profitlytics-ld="true">${JSON.stringify(jsonLd)}</script>\n`;
  html = html.replace('</head>', `${ldScript}  </head>`);

  // Inject full prerendered HTML into #root so crawlers and users before JS see real content.
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  return html;
}

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

const routes = [
  {
    path: '/',
    priority: '1.0',
    title: HOME_META.title,
    description: HOME_META.description,
    ogTitle: HOME_META.ogTitle,
    ogDescription: HOME_META.ogDescription,
    ogType: 'website',
    jsonLd: buildHomeJsonLd(),
    bodyHtml: renderHomeBody(),
  },
  ...LANDING_PAGES.map((page) => ({
    path: page.path,
    priority: page.path === '/about' ? '0.6' : '0.9',
    title: page.title,
    description: page.description,
    ogTitle: page.title,
    ogDescription: page.description,
    ogType: 'website',
    jsonLd: buildLandingJsonLd(page),
    bodyHtml: renderLandingBody(page),
  })),
  {
    path: GUIDES_HUB_META.path,
    priority: '0.8',
    title: GUIDES_HUB_META.title,
    description: GUIDES_HUB_META.description,
    ogTitle: GUIDES_HUB_META.title,
    ogDescription: GUIDES_HUB_META.description,
    ogType: 'website',
    jsonLd: buildGuidesHubJsonLd(GUIDES_HUB_META, GUIDES),
    bodyHtml: renderGuidesHubBody(),
  },
  ...GUIDES.map((guide) => ({
    path: guide.path,
    priority: '0.8',
    title: guide.seoTitle,
    description: guide.description,
    ogTitle: guide.title,
    ogDescription: guide.description,
    ogType: 'article',
    jsonLd: buildGuideArticleJsonLd(guide),
    bodyHtml: renderGuideBody(guide),
  })),
];

for (const route of routes) {
  const html = injectHeadAndBody(template, route);
  if (route.path === '/') {
    fs.writeFileSync(TEMPLATE_PATH, html, 'utf8');
  } else {
    const outDir = path.join(DIST_DIR, route.path.replace(/^\/+/, ''));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map((r) => {
    const loc = `${SITE_URL}${r.path === '/' ? '/' : r.path}`;
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${LAST_UPDATED}</lastmod>\n    <priority>${r.priority}</priority>\n  </url>`;
  })
  .join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(`Prerendered ${routes.length} Profitlytics routes and wrote sitemap.xml (${routes.length} canonical URLs).`);
