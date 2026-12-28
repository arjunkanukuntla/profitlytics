# Profitlytics by Synliv: Product Guide

This document is the source of truth for what Profitlytics is, who it serves, how it must speak, and what claims are allowed. Read this before changing UI copy, recommendations, landing pages, or features.

## Identity

- **Name:** Profitlytics (brand lockup: **Profitlytics by Synliv**)
- **Creator / Studio:** Synliv (`https://synliv.app/`, founded May 2025 by Arjun Kanukuntla in Warangal, Telangana, India)
- **Canonical URL:** `https://profitlytics.synliv.app/`
- **Studio Product Page:** `https://synliv.app/products/profitlytics`
- **Repository:** `https://github.com/arjunkanukuntla/profitlytics`
- **Category:** Free, browser-based SaaS profitability and unit economics calculator

## Target User

**Primary user:** 15 to 19 year old students, solo developers, indie hackers, and first-time non-finance founders launching their first app, website, AI wrapper, or mobile product.

Every screen must let a first-time founder answer in under 10 seconds:
1. Am I making money or losing money each month?
2. What is the biggest cost eating my sales?
3. How many more paying users (or what price/cost change) fix it?

## Two Workspaces

- **V1 Simple Calculator (`/`):** Beginner-first default view.
  - Shows 3 simple sections up front: `1. Basics & Users`, `2. Price & Paying Users`, `3. Monthly Bills & Store Fee`.
  - Tucks power options behind a single `+ More options (trials, tax, ads, what-if)` toggle: `Free Tier & Trial Rules`, `Tax / GST, Flat Fee & Goal`, `Ad & Sponsorship Revenue`, `Churn, CAC & What-If Sliders`.
  - Surfaces any active hidden assumption as a clickable **`Active extras:`** chip above the KPIs (for example `18% GST/tax incl.`, `45% free users active`, `Goal: ₹25,000/mo`) so numbers never look broken.
  - Supports 4 quick example presets (`AI App`, `Micro-SaaS`, `Mobile App`, `Free Tool + Ads`) with a 10-second `Undo` button, shareable `?m=...` links, CSV export, JSON backup/restore, and static conversion across 10 currencies (`INR`, `USD`, `EUR`, `GBP`, `AUD`, `CAD`, `JPY`, `CNY`, `SGD`, `AED`).
- **V2 Studio (`/#v2`):** Lazy-loaded growth workspace for saved multi-scenario matrices, starter templates, 12/24-month projections, Cash Runway, Revenue & Cost Waterfall, What-If Stress Test, Planning Health Scorecard, and SaaS metrics (`MRR`, `ARR`, `LTV / CAC`, `Quick Ratio`, `NRR`, `Break-Even`).

## Plain-English Voice Rules

- Write like a clear, helpful builder explaining numbers to a friend, never like an MBA textbook or corporate bank site.
- Keep standard SaaS names where users expect them (`Gross Revenue`, `Net Revenue`, `Total Burn (OP + FIX)`, `Net Profit`, `Net Margin (%)`, `MRR`, `ARR`, `LTV / CAC`, `NRR`, `Break-Even`), **always paired with a plain-English subtitle**.
- Unified cost-model names across V1 and V2:
  - **`Separate`** (internal key `'independent'`): "Only free users use the free quota. Once someone pays, you only count their paid plan usage."
  - **`Base + Paid`** (internal key `'included'`): "Everyone gets the free quota first (even people who pay later), and paid plans add extra usage on top."
- **Avoid jargon:** Do not use words like `incur`, `unassigned`, `baseline free usage`, `tier-specific units`, `blended fee`, `billing channels`, `reduced service fee tier`, `deterministic`, `archetype`, `localStorage persistence`, or `always-on free quota` in user-facing copy.
- **No em dashes** (`—`) in UI copy, metadata, or guides. Use colons, commas, parentheses, or short sentences instead.
- Check grammar on dynamic unit labels (`unitType === 'user'` must never print `"Free users per user"` or `"1.0 users/mo"`).

## Recommendation & Verdict Rules (`src/utils/recommendations.js`)

Verdict cards, KPI borders, and Recommendations must always agree with each other:

| State | Condition | Tone / Color | Required Behavior |
|---|---|---|---|
| Loss | `profit < 0` | Red (`neg`) | Name biggest cost driver + exact extra paid users to break even + concrete calculated levers (e.g., halving free quota, switching off >5% store fee, +20% price bump). |
| Break-even | `profit === 0` | Amber (`warn`) | Warn "No profit cushion" + show top cost levers. |
| Barely profitable | `0% < margin < 15%` | Amber (`warn`) | **Never label "Healthy".** Show `"Barely Profitable (X% Margin) [Thin margin]"`, how few cancellations wipe out profit, main cost squeeze, and +15% price cushion. |
| Moderate profit | `15% <= margin < 30%` | Amber/Green | Flag hidden drains (free cost >= 40% of spend, fees >= 15% of sales, thin tier < 25%) or suggest aiming for 30%+ cushion. |
| Strong / Healthy | `margin >= 30%` | Green (`pos`) | Confirm healthy profit; still surface sneaky drains (free users >= 40%, fees >= 15%, losing tier). |
| Invalid conversion | `totalConvRateSum > 100%` | Amber (`warn`) | Override positive tone with `"Fix Your Numbers First"`. |
| Pre-revenue | `mode === 'total'` | Amber (`warn`) or Green (`pos`) | Give burn share + quick launch paying-user target (or confirm ads cover costs). Hide empty `₹0` revenue/fee converter rows. |
| Zero sales (paid mode) | `totalInflow === 0` | Red (`neg`) | Show `"No sales"` for Net Margin (never amber `0.00%`) and explain break-even users needed. |

When `churnRate === 0%` in V1, display `Infinite` (never `₹0` or `0.00x`). When `LTV / CAC` is green in V2 while overall `profit < 0`, state explicitly that it measures `"Paid users only; excludes free users & bills"`.

## Honesty, Privacy & Hard Boundaries

- **Architecture:** Intentionally client-side and local-first. No backend, no login, no signup, no database, no external bank connections, no live exchange-rate API, and no AI forecasting API.
- **Static FX rates:** Built-in sample conversion rates relative to 1 USD. Never claim live exchange rates.
- **Fee presets:** Google Play Store (`15%`), Apple App Store (`30%`), Stripe (`2.9%`), Razorpay (`2%`), None (`0%`), and Custom are editable example assumptions, not universal guarantees or tax advice.
- **Analytics disclosure:** `@vercel/analytics` is installed and active for basic anonymous page-view measurement. Never claim "zero tracking" or "zero data collection".
- **No fabricated proof:** Never invent testimonials, ratings, reviews, user counts, revenue results, awards, or Lighthouse/CWV claims.
- **Disclaimer:** All outputs are math estimates from user inputs, not financial, tax, or investment advice.
