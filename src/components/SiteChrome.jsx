import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { ProfitlyticsLogo } from './ProfitlyticsLogo';
import {
  NAV_ITEMS,
  CALCULATOR_LINKS,
  SYNLIV_URL,
  SYNLIV_PRODUCT_URL,
  GITHUB_URL,
  BRAND_LOCKUP,
} from '../content/siteMeta';
import { GUIDES } from '../content/guides';

export const SiteHeader = ({ currentPath, onNavigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLink = (e, href) => {
    if (href.startsWith('http')) return;
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(href);
  };

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a
          href="/"
          className="site-brand"
          onClick={(e) => handleLink(e, '/')}
          aria-label="Profitlytics by Synliv home"
        >
          <ProfitlyticsLogo size={26} title="" />
          <span className="site-brand-text">
            <strong className="profitlytics-wordmark">Profitlytics</strong>
            <span className="site-brand-sub">by Synliv</span>
          </span>
        </a>

        <nav className="site-nav-desktop" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/'
                ? currentPath === '/'
                : currentPath === item.href || currentPath.startsWith(item.href + '/');
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                className={`site-nav-link ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </a>
            );
          })}
          <a
            href="/#v2"
            className="site-nav-cta"
            onClick={(e) => handleLink(e, '/#v2')}
          >
            V2 Studio
          </a>
        </nav>

        <button
          type="button"
          className="site-menu-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          <span>Menu</span>
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-nav-drawer" className="site-nav-mobile" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/'
                ? currentPath === '/'
                : currentPath === item.href || currentPath.startsWith(item.href + '/');
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                className={`site-nav-mobile-link ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </a>
            );
          })}
          <a
            href="/#v2"
            className="site-nav-mobile-link accent"
            onClick={(e) => handleLink(e, '/#v2')}
          >
            Open V2 Studio
          </a>
        </nav>
      )}
    </header>
  );
};

export const SiteFooter = ({ onNavigate }) => {
  const handleLink = (e, href) => {
    if (href.startsWith('http')) return;
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <div className="site-footer-lockup">
            <ProfitlyticsLogo size={28} title="" />
            <div className="site-footer-title">{BRAND_LOCKUP}</div>
          </div>
          <p className="site-footer-copy">
            Local-first SaaS profitability and unit economics modeling directly in your browser.
            No login or backend database required for core calculations. Built by{' '}
            <a href={SYNLIV_URL} rel="noopener noreferrer">
              Synliv
            </a>
            , an independent product studio in Warangal, Telangana, India.
          </p>
          <p className="site-footer-note">
            Calculations are mathematical planning projections based on user inputs, not financial, tax, or investment advice. Web usage analytics via Vercel Analytics.
          </p>
        </div>

        <div className="site-footer-col">
          <div className="site-footer-heading">Calculators</div>
          <ul>
            {CALCULATOR_LINKS.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={(e) => handleLink(e, item.href)}>
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="site-footer-col">
          <div className="site-footer-heading">Guides &amp; Studio</div>
          <ul>
            <li>
              <a href="/guides" onClick={(e) => handleLink(e, '/guides')}>
                All SaaS Economics Guides
              </a>
            </li>
            {GUIDES.slice(0, 4).map((guide) => (
              <li key={guide.slug}>
                <a href={guide.path} onClick={(e) => handleLink(e, guide.path)}>
                  {guide.title.replace(': A Practical Guide', '')}
                </a>
              </li>
            ))}
            <li>
              <a href="/about" onClick={(e) => handleLink(e, '/about')}>
                About &amp; Methodology
              </a>
            </li>
            <li>
              <a href={SYNLIV_PRODUCT_URL} rel="noopener noreferrer">
                Profitlytics on Synliv
              </a>
            </li>
            <li>
              <a href={GITHUB_URL} rel="noopener noreferrer">
                Source on GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span>© {new Date().getFullYear()} Synliv. Profitlytics is a product by Synliv.</span>
        <span>
          <a href={SYNLIV_URL} rel="noopener noreferrer">
            synliv.app
          </a>
        </span>
      </div>
    </footer>
  );
};
