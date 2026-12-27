# Profitlytics by Synliv

Profitlytics is a free, local-first SaaS profitability and unit economics calculator built by Synliv. Model multi-tier subscription pricing, operating costs, free-user burn, platform fee assumptions, break-even conversion, and pricing scenarios directly in your browser with no signup required.

- Live tool: https://profitlytics.synliv.app/
- Studio product page: https://synliv.app/products/profitlytics
- Creator studio: [Synliv](https://synliv.app/) (Warangal, Telangana, India)

## What Profitlytics Models

### V1 Interactive Calculator (default view at `/`)
- **Audience and Currency Setup:** Total audience pool, Active Free %, and 10 currencies (`INR`, `USD`, `EUR`, `GBP`, `AUD`, `CAD`, `JPY`, `CNY`, `SGD`, `AED`) converted using **static reference rates** (no live foreign-exchange API).
- **Dynamic Subscription Tier Matrix:** Add multiple pricing tiers with price, resource units consumed, conversion percentage, derived user counts, and optional annual billing mix/discount.
- **Free Tier, Trial and Reset Rules:** Switch between **Independent** and **Included** baseline cost models, **Freemium** vs **Free Trial** (day length + monthly new signups %), and **reset cadence** (monthly, weekly, daily, or one-time signup allowance).
- **Expense, Fee and Tax Assumptions:** Monthly marketing and fixed server/tool expenses, tax inclusive/exclusive mode (GST/VAT), plus configurable percentage + flat per-transaction fee presets for Google Play Store (`15%`), Apple App Store (`30%`), Stripe (`2.9%` + currency default flat fee), Razorpay (`2%`), None (`0%`), and Custom. Actual fees depend on provider terms, region, and transaction type.
- **Optional Ad and Sponsorship Revenue:** Model free-user ad eligibility, monthly impressions, user-entered RPM/eCPM, fill rate, and flat sponsorships to see whether non-subscription revenue covers free-tier burn.
- **Break-Even, Target Profit and Scenario Workshop:** Calculates break-even conversion %, custom Target Monthly Profit user count/conversion, margin-adjusted LTV/CAC, and deterministic split-screen scenario comparison.
- **Local Export & Sharing:** Shareable encoded URL links (`?m=...`), CSV summary export, JSON backup/import, and Reset to Defaults.

### V2 Studio (`/#v2`)
- Saved multi-scenario workspace (edits persist locally without overwriting baseline on reload) with 4 industry archetype templates and on-demand V1 sync.
- All 10 currencies, Independent vs Included cost model parity, per-tier paid unit costs, Active Free %, tax mode, flat fees, optional ad revenue, one-time launch costs, and target profit.
- Margin-adjusted LTV (with gross revenue LTV shown alongside), fixed CAC handling at `0%` growth, payback period, Quick Ratio, NRR, Magic Number, cash runway, fragility stress tests (churn, conversion, cost shocks), and **12/24-month compounding projection chart & CSV export**.

## Architecture and Privacy Notes

- Client-side React 18 and Vite 5 application with Chart.js visualizations.
- Core financial modeling runs directly in the browser and persists in `localStorage`.
- No login, account registration, backend database, external financial account connection, or AI API is required for core calculations.
- Web usage analytics is enabled via `@vercel/analytics` for aggregate page measurement.
- Currency conversions use static rates; scenario projections are deterministic math based on user-entered assumptions, not predictive AI forecasts or financial advice.

## SEO Landing Pages and Guides

Build-time prerendering (`scripts/prerender-seo.mjs`) injects route-specific metadata, JSON-LD structured data, and full semantic HTML into each route while keeping the interactive Vite bundle intact:

- `/unit-economics-calculator`
- `/saas-profitability-calculator`
- `/break-even-calculator`
- `/saas-pricing-calculator`
- `/free-user-cost-calculator`
- `/guides` plus 8 formula-backed educational guides
- `/about`

## Local Development

```bash
npm install
npm run dev
```

## Production Build and Prerender

```bash
npm run build
npm run preview
```

`npm run build` runs `npx vite build` followed by `node scripts/prerender-seo.mjs`, generating all 16 prerendered HTML routes and `sitemap.xml` inside `dist/` (and syncing `public/sitemap.xml`).

## Contact

Built and maintained by Synliv. Contact: `grievance@synliv.com`.
