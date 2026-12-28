export const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupees', defaultUnitCost: 2.5, defaultFlatFee: 0, defaultCash: 50000 },
  { code: 'USD', symbol: '$', label: 'US Dollars', defaultUnitCost: 0.15, defaultFlatFee: 0.3, defaultCash: 5000 },
  { code: 'EUR', symbol: '€', label: 'Euros', defaultUnitCost: 0.15, defaultFlatFee: 0.25, defaultCash: 5000 },
  { code: 'GBP', symbol: '£', label: 'British Pounds', defaultUnitCost: 0.12, defaultFlatFee: 0.2, defaultCash: 4000 },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollars', defaultUnitCost: 0.2, defaultFlatFee: 0.3, defaultCash: 7500 },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollars', defaultUnitCost: 0.2, defaultFlatFee: 0.3, defaultCash: 6500 },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen', defaultUnitCost: 20, defaultFlatFee: 0, defaultCash: 500000 },
  { code: 'CNY', symbol: '¥', label: 'Chinese Yuan', defaultUnitCost: 1, defaultFlatFee: 0, defaultCash: 30000 },
  { code: 'SGD', symbol: 'S$', label: 'Singapore Dollars', defaultUnitCost: 0.2, defaultFlatFee: 0.5, defaultCash: 6000 },
  { code: 'AED', symbol: 'د.إ', label: 'UAE Dirham', defaultUnitCost: 0.5, defaultFlatFee: 1, defaultCash: 18000 },
];

// Static reference exchange rates relative to 1 USD (not fetched from a live FX API).
export const EXCHANGE_RATES = {
  USD: 1,
  INR: 94.25,
  EUR: 0.95,
  GBP: 0.82,
  AUD: 1.6,
  CAD: 1.45,
  JPY: 160.0,
  CNY: 7.5,
  SGD: 1.4,
  AED: 3.67,
};

export const FEE_PRESETS = [
  { id: 'playstore', label: 'Play Store (15%)', rate: 15, note: 'Example reduced app-store fee preset; eligibility varies.' },
  { id: 'appstore', label: 'App Store (30%)', rate: 30, note: 'Example standard app-store commission preset; Small Business Program may differ.' },
  { id: 'stripe', label: 'Stripe (2.9%)', rate: 2.9, useCurrencyFlatFee: true, note: 'Example card-processing preset; fixed per-transaction fee depends on currency and region.' },
  { id: 'razorpay', label: 'Razorpay (2%)', rate: 2, note: 'Example domestic gateway preset; taxes and payment method vary.' },
  { id: 'none', label: 'None (0%)', rate: 0, note: 'No processing commission.' },
  { id: 'custom', label: 'Custom', rate: null, note: 'Enter your own effective percentage and flat per-transaction fee.' },
];

export const UNIT_EXAMPLES = [
  { id: 'unit', label: 'General unit', singular: 'unit', plural: 'units', hint: 'e.g. API call, image, GB, message, or active user' },
  { id: 'api', label: 'API / AI call', singular: 'AI call', plural: 'AI calls', hint: 'Cost per LLM prompt, query, or API request' },
  { id: 'image', label: 'AI image / gen', singular: 'image', plural: 'images', hint: 'Cost per generated image, audio, or video' },
  { id: 'gb', label: 'Storage (GB)', singular: 'GB', plural: 'GB', hint: 'Monthly hosting, bandwidth, or file storage cost per GB' },
  { id: 'user', label: 'Active user', singular: 'user', plural: 'users', hint: 'Fixed monthly infra cost per active user (set units = 1)' },
];

export const V1_QUICK_PRESETS = [
  {
    id: 'ai_app',
    label: 'AI App',
    desc: 'Token/image costs per free & paid user',
    state: {
      currencyCode: 'USD',
      mode: 'paid',
      totalUsers: 2000,
      unitType: 'api',
      unitCost: 0.04,
      isBaselineCostsForAll: true,
      freeUsage: 15,
      freeCadence: 'monthly',
      freeModel: 'freemium',
      activeFreePct: 40,
      commissionName: 'Stripe',
      commissionRate: 2.9,
      flatFeePerTxn: 0.3,
      isCustomCommission: false,
      taxMode: 'exclusive',
      taxRatePct: 0,
      plans: [
        { id: 1, name: 'Pro', price: 19, conversionRate: 3, usage: 200, paidUsers: 60, annualSharePct: 0, annualDiscountPct: 20 },
      ],
      expenses: { marketing: 200, other: 50 },
      adModel: { enabled: false, adEligiblePct: 100, impressionsPerUser: 20, rpm: 0, fillRatePct: 85, sponsorshipMonthly: 0 },
      targetProfit: 1000,
    },
  },
  {
    id: 'micro_saas',
    label: 'Micro-SaaS',
    desc: 'Low hosting cost, Stripe web billing',
    state: {
      currencyCode: 'USD',
      mode: 'paid',
      totalUsers: 1500,
      unitType: 'user',
      unitCost: 0.25,
      isBaselineCostsForAll: false,
      freeUsage: 1,
      freeCadence: 'monthly',
      freeModel: 'freemium',
      activeFreePct: 50,
      commissionName: 'Stripe',
      commissionRate: 2.9,
      flatFeePerTxn: 0.3,
      isCustomCommission: false,
      taxMode: 'exclusive',
      taxRatePct: 0,
      plans: [
        { id: 1, name: 'Starter', price: 15, conversionRate: 3, usage: 2, paidUsers: 45, annualSharePct: 0, annualDiscountPct: 20 },
        { id: 2, name: 'Team', price: 49, conversionRate: 1, usage: 6, paidUsers: 15, annualSharePct: 0, annualDiscountPct: 20 },
      ],
      expenses: { marketing: 300, other: 120 },
      adModel: { enabled: false, adEligiblePct: 100, impressionsPerUser: 20, rpm: 0, fillRatePct: 85, sponsorshipMonthly: 0 },
      targetProfit: 2000,
    },
  },
  {
    id: 'mobile_app',
    label: 'Mobile App',
    desc: 'Google Play 15% fee, INR pricing',
    state: {
      currencyCode: 'INR',
      mode: 'paid',
      totalUsers: 5000,
      unitType: 'unit',
      unitCost: 0.8,
      isBaselineCostsForAll: true,
      freeUsage: 3,
      freeCadence: 'monthly',
      freeModel: 'freemium',
      activeFreePct: 45,
      commissionName: 'Play Store',
      commissionRate: 15,
      flatFeePerTxn: 0,
      isCustomCommission: false,
      taxMode: 'inclusive',
      taxRatePct: 18,
      plans: [
        { id: 1, name: 'Plus', price: 199, conversionRate: 2, usage: 15, paidUsers: 100, annualSharePct: 0, annualDiscountPct: 20 },
      ],
      expenses: { marketing: 5000, other: 2000 },
      adModel: { enabled: false, adEligiblePct: 100, impressionsPerUser: 20, rpm: 0, fillRatePct: 85, sponsorshipMonthly: 0 },
      targetProfit: 25000,
    },
  },
  {
    id: 'free_ads',
    label: 'Free Tool + Ads',
    desc: 'Ads help pay for free users',
    state: {
      currencyCode: 'USD',
      mode: 'paid',
      totalUsers: 15000,
      unitType: 'user',
      unitCost: 0.04,
      isBaselineCostsForAll: false,
      freeUsage: 1,
      freeCadence: 'monthly',
      freeModel: 'freemium',
      activeFreePct: 60,
      commissionName: 'Stripe',
      commissionRate: 2.9,
      flatFeePerTxn: 0.3,
      isCustomCommission: false,
      taxMode: 'exclusive',
      taxRatePct: 0,
      plans: [
        { id: 1, name: 'Ad-Free Pro', price: 5, conversionRate: 1.5, usage: 1, paidUsers: 225, annualSharePct: 0, annualDiscountPct: 20 },
      ],
      expenses: { marketing: 100, other: 80 },
      adModel: { enabled: true, adEligiblePct: 100, impressionsPerUser: 25, rpm: 3.0, fillRatePct: 80, sponsorshipMonthly: 150 },
      targetProfit: 1000,
    },
  },
];

export const DEFAULT_V1_STATE = {
  currencyCode: 'INR',
  targetCurrencyCode: 'USD',
  mode: 'paid', // 'total' (Cost Only / Pre-Revenue) | 'paid' (Revenue & Tiers)
  totalUsers: 1000,
  unitType: 'unit',
  unitCost: 2.5,
  isBaselineCostsForAll: true, // true = Included, false = Independent
  freeUsage: 1,
  freeCadence: 'monthly', // 'monthly' | 'weekly' | 'daily' | 'one_time'
  freeModel: 'freemium', // 'freemium' | 'trial'
  activeFreePct: 100, // % of free pool active in a month
  newSignupsPct: 20, // % of totalUsers that are new signups this month (used for one_time or trial)
  trialDays: 14,
  commissionName: 'PlayStore',
  commissionRate: 15,
  flatFeePerTxn: 0,
  isCustomCommission: false,
  taxMode: 'exclusive', // 'exclusive' | 'inclusive'
  taxRatePct: 0,
  plans: [
    { id: 1, name: 'Pro Plan', price: 199, conversionRate: 2, usage: 20, paidUsers: 20, annualSharePct: 0, annualDiscountPct: 20 },
  ],
  expenses: {
    marketing: 0,
    other: 0,
  },
  targetProfit: 0,
  adModel: {
    enabled: false,
    adEligiblePct: 100,
    impressionsPerUser: 20,
    rpm: 0,
    fillRatePct: 85,
    sponsorshipMonthly: 0,
  },
  churnRate: 5,
  cac: 100,
};

export function getCurrencyByCode(code) {
  return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
}

export function convertCurrency(amount, fromCode, toCode) {
  const from = EXCHANGE_RATES[fromCode] || 1;
  const to = EXCHANGE_RATES[toCode] || 1;
  return (amount / from) * to;
}

export function formatMoney(val, sym = '₹', maxDecimals = 0) {
  if (val === undefined || val === null || Number.isNaN(val) || !Number.isFinite(val)) {
    return `${sym}0`;
  }
  const isNeg = val < 0;
  const abs = Math.abs(val);
  const formatted =
    maxDecimals > 0
      ? abs.toLocaleString(undefined, {
          minimumFractionDigits: maxDecimals,
          maximumFractionDigits: maxDecimals,
        })
      : Math.round(abs).toLocaleString();
  return isNeg ? `-${sym}${formatted}` : `${sym}${formatted}`;
}

export function formatCompactMoney(val, sym = '$') {
  if (val === undefined || val === null || Number.isNaN(val) || !Number.isFinite(val)) {
    return `${sym}0`;
  }
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  if (abs >= 1_000_000) return `${sign}${sym}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return `${sign}${sym}${(abs / 1_000).toFixed(1)}k`;
  return formatMoney(val, sym, abs < 100 && abs % 1 !== 0 ? 2 : 0);
}
