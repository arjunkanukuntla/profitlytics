import React from 'react';
import {
  CALCULATOR_LINKS,
  SUPPORTED_CURRENCIES,
  FEE_PRESET_EXAMPLES,
  HOME_FAQS,
  SYNLIV_PRODUCT_URL,
  SYNLIV_URL,
} from '../content/siteMeta';
import { GUIDES } from '../content/guides';

export const HomeSeoSection = ({ onNavigate, onOpenV2 }) => {
  const handleLink = (e, href) => {
    if (href.startsWith('http')) return;
    if (href === '/#v2') {
      e.preventDefault();
      if (onOpenV2) onOpenV2();
      else onNavigate('/#v2');
      return;
    }
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <section className="seo-home-section" aria-labelledby="about-profitlytics-heading">
      <div className="seo-container">
        <div className="seo-lead-block">
          <h2 id="about-profitlytics-heading" className="seo-h2">
            Local-first SaaS profitability and unit economics modeling
          </h2>
          <p className="seo-prose">
            Profitlytics is a browser-based financial modeling tool built by{' '}
            <a href={SYNLIV_URL} rel="noopener noreferrer">Synliv</a> for SaaS founders, indie hackers, and independent product builders. Instead of maintaining fragile spreadsheets, you can model subscription tiers, free-to-paid conversion rates, variable resource consumption, platform commissions, fixed monthly expenses, and break-even conversion percentage directly in the interactive calculator above.
          </p>
          <p className="seo-prose">
            Revenue and user growth alone do not show whether a product is financially sustainable. Profitlytics started as a single-tier revenue-versus-cost calculator (V1) to solve that problem while building products at Synliv. Today, the main workspace supports multi-tier pricing, Independent vs Included free-user cost models, static conversion across 10 currencies, and split-screen scenario comparison. Opening{' '}
            <a href="/#v2" onClick={(e) => handleLink(e, '/#v2')}>V2 Studio</a> adds saved multi-scenario matrices, industry archetype templates, MRR/ARR waterfalls, LTV/CAC, payback period, Quick Ratio, NRR, cash runway estimation, and fragility stress tests.
          </p>
        </div>

        <figure className="seo-preview-figure">
          <img
            src="/profitlytics-app-preview.webp"
            alt="Profitlytics interactive SaaS profitability calculator showing sidebar inputs, net margin cards, and financial breakdown chart"
            width="1200"
            height="675"
            loading="lazy"
            className="seo-preview-img"
          />
          <figcaption className="seo-figcaption">
            Profitlytics V1 workspace modeling subscription tiers, user cost assumptions, platform fees, and break-even conversion in the browser.
          </figcaption>
        </figure>

        <div className="seo-split-grid">
          <div className="seo-panel">
            <h2 className="seo-h3">Independent vs Included user cost models</h2>
            <p className="seo-prose-sm">
              Free accounts consume API calls, storage, and compute before anyone upgrades. Profitlytics lets you switch between two explicit cost models:
            </p>
            <ul className="seo-list">
              <li>
                <strong>Separate (Independent):</strong> Paid users leave the free pool. Only unassigned free users pay baseline free usage, while paid tiers incur their tier-specific units.
              </li>
              <li>
                <strong>Base + Paid (Included):</strong> The entire audience pool incurs baseline free usage first, and paid tiers add tier-specific usage on top. Useful when every signup triggers onboarding compute or carries an always-on free quota.
              </li>
            </ul>
            <a
              href="/free-user-cost-calculator"
              onClick={(e) => handleLink(e, '/free-user-cost-calculator')}
              className="seo-inline-link"
            >
              Compare Independent vs Included formulas and examples
            </a>
          </div>

          <div className="seo-panel">
            <h2 className="seo-h3">Ten currencies with static reference rates</h2>
            <p className="seo-prose-sm">
              Switch your workspace currency in V1 across 10 currencies: {SUPPORTED_CURRENCIES.map((c) => `${c.code} (${c.symbol})`).join(', ')}. The quick converter compares figures using static reference rates stored inside the browser bundle. It does not call a live foreign-exchange API.
            </p>
            <h3 className="seo-h4">Client-side architecture</h3>
            <p className="seo-prose-sm">
              Core math runs inside your browser with localStorage persistence. No signup, account, backend database, external bank connection, or AI API is required. Basic anonymous web usage measurement is active via Vercel Analytics.
            </p>
            <a href="/about" onClick={(e) => handleLink(e, '/about')} className="seo-inline-link">
              Read architecture and methodology details
            </a>
          </div>
        </div>

        <div className="seo-block">
          <h2 className="seo-h2">Configurable platform fee example presets</h2>
          <p className="seo-prose">
            Built-in commission options provide quick starting assumptions for common billing channels. Actual rates vary by country, tax rules, payment method, program eligibility, and provider agreements, so use the Custom option for your exact blended fee.
          </p>
          <div className="seo-table-wrap">
            <table className="seo-table">
              <thead>
                <tr>
                  <th>Preset label</th>
                  <th>Example rate</th>
                  <th>Scope note</th>
                </tr>
              </thead>
              <tbody>
                {FEE_PRESET_EXAMPLES.map((row) => (
                  <tr key={row.name}>
                    <td className="seo-td-strong">{row.name}</td>
                    <td className="seo-mono">{row.rate}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="seo-block">
          <h2 className="seo-h2">Dedicated modeling tools</h2>
          <div className="seo-link-list">
            {CALCULATOR_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                className="seo-link-row"
              >
                <span className="seo-link-row-title">{item.title}</span>
                <span className="seo-link-row-desc">{item.summary}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="seo-block">
          <div className="seo-block-header">
            <h2 className="seo-h2">SaaS economics guides</h2>
            <a href="/guides" onClick={(e) => handleLink(e, '/guides')} className="seo-inline-link">
              View all {GUIDES.length} guides
            </a>
          </div>
          <div className="seo-guide-list">
            {GUIDES.slice(0, 6).map((guide) => (
              <a
                key={guide.slug}
                href={guide.path}
                onClick={(e) => handleLink(e, guide.path)}
                className="seo-guide-item"
              >
                <span className="seo-guide-cat">{guide.category} · {guide.readTime}</span>
                <span className="seo-guide-title">{guide.title}</span>
                <span className="seo-guide-excerpt">{guide.excerpt}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="seo-block">
          <h2 className="seo-h2">Questions about Profitlytics</h2>
          <div className="seo-faq-list">
            {HOME_FAQS.map((item) => (
              <details key={item.q} className="seo-faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="seo-studio-strip">
          <p className="seo-prose-sm">
            Profitlytics is a financial modeling tool built by{' '}
            <a href={SYNLIV_PRODUCT_URL} rel="noopener noreferrer">Synliv</a>. Explore other studio software and the full build history at{' '}
            <a href={SYNLIV_URL} rel="noopener noreferrer">synliv.app</a>.
          </p>
        </div>
      </div>
    </section>
  );
};
