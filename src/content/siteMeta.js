export const SITE_URL = 'https://profitlytics.synliv.app';
export const SYNLIV_URL = 'https://synliv.app';
export const SYNLIV_PRODUCT_URL = 'https://synliv.app/products/profitlytics';
export const GITHUB_URL = 'https://github.com/arjunkanukuntla/profitlytics';
export const OG_IMAGE_URL = `${SITE_URL}/og-profitlytics.png`;
export const APP_PREVIEW_URL = `${SITE_URL}/profitlytics-app-preview.webp`;
export const LAST_UPDATED = '2026-12-28';

export const PRODUCT_NAME = 'Profitlytics';
export const BRAND_LOCKUP = 'Profitlytics by Synliv';

export const OFFICIAL_DESCRIPTION =
  'Profitlytics is a free, local-first SaaS profitability and unit economics calculator built by Synliv. Model multi-tier subscription pricing, operating costs, free-user burn, platform fee assumptions, break-even conversion, and pricing scenarios directly in your browser with no signup required.';

export const HOME_META = {
  path: '/',
  title: 'Profitlytics: Free SaaS Profitability & Unit Economics Calculator',
  description:
    'Model SaaS revenue, multi-tier pricing, free-user operating costs, platform fee assumptions, break-even conversion, and pricing scenarios in your browser. Free, local-first, no signup required.',
  ogTitle: 'Profitlytics by Synliv: Free SaaS Profitability & Unit Economics Calculator',
  ogDescription: OFFICIAL_DESCRIPTION,
};

export const SUPPORTED_CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupees' },
  { code: 'USD', symbol: '$', label: 'US Dollars' },
  { code: 'EUR', symbol: '€', label: 'Euros' },
  { code: 'GBP', symbol: '£', label: 'British Pounds' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollars' },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollars' },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen' },
  { code: 'CNY', symbol: '¥', label: 'Chinese Yuan' },
  { code: 'SGD', symbol: 'S$', label: 'Singapore Dollars' },
  { code: 'AED', symbol: 'د.إ', label: 'UAE Dirham' },
];

export const FEE_PRESET_EXAMPLES = [
  { name: 'Google Play Store', rate: '15%', note: 'Example preset for reduced service fee tier; actual fees depend on program eligibility, region, and revenue thresholds.' },
  { name: 'Apple App Store', rate: '30%', note: 'Example standard commission preset; Small Business Program or region-specific terms may differ.' },
  { name: 'Stripe', rate: '2.9%', note: 'Example card-processing percentage preset (excludes fixed per-transaction cents and international/FX surcharges).' },
  { name: 'Razorpay', rate: '2%', note: 'Example standard domestic fee preset; payment method, taxes (such as GST), and enterprise plans vary.' },
  { name: 'None / Custom', rate: '0% or custom', note: 'Enter any percentage assumption to model invoices, direct transfers, or blended fee rates.' },
];

export const NAV_ITEMS = [
  { label: 'Calculator', href: '/' },
  { label: 'Unit Economics', href: '/unit-economics-calculator' },
  { label: 'Break-Even', href: '/break-even-calculator' },
  { label: 'Free User Costs', href: '/free-user-cost-calculator' },
  { label: 'Guides', href: '/guides' },
  { label: 'About', href: '/about' },
];

export const CALCULATOR_LINKS = [
  {
    href: '/saas-profitability-calculator',
    title: 'SaaS Profitability Calculator',
    summary: 'Model multi-tier subscription revenue, platform fees, operational burn, and net margin.',
  },
  {
    href: '/unit-economics-calculator',
    title: 'Unit Economics Calculator',
    summary: 'Calculate ARPU, contribution margin, gross margin, LTV, CAC, payback, Quick Ratio, and NRR.',
  },
  {
    href: '/break-even-calculator',
    title: 'Break-Even Conversion Calculator',
    summary: 'Find the audience conversion percentage required to cover fixed and variable costs.',
  },
  {
    href: '/saas-pricing-calculator',
    title: 'SaaS Pricing & Scenario Calculator',
    summary: 'Compare baseline pricing against hypothetical shifts in price, conversion, scale, and unit costs.',
  },
  {
    href: '/free-user-cost-calculator',
    title: 'Free User Cost Calculator',
    summary: 'Compare Independent vs Included cost models to see how free-tier usage affects profit.',
  },
];

export const HOME_FAQS = [
  {
    q: 'What is the difference between Profitlytics V1 and V2 Studio?',
    a: 'Profitlytics V1 started as a single-tier revenue-versus-cost calculator and now handles multi-tier subscription plans, 10 currencies with static conversion rates, Independent vs Included free-user cost models, break-even conversion %, and split-screen scenario comparison. V2 Studio (opened via the V2 Studio button or #v2) adds saved scenarios, industry presets, MRR/ARR waterfalls, LTV/CAC, Quick Ratio, NRR, cash runway estimation, and fragility stress tests.',
  },
  {
    q: 'How do the Independent and Included user cost models differ?',
    a: 'In the Independent model, paid users leave the free pool, so baseline free usage is charged only to unassigned free users while paid users incur their tier usage. In the Included model, every person in the total audience incurs baseline free usage first, and paid tiers add their tier-specific usage on top. That distinction matters when free trials, onboarding, or baseline infrastructure apply to everyone.',
  },
  {
    q: 'Are currency conversions live or fetched from an API?',
    a: 'No. The V1 quick currency converter supports 10 currencies (INR, USD, EUR, GBP, AUD, CAD, JPY, CNY, SGD, and AED) using static reference rates built into the client bundle. It does not call a live foreign-exchange API, so verify exact conversion figures separately for accounting or billing.',
  },
  {
    q: 'Are the Stripe, Razorpay, Google Play, and App Store fee rates guarantees?',
    a: 'No. The built-in presets (15%, 30%, 2.9%, 2%, and 0%) are configurable example assumptions so you can model deductions quickly. Actual fees depend on geography, taxes, payment method, program eligibility, and provider agreements. Use the Custom option to enter your exact effective rate.',
  },
  {
    q: 'Do I need an account or backend to use Profitlytics?',
    a: 'No. Core calculations run directly in your browser without registration, login, external financial account connections, or a backend database. Your calculator inputs persist locally in browser storage (localStorage) on your device. Basic anonymous page usage measurement is enabled via Vercel Analytics.',
  },
  {
    q: 'Does the Scenario Workshop use AI forecasting?',
    a: 'No. Scenario Workshop and V2 Fragility Stress Tests apply deterministic math to the slider values you choose, such as price shifts, conversion changes, audience growth, unit cost reductions, and infrastructure scaling penalties. They are planning projections based on your assumptions, not guaranteed forecasts or financial advice.',
  },
];
