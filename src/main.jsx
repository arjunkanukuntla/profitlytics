import React, { useEffect, useState, Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import './index.css';

import { SiteHeader, SiteFooter } from './components/SiteChrome.jsx';
import { HomeSeoSection } from './components/HomeSeoSection.jsx';

const App = lazy(() => import('./App.jsx'));
import { HOME_META, OG_IMAGE_URL } from './content/siteMeta.js';
import { LANDING_PAGES } from './content/landingPages.js';
import { GUIDES, GUIDES_HUB_META } from './content/guides.js';
import {
  buildHomeJsonLd,
  buildLandingJsonLd,
  buildGuidesHubJsonLd,
  buildGuideArticleJsonLd,
} from './content/schema.js';
import { applyPageMeta } from './utils/seo.js';

const LandingPageView = lazy(() =>
  import('./components/EditorialPages.jsx').then((m) => ({ default: m.LandingPageView }))
);
const GuidesHubView = lazy(() =>
  import('./components/EditorialPages.jsx').then((m) => ({ default: m.GuidesHubView }))
);
const GuideArticleView = lazy(() =>
  import('./components/EditorialPages.jsx').then((m) => ({ default: m.GuideArticleView }))
);

function normalizePath(pathname) {
  return pathname.replace(/\/+$/, '') || '/';
}

function RootRouter() {
  const [path, setPath] = useState(() =>
    typeof window === 'undefined' ? '/' : normalizePath(window.location.pathname)
  );
  const [hash, setHash] = useState(() =>
    typeof window === 'undefined' ? '' : window.location.hash
  );

  const navigate = (nextHref) => {
    if (nextHref.startsWith('http')) {
      window.location.href = nextHref;
      return;
    }
    const [rawPath, rawHash] = nextHref.split('#');
    const cleanPath = normalizePath(rawPath || '/');
    const nextHash = rawHash ? `#${rawHash}` : '';

    if (cleanPath !== path || nextHash !== hash) {
      window.history.pushState({}, '', `${cleanPath}${nextHash}`);
      setPath(cleanPath);
      setHash(nextHash);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  useEffect(() => {
    const sync = () => {
      setPath(normalizePath(window.location.pathname));
      setHash(window.location.hash);
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const matchedLanding = LANDING_PAGES.find((p) => p.path === path);
  const matchedGuide = GUIDES.find((g) => g.path === path);
  const isGuidesHub = path === '/guides';
  const isV2Hash = path === '/' && (hash === '#v2' || window.location.search.includes('v2=true'));

  useEffect(() => {
    if (matchedLanding) {
      applyPageMeta({
        title: matchedLanding.title,
        description: matchedLanding.description,
        path: matchedLanding.path,
        jsonLd: buildLandingJsonLd(matchedLanding),
      });
    } else if (isGuidesHub) {
      applyPageMeta({
        title: GUIDES_HUB_META.title,
        description: GUIDES_HUB_META.description,
        path: GUIDES_HUB_META.path,
        jsonLd: buildGuidesHubJsonLd(GUIDES_HUB_META, GUIDES),
      });
    } else if (matchedGuide) {
      applyPageMeta({
        title: matchedGuide.seoTitle,
        description: matchedGuide.description,
        path: matchedGuide.path,
        type: 'article',
        ogImage: OG_IMAGE_URL,
        jsonLd: buildGuideArticleJsonLd(matchedGuide),
      });
    } else {
      applyPageMeta({
        title: HOME_META.title,
        description: HOME_META.description,
        path: '/',
        ogTitle: HOME_META.ogTitle,
        ogDescription: HOME_META.ogDescription,
        jsonLd: buildHomeJsonLd(),
      });
    }
  }, [path, matchedLanding, matchedGuide, isGuidesHub]);

  const fallback = (
    <main className="seo-page-main">
      <div className="seo-container seo-narrow">
        <p className="seo-prose">Loading page content...</p>
      </div>
    </main>
  );

  let content;
  if (matchedLanding) {
    content = (
      <Suspense fallback={fallback}>
        <LandingPageView page={matchedLanding} onNavigate={navigate} />
      </Suspense>
    );
  } else if (isGuidesHub) {
    content = (
      <Suspense fallback={fallback}>
        <GuidesHubView onNavigate={navigate} />
      </Suspense>
    );
  } else if (matchedGuide) {
    content = (
      <Suspense fallback={fallback}>
        <GuideArticleView guide={matchedGuide} onNavigate={navigate} />
      </Suspense>
    );
  } else {
    content = (
      <>
        {!isV2Hash && (
          <div className="home-hero-bar">
            <div className="home-hero-inner">
              <div>
                <h1 className="home-h1">SaaS Profitability &amp; Unit Economics Calculator</h1>
                <p className="home-subtitle">
                  Model multi-tier pricing, free-user costs, platform fees, break-even conversion, and scenarios directly in your browser. Free, local-first, no signup.
                </p>
              </div>
              <div className="home-hero-actions">
                <a href="/guides" onClick={(e) => { e.preventDefault(); navigate('/guides'); }} className="home-hero-link">
                  Read guides
                </a>
                <a href="/unit-economics-calculator" onClick={(e) => { e.preventDefault(); navigate('/unit-economics-calculator'); }} className="home-hero-link">
                  Formulas
                </a>
              </div>
            </div>
          </div>
        )}
        <div className="dashboard-shell">
          <Suspense
            fallback={
              <div className="card" style={{ width: '100%', maxWidth: '1380px', padding: '2rem', textAlign: 'center' }}>
                <p className="field-hint">Loading calculator...</p>
              </div>
            }
          >
            <App />
          </Suspense>
        </div>
        {!isV2Hash && (
          <HomeSeoSection
            onNavigate={navigate}
            onOpenV2={() => navigate('/#v2')}
          />
        )}
      </>
    );
  }

  return (
    <div className="app-shell">
      <SiteHeader currentPath={path} onNavigate={navigate} />
      {content}
      <SiteFooter onNavigate={navigate} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RootRouter />
    <Analytics />
  </React.StrictMode>
);
