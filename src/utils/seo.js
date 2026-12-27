import { SITE_URL, OG_IMAGE_URL } from '../content/siteMeta';

function ensureMeta(attr, key, content) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function ensureCanonical(href) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyPageMeta({ title, description, path, ogTitle, ogDescription, ogImage = OG_IMAGE_URL, type = 'website', jsonLd = null }) {
  const canonical = `${SITE_URL}${path === '/' ? '/' : path}`;
  document.title = title;
  ensureMeta('name', 'description', description);
  ensureMeta('name', 'robots', 'index, follow, max-image-preview:large');
  ensureCanonical(canonical);

  ensureMeta('property', 'og:type', type);
  ensureMeta('property', 'og:site_name', 'Profitlytics by Synliv');
  ensureMeta('property', 'og:url', canonical);
  ensureMeta('property', 'og:title', ogTitle || title);
  ensureMeta('property', 'og:description', ogDescription || description);
  ensureMeta('property', 'og:image', ogImage);

  ensureMeta('name', 'twitter:card', 'summary_large_image');
  ensureMeta('name', 'twitter:title', ogTitle || title);
  ensureMeta('name', 'twitter:description', ogDescription || description);
  ensureMeta('name', 'twitter:image', ogImage);

  if (jsonLd) {
    const existing = document.querySelector('script[data-profitlytics-ld="true"]');
    if (existing) existing.remove();
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-profitlytics-ld', 'true');
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);
  }
}
