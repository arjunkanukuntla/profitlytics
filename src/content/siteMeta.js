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
  { name: 'Google Play Store', rate: '15%', note: 'Example starting rate; Google charges different percentages depending on your revenue and country.' },
  { name: 'Apple App Store', rate: '30%', note: 'Standard example rate; smaller developers may qualify for 15% under Apple rules.' },
  { name: 'Stripe', rate: '2.9%', note: 'Example card fee (does not include fixed cents per charge or international card extras).' },
  { name: 'Razorpay', rate: '2%', note: 'Example Indian domestic fee; taxes like GST and special plans can change this.' },
  { name: 'None / Custom', rate: '0% or custom', note: 'Type whatever exact percentage you pay, including bank transfers or mixed fees.' },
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
    summary: 'See if your app makes or loses money after fees, free users, and monthly bills.',
  },
  {
    href: '/unit-economics-calculator',
    title: 'Unit Economics Calculator',
    summary: 'Check what each customer brings in vs costs you (LTV, CAC, payback, retention).',
  },
  {
    href: '/break-even-calculator',
    title: 'Break-Even Conversion Calculator',
    summary: 'Find what % of your users need to pay so you stop losing money.',
  },
  {
    href: '/saas-pricing-calculator',
    title: 'SaaS Pricing & Scenario Calculator',
    summary: 'Test higher prices, discounts, growth, and cost changes side by side.',
  },
  {
    href: '/free-user-cost-calculator',
    title: 'Free User Cost Calculator',
    summary: 'See how much free accounts really cost you with Separate vs Base + Paid modes.',
  },
];

export const HOME_FAQS = [
  {
    q: 'What is the difference between Profitlytics V1 and V2 Studio?',
    a: 'V1 is the fast everyday calculator: add your prices, free-user cost, fees, and monthly bills to see profit, break-even %, and quick what-if sliders across 10 currencies. V2 Studio (click V2 Studio at the top) adds saved scenarios, starter templates, 12- and 24-month projections, how long your cash lasts, and worst-case stress tests.',
  },
  {
    q: 'How do Separate (Independent) and Base + Paid (Included) work?',
    a: 'In Separate mode, only free users use the free quota; once someone pays, you only count their paid plan usage. In Base + Paid mode, everyone uses the free quota first (even people who upgrade later), and paid plans add extra usage on top. Pick Base + Paid if every new signup costs you money right away.',
  },
  {
    q: 'Are currency conversions live or fetched from an API?',
    a: 'No. The quick converter supports 10 currencies (INR, USD, EUR, GBP, AUD, CAD, JPY, CNY, SGD, and AED) using built-in sample rates. It does not pull live exchange rates, so double-check exact numbers before billing anyone.',
  },
  {
    q: 'Are the Stripe, Razorpay, Google Play, and App Store fee rates exact?',
    a: 'No. The built-in presets (15%, 30%, 2.9%, 2%, and 0%) are rough example rates so you can test ideas quickly. Actual fees depend on your country, taxes, and payment plan. Use Custom to enter your exact fee.',
  },
  {
    q: 'Do I need an account to use Profitlytics?',
    a: 'No. Everything calculates right in your browser and saves on your device. There is no login, no bank connection, and no database. We only collect basic anonymous page-view stats via Vercel Analytics.',
  },
  {
    q: 'Does Profitlytics use AI to predict my revenue?',
    a: 'No. Every chart and what-if slider uses straightforward math on the numbers you enter. Nothing is guessed by AI, and results are planning estimates, not guaranteed outcomes or financial advice.',
  },
];
