import React from 'react';
import { GUIDES, GUIDES_HUB_META } from '../content/guides';
import { CALCULATOR_LINKS, SYNLIV_PRODUCT_URL } from '../content/siteMeta';

const handleNav = (e, href, onNavigate) => {
  if (href.startsWith('http')) return;
  e.preventDefault();
  onNavigate(href);
};

const ContentSection = ({ section }) => (
  <section className="seo-article-section">
    <h2 className="seo-h2">{section.heading}</h2>
    {section.paragraphs?.map((p, idx) => (
      <p key={idx} className="seo-prose">
        {p}
      </p>
    ))}
    {section.formulas && section.formulas.length > 0 && (
      <div className="seo-formula-box" role="region" aria-label={`Formulas for ${section.heading}`}>
        {section.formulas.map((f, idx) => (
          <code key={idx} className="seo-formula-line">
            {f}
          </code>
        ))}
      </div>
    )}
    {section.table && (
      <div className="seo-table-wrap">
        <table className="seo-table">
          <thead>
            <tr>
              {section.table.headers.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.table.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className={cIdx === 0 ? 'seo-td-strong' : ''}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
    {section.paragraphsAfter?.map((p, idx) => (
      <p key={`after-${idx}`} className="seo-prose">
        {p}
      </p>
    ))}
    {section.note && <p className="seo-note">{section.note}</p>}
  </section>
);

export const LandingPageView = ({ page, onNavigate }) => (
  <main className="seo-page-main">
    <article className="seo-container seo-narrow">
      <nav className="seo-breadcrumb" aria-label="Breadcrumb">
        <a href="/" onClick={(e) => handleNav(e, '/', onNavigate)}>Profitlytics</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{page.navLabel}</span>
      </nav>

      <header className="seo-page-header">
        <h1 className="seo-h1">{page.h1}</h1>
        <p className="seo-lead">{page.lead}</p>
        <div className="seo-cta-row">
          <a
            href={page.ctaHref}
            onClick={(e) => handleNav(e, page.ctaHref, onNavigate)}
            className="seo-btn-primary"
          >
            {page.ctaLabel}
          </a>
          {page.secondaryCtaLabel && (
            <a
              href={page.secondaryCtaHref}
              onClick={(e) => handleNav(e, page.secondaryCtaHref, onNavigate)}
              className="seo-btn-secondary"
              rel={page.secondaryCtaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              {page.secondaryCtaLabel}
            </a>
          )}
        </div>
      </header>

      {page.sections.map((section) => (
        <ContentSection key={section.heading} section={section} />
      ))}

      {page.faqs && page.faqs.length > 0 && (
        <section className="seo-article-section">
          <h2 className="seo-h2">Common questions</h2>
          <div className="seo-faq-list">
            {page.faqs.map((faq) => (
              <details key={faq.q} className="seo-faq-item">
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {page.relatedLinks && page.relatedLinks.length > 0 && (
        <aside className="seo-related-box" aria-label="Related calculators and guides">
          <h2 className="seo-h3">Related calculators and guides</h2>
          <ul className="seo-related-list">
            {page.relatedLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={(e) => handleNav(e, link.href, onNavigate)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  </main>
);

export const GuidesHubView = ({ onNavigate }) => (
  <main className="seo-page-main">
    <div className="seo-container">
      <nav className="seo-breadcrumb" aria-label="Breadcrumb">
        <a href="/" onClick={(e) => handleNav(e, '/', onNavigate)}>Profitlytics</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Guides</span>
      </nav>

      <header className="seo-page-header">
        <h1 className="seo-h1">{GUIDES_HUB_META.h1}</h1>
        <p className="seo-lead">{GUIDES_HUB_META.lead}</p>
        <div className="seo-cta-row">
          <a href="/" onClick={(e) => handleNav(e, '/', onNavigate)} className="seo-btn-primary">
            Open Interactive Calculator
          </a>
          <a href="/#v2" onClick={(e) => handleNav(e, '/#v2', onNavigate)} className="seo-btn-secondary">
            Open V2 Studio
          </a>
        </div>
      </header>

      <section className="seo-block">
        <h2 className="seo-h2">All guides ({GUIDES.length})</h2>
        <div className="seo-guide-list seo-guide-list-2col">
          {GUIDES.map((guide) => (
            <a
              key={guide.slug}
              href={guide.path}
              onClick={(e) => handleNav(e, guide.path, onNavigate)}
              className="seo-guide-item"
            >
              <span className="seo-guide-cat">{guide.category} · {guide.readTime}</span>
              <span className="seo-guide-title">{guide.title}</span>
              <span className="seo-guide-excerpt">{guide.excerpt}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="seo-block">
        <h2 className="seo-h2">Jump to a calculator view</h2>
        <div className="seo-link-list">
          {CALCULATOR_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNav(e, item.href, onNavigate)}
              className="seo-link-row"
            >
              <span className="seo-link-row-title">{item.title}</span>
              <span className="seo-link-row-desc">{item.summary}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  </main>
);

export const GuideArticleView = ({ guide, onNavigate }) => {
  const related = guide.relatedSlugs
    .map((slug) => GUIDES.find((g) => g.slug === slug))
    .filter(Boolean);

  return (
    <main className="seo-page-main">
      <article className="seo-container seo-narrow">
        <nav className="seo-breadcrumb" aria-label="Breadcrumb">
          <a href="/" onClick={(e) => handleNav(e, '/', onNavigate)}>Profitlytics</a>
          <span aria-hidden="true">/</span>
          <a href="/guides" onClick={(e) => handleNav(e, '/guides', onNavigate)}>Guides</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{guide.category}</span>
        </nav>

        <header className="seo-page-header">
          <p className="seo-meta-line">
            {guide.category} · {guide.readTime} · Updated {guide.modified} · Published by{' '}
            <a href={SYNLIV_PRODUCT_URL} rel="noopener noreferrer">Synliv</a>
          </p>
          <h1 className="seo-h1">{guide.title}</h1>
          <p className="seo-lead">{guide.description}</p>
        </header>

        {guide.sections.map((section) => (
          <ContentSection key={section.heading} section={section} />
        ))}

        <div className="seo-cta-panel">
          <div>
            <h2 className="seo-h3">Try these numbers with your own assumptions</h2>
            <p className="seo-prose-sm">
              Profitlytics runs locally in your browser with no signup required. Replace the illustrative examples with your pricing, conversion rates, and costs.
            </p>
          </div>
          <a
            href={guide.ctaHref}
            onClick={(e) => handleNav(e, guide.ctaHref, onNavigate)}
            className="seo-btn-primary"
          >
            {guide.ctaLabel}
          </a>
        </div>

        {related.length > 0 && (
          <aside className="seo-related-box" aria-label="Related guides">
            <h2 className="seo-h3">Continue reading</h2>
            <ul className="seo-related-list">
              {related.map((item) => (
                <li key={item.slug}>
                  <a href={item.path} onClick={(e) => handleNav(e, item.path, onNavigate)}>
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </article>
    </main>
  );
};
