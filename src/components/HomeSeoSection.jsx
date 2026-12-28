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
            Check if your app actually makes money (without messy spreadsheets)
          </h2>
          <p className="seo-prose">
            Profitlytics is a free browser calculator built by{' '}
            <a href={SYNLIV_URL} rel="noopener noreferrer">Synliv</a> for solo founders, indie hackers, and first-time builders. Enter your prices, how many users pay, what each user costs you to run, app store or payment fees, and your monthly bills. You instantly see whether you make money, lose money, and how many paying users you need to break even.
          </p>
          <p className="seo-prose">
            Getting lots of signups feels great, but signups alone do not pay server or API bills. Profitlytics started as a quick revenue-minus-cost check while building apps at Synliv. Today, V1 handles multiple pricing plans, two ways to count free users, 10 currencies, and side-by-side &quot;what if&quot; sliders. Opening{' '}
            <a href="/#v2" onClick={(e) => handleLink(e, '/#v2')}>V2 Studio</a> adds saved scenarios, starter templates, 12/24-month projections, how long your cash lasts, and worst-case stress tests.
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
            Profitlytics V1 showing pricing inputs, profit and loss cards, and the monthly breakdown chart right in your browser.
          </figcaption>
        </figure>

        <div className="seo-split-grid">
          <div className="seo-panel">
            <h2 className="seo-h3">Two ways to count free users</h2>
            <p className="seo-prose-sm">
              Free users still cost money for API calls, storage, and servers. Switch between two simple modes depending on how your app works:
            </p>
            <ul className="seo-list">
              <li>
                <strong>Separate (Independent):</strong> Only free users use the free quota. Once someone pays, you only count their paid plan usage.
              </li>
              <li>
                <strong>Base + Paid (Included):</strong> Everyone gets the free quota first (even people who pay later), and paid plans add extra usage on top. Use this if every new signup costs you money right away.
              </li>
            </ul>
            <a
              href="/free-user-cost-calculator"
              onClick={(e) => handleLink(e, '/free-user-cost-calculator')}
              className="seo-inline-link"
            >
              See side-by-side examples for free user costs
            </a>
          </div>

          <div className="seo-panel">
            <h2 className="seo-h3">10 currencies (quick sample rates)</h2>
            <p className="seo-prose-sm">
              Pick from 10 currencies in V1: {SUPPORTED_CURRENCIES.map((c) => `${c.code} (${c.symbol})`).join(', ')}. The converter uses built-in sample rates, not live exchange rates, so double-check exact amounts before sending an invoice.
            </p>
            <h3 className="seo-h4">Runs right in your browser</h3>
            <p className="seo-prose-sm">
              Your numbers stay saved on your own device. No signup, no login, no bank connection, and no AI guesswork. We only track basic anonymous page views using Vercel Analytics.
            </p>
            <a href="/about" onClick={(e) => handleLink(e, '/about')} className="seo-inline-link">
              How it works &amp; privacy details
            </a>
          </div>
        </div>

        <div className="seo-block">
          <h2 className="seo-h2">Common app store &amp; payment fees (examples)</h2>
          <p className="seo-prose">
            Pick a common fee below to get started fast. Real charges depend on your country, taxes, and account plan, so choose Custom anytime to type your exact fee.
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
