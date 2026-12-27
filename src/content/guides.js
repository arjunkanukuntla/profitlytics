export const GUIDES = [
  {
    slug: 'how-to-calculate-saas-profitability',
    path: '/guides/how-to-calculate-saas-profitability',
    category: 'Profitability',
    published: '2026-12-28',
    modified: '2026-12-28',
    readTime: '6 min read',
    title: 'How to Calculate SaaS Profitability: A Practical Guide',
    seoTitle: 'How to Calculate SaaS Profitability: Formulas & Worked Example | Profitlytics',
    description:
      'Step-by-step formulas and a worked example for calculating SaaS gross revenue, payment fees, variable usage costs, fixed burn, net profit, and net margin.',
    excerpt:
      'Walk from gross subscription revenue down to net profit and margin without missing fee deductions, free-user usage, or fixed overhead.',
    ctaHref: '/saas-profitability-calculator',
    ctaLabel: 'Run these formulas in Profitlytics',
    relatedSlugs: ['saas-unit-economics-explained', 'payment-platform-fees-saas-profitability', 'cost-to-serve-free-saas-users'],
    sections: [
      {
        heading: 'Why gross revenue misleads early SaaS founders',
        paragraphs: [
          'A payment dashboard showing $10,300 in monthly subscription charges can hide $6,378 in monthly fees, free-user infrastructure, marketing, and tools. Profit only exists after every variable and fixed cost is subtracted from cash actually collected.',
          'Calculating profitability in order prevents double-counting or dropping invisible expenses such as app-store commissions and non-paying accounts.',
        ],
      },
      {
        heading: 'The five-step SaaS profitability formula',
        paragraphs: [
          'Use the same sequence Profitlytics applies inside its core calculator engine so each layer stays transparent.',
        ],
        formulas: [
          '1. Gross Revenue = SUM(Tier Users x Tier Monthly Price)',
          '2. Net Revenue = Gross Revenue - (Gross Revenue x Platform Fee % / 100)',
          '3. Variable Usage Cost = Paid Usage Cost + Free Usage Cost',
          '4. Total Burn = Platform Fees + Variable Usage Cost + Fixed Monthly Expenses',
          '5. Net Profit = Gross Revenue - Total Burn;  Net Margin = Net Profit / Gross Revenue x 100',
        ],
        paragraphsAfter: [
          'Note that Platform Fees appear once inside Total Burn when starting from Gross Revenue. Do not subtract fees from Gross Revenue to get Net Revenue and then subtract them a second time inside Total Burn.',
        ],
      },
      {
        heading: 'Worked hypothetical example (10,000-user SaaS)',
        paragraphs: [
          'Assume an illustrative 3-tier product in USD with a 10,000-user pool, $0.15 cost per resource unit, 2 baseline free units per user (Included model), $1,200 marketing spend, $800 fixed servers and tools, and an example 2.9% payment fee preset.',
        ],
        table: {
          headers: ['Step', 'Formula inputs', 'Amount'],
          rows: [
            ['Gross Revenue', '(200 x $19) + (80 x $49) + (20 x $129)', '$10,300.00'],
            ['Platform Fees (example 2.9%)', '$10,300 x 0.029', '-$298.70'],
            ['Net Revenue', '$10,300.00 - $298.70', '$10,001.30'],
            ['Paid Usage Cost', '(200x10 + 80x35 + 20x120) x $0.15', '-$1,080.00'],
            ['Free Baseline Usage (Included)', '10,000 x 2 x $0.15', '-$3,000.00'],
            ['Fixed Monthly Expenses', '$1,200 marketing + $800 servers/tools', '-$2,000.00'],
            ['Net Profit', '$10,001.30 - $6,080.00', '$3,921.30'],
            ['Net Margin', '$3,921.30 / $10,300.00', '38.07%'],
          ],
        },
        paragraphsAfter: [
          'Notice how free-user usage ($3,000) is the single largest expense in this hypothetical product, bigger than marketing, servers, and paid usage combined. That only shows up when you include the full audience pool.',
        ],
      },
      {
        heading: 'Gross margin vs net profit margin',
        paragraphs: [
          'Gross margin measures what stays after direct delivery expenses (payment fees, user compute/API usage, and direct hosting). Net profit margin goes further by subtracting customer acquisition (marketing), fixed software overhead, support, and R&D.',
          'A software business can report a 70% gross margin and still lose money every month if marketing spend or fixed overhead exceeds gross profit dollars.',
        ],
      },
      {
        heading: 'Assumptions and limitations',
        paragraphs: [
          'This guide models steady-state monthly cash flows before income tax, refunds, chargebacks, or founder compensation unless you add them as fixed expenses. Treat example fee rates and hypothetical user distributions strictly as planning assumptions, not financial advice or audited forecasts.',
        ],
      },
    ],
  },
  {
    slug: 'saas-unit-economics-explained',
    path: '/guides/saas-unit-economics-explained',
    category: 'Unit Economics',
    published: '2026-12-28',
    modified: '2026-12-28',
    readTime: '7 min read',
    title: 'What Are SaaS Unit Economics? Core Metrics Explained',
    seoTitle: 'SaaS Unit Economics Explained: ARPU, LTV, CAC, Payback, NRR & Quick Ratio',
    description:
      'Learn the formulas and trade-offs behind ARPU, contribution margin, LTV, CAC, payback period, gross margin, Net Revenue Retention (NRR), and SaaS Quick Ratio.',
    excerpt:
      'A plain-English reference to the eight unit economics numbers that tell you whether acquiring another customer creates or destroys cash.',
    ctaHref: '/unit-economics-calculator',
    ctaLabel: 'Explore unit economics in V2 Studio',
    relatedSlugs: ['how-to-calculate-saas-profitability', 'break-even-conversion-rate', 'why-user-growth-does-not-mean-profit'],
    sections: [
      {
        heading: 'What unit economics answers',
        paragraphs: [
          'Company-wide profit mixes old customers, new acquisition spend, and fixed overhead into one number. Unit economics isolates a single customer (or unit of revenue) to test whether your business model works before you spend more on growth.',
        ],
      },
      {
        heading: 'The core SaaS unit economics formulas',
        paragraphs: [
          'Profitlytics V2 calculates these eight metrics dynamically from your audience, tier pricing, churn, expansion, and cost inputs.',
        ],
        table: {
          headers: ['Metric', 'Formula', 'What it measures'],
          rows: [
            ['ARPU', 'MRR / Paid Users', 'Average monthly revenue per paying account'],
            ['Gross Margin', '(Net Revenue - Direct Costs) / Gross Revenue', 'Share of revenue left after fees, user usage, and infra'],
            ['LTV (revenue basis)', 'ARPU / Monthly Churn Rate', 'Expected cumulative revenue over average subscription life'],
            ['CAC', 'Marketing Spend / New Paid Users', 'Direct marketing spend required to add one paying user'],
            ['LTV / CAC', 'LTV / CAC', 'Return multiple on acquisition spend'],
            ['Payback Period', 'CAC / ARPU', 'Months of revenue required to recover CAC'],
            ['NRR', '(MRR + Expansion - Churn) / MRR', 'Whether existing revenue grows (>100%) or shrinks (<100%)'],
            ['Quick Ratio', '(New MRR + Expansion MRR) / Churned MRR', 'How fast new and expanded revenue replaces churned revenue'],
          ],
        },
        paragraphsAfter: [
          'Note on margin-adjusted vs revenue-based LTV: Profitlytics V1 calculates LTV using unit contribution margin divided by churn, which produces a stricter figure than ARPU / churn. For low-margin AI or compute products, always inspect margin-adjusted LTV alongside revenue-based LTV.',
        ],
      },
      {
        heading: 'How to read contradictions between metrics',
        paragraphs: [
          'High LTV/CAC does not guarantee immediate survival. In our hypothetical $49/mo example (4,000 users, 120 paid, 4% churn, $1,800 marketing for 12 new paid users), LTV is $1,225 and CAC is $150 (an 8.17x ratio), with a 3.06-month payback. Yet NRR is 98% because 4% monthly churn ($235.20) exceeds 2% expansion ($117.60), and monthly net profit is only $327.48 after fixed costs.',
          'Reading LTV/CAC alone can create false confidence while monthly cash burn or churn quietly erodes growth.',
        ],
      },
      {
        heading: 'Assumptions and limitations',
        paragraphs: [
          'Simple steady-state formulas assume churn and expansion percentages remain constant each month. Early startups with very small cohorts experience lumpy churn, so treat ratios derived from fewer than a few dozen customers as directional planning checks rather than statistical trends.',
        ],
      },
    ],
  },
  {
    slug: 'cost-to-serve-free-saas-users',
    path: '/guides/cost-to-serve-free-saas-users',
    category: 'Free Tier',
    published: '2026-12-28',
    modified: '2026-12-28',
    readTime: '6 min read',
    title: 'How Much Does It Cost to Serve a Free SaaS User?',
    seoTitle: 'Cost to Serve a Free SaaS User: Independent vs Included Models | Profitlytics',
    description:
      'Calculate free-tier hosting, API, and compute costs with a real worked example (1,000 users, ₹199 plan, 0.6% conversion) comparing Independent vs Included cost models.',
    excerpt:
      'Free users consume real infrastructure, API tokens, and storage before upgrading. See how to model both Independent and Included baseline costs accurately.',
    ctaHref: '/free-user-cost-calculator',
    ctaLabel: 'Compare Independent vs Included in Profitlytics',
    relatedSlugs: ['why-user-growth-does-not-mean-profit', 'break-even-conversion-rate', 'how-to-calculate-saas-profitability'],
    sections: [
      {
        heading: 'Why free users belong inside your unit cost model',
        paragraphs: [
          'Every free account carries variable costs that scale with audience size: database storage, authentication checks, outbound email, bandwidth, or metered API credits. Even if one free user costs a fraction of a rupee or dollar per month, 994 non-paying users out of 1,000 quickly outweigh the revenue from 6 paying customers.',
        ],
      },
      {
        heading: 'Worked illustrative example: 1,000 users, ₹199 plan, 0.6% conversion',
        paragraphs: [
          'Consider a hypothetical indie app modeled in INR: 1,000 total users, a ₹199 monthly plan consuming 10 resource units, 0.6% conversion (6 paying users), ₹2.50 cost per unit, 1 free baseline unit per user, ₹1,000 fixed monthly expenses, and an example 15% app-store fee preset.',
        ],
        table: {
          headers: ['Line item', 'Included model', 'Independent model'],
          rows: [
            ['Paying users (0.6%)', '6 users', '6 users'],
            ['Gross revenue (6 x ₹199)', '₹1,194.00', '₹1,194.00'],
            ['Fee assumption (15%)', '-₹179.10', '-₹179.10'],
            ['Paid-tier usage (6 x 10 x ₹2.50)', '-₹150.00', '-₹150.00'],
            ['Users charged free baseline', '1,000 users', '994 users'],
            ['Free baseline cost (1 unit x ₹2.50)', '-₹2,500.00', '-₹2,485.00'],
            ['Fixed expenses', '-₹1,000.00', '-₹1,000.00'],
            ['Net profit', '-₹2,635.10', '-₹2,620.10'],
            ['Break-even users / conversion', '25 users (2.43%)', '24 users (2.39%)'],
          ],
        },
        paragraphsAfter: [
          'In this illustrative scenario, free baseline usage (₹2,500) accounts for roughly 65% of total burn (₹3,829.10 under Included). Revenue from 6 subscribers does not cover even half of the free-tier resource cost.',
        ],
      },
      {
        heading: 'Free users vs paid users: choosing the right cost model',
        paragraphs: [
          'Profitlytics distinguishes two scenarios explicitly. Under the Independent model, upgrading a user removes them from the free pool, so only unassigned users incur free usage costs. Under the Included model, every person in the audience triggers baseline free usage first, and paid plans add tier-specific usage on top.',
          'When conversion is low (0.6%), the two models differ by only ₹15 in the example above. When conversion rises to 10% or 20% with generous free allowances, the gap becomes substantial: on 1,000 users with 100 paid users, 4 free units, and $0.50 per unit, Included adds $200/mo in baseline cost that Independent hides.',
        ],
      },
      {
        heading: 'Assumptions and limitations',
        paragraphs: [
          'Average per-user usage hides power users. If 5% of free accounts trigger 80% of compute or API costs, plug a conservative average into Free Usage or stress-test higher unit costs in V2 Fragility Simulator. All numbers above are illustrative hypotheticals, not industry benchmarks.',
        ],
      },
    ],
  },
  {
    slug: 'break-even-conversion-rate',
    path: '/guides/break-even-conversion-rate',
    category: 'Break-Even',
    published: '2026-12-28',
    modified: '2026-12-28',
    readTime: '5 min read',
    title: 'How to Calculate Break-Even Conversion Rate for a Freemium SaaS',
    seoTitle: 'Break-Even Conversion Rate Formula & Examples | Profitlytics',
    description:
      'Learn how to calculate break-even conversion percentage instead of just break-even user count, with formulas and examples across 1,000, 10,000, and 50,000 users.',
    excerpt:
      'A break-even user count ignores the size and cost of the free audience behind it. Compute the conversion rate required to sustain your product.',
    ctaHref: '/break-even-calculator',
    ctaLabel: 'Check your break-even conversion %',
    relatedSlugs: ['cost-to-serve-free-saas-users', 'why-user-growth-does-not-mean-profit', 'model-multiple-saas-pricing-tiers'],
    sections: [
      {
        heading: 'The limit of simple break-even user count',
        paragraphs: [
          'Traditional break-even math divides fixed costs by contribution margin per unit sold. That works for a factory where non-buyers do not consume raw materials. In freemium software, non-buyers consume servers, databases, and API calls every month.',
          'Break-even conversion percentage translates that moving target into a single rate: what share of your total audience must pay for the product to reach zero net profit?',
        ],
      },
      {
        heading: 'The break-even conversion formula',
        paragraphs: [
          'Write down per-user contribution margin first, matching whether free baseline costs stay on converted users (Included) or drop off (Independent).',
        ],
        formulas: [
          'Included Contribution = Price x (1 - Fee %) - (Paid Units x Unit Cost)',
          'Independent Contribution = Price x (1 - Fee %) - (Paid Units x Unit Cost) + (Free Units x Unit Cost)',
          'Total Burn to Cover = Fixed Expenses + (Total Users x Free Units x Unit Cost)',
          'Break-Even Conversion % = (Total Burn to Cover / (Total Users x Weighted Contribution)) x 100',
        ],
      },
      {
        heading: 'How the required rate shifts from 1,000 to 50,000 users',
        paragraphs: [
          'Take a hypothetical USD SaaS charging $29/mo (10 units per paid user, 1 free unit per user, $0.20 unit cost, 2.9% fee preset, $1,000 fixed expenses, Included model). Each paid user contributes $26.159 after fee and usage cost.',
        ],
        table: {
          headers: ['Total audience', 'Fixed + free burn', 'Paid users needed', 'Break-even conversion %'],
          rows: [
            ['1,000 users', '$1,200.00', '46 users', '4.59%'],
            ['10,000 users', '$3,000.00', '115 users', '1.15%'],
            ['50,000 users', '$11,000.00', '421 users', '0.84%'],
          ],
        },
        paragraphsAfter: [
          'Fixed overhead ($1,000) stops dominating past 10,000 users, leaving free-user cost per head ($0.20) as the floor. Dividing $0.20 by $26.159 gives 0.76%, meaning this product can never break even below 0.76% conversion even with millions of users.',
        ],
      },
      {
        heading: 'Assumptions and limitations',
        paragraphs: [
          'If your weighted contribution per converted user is zero or negative, break-even conversion is unreachable at any audience size. You must either raise pricing, lower fees, or cut resource consumption per paid user before chasing growth.',
        ],
      },
    ],
  },
  {
    slug: 'payment-platform-fees-saas-profitability',
    path: '/guides/payment-platform-fees-saas-profitability',
    category: 'Fees & Margins',
    published: '2026-12-28',
    modified: '2026-12-28',
    readTime: '5 min read',
    title: 'How Payment Platform Fees Affect SaaS Profitability',
    seoTitle: 'Payment & App Store Fees Impact on SaaS Profit Margin | Profitlytics',
    description:
      'Compare how 0%, 2%, 2.9%, 15%, and 30% commission assumptions change net revenue, profit margin, and break-even conversion on a hypothetical $10,000 MRR product.',
    excerpt:
      'Platform commissions come off gross revenue, not profit. See how a jump from 2.9% to 30% can cut net profit in half.',
    ctaHref: '/saas-profitability-calculator',
    ctaLabel: 'Compare fee presets in Profitlytics',
    relatedSlugs: ['how-to-calculate-saas-profitability', 'model-multiple-saas-pricing-tiers', 'break-even-conversion-rate'],
    sections: [
      {
        heading: 'Why percentage fees hit profit harder than revenue',
        paragraphs: [
          'A 15% or 30% commission is calculated on gross revenue, before you pay for servers, marketing, or APIs. Because your underlying costs stay fixed while net revenue drops, a higher commission rate compresses net profit by a much larger percentage than its headline rate.',
        ],
      },
      {
        heading: 'Configurable fee presets: example assumptions only',
        paragraphs: [
          'Profitlytics includes four named presets alongside None (0%) and Custom: Google Play Store (15%), Apple App Store (30%), Stripe (2.9%), and Razorpay (2%). These are illustrative presets for quick modeling, not universal guarantees. Actual charges depend on country, payment method, tax rules (such as GST or VAT), small-business program eligibility, fixed per-transaction cents, currency conversion markups, and negotiated contracts.',
        ],
      },
      {
        heading: 'Same $10,000 MRR product under five fee assumptions',
        paragraphs: [
          'The hypothetical table below holds everything constant except the percentage commission: 10,000 total users, 500 paid users (5.0% conversion) paying $20/mo ($10,000 gross), 15 units per paid user, 1 free unit per user, $0.20 unit cost ($1,500 paid + $2,000 free usage), and $1,000 fixed burn ($500 marketing + $500 servers/tools), Included model.',
        ],
        table: {
          headers: ['Example fee assumption', 'Fee deducted', 'Net revenue', 'Net profit', 'Net margin', 'Break-even conv %'],
          rows: [
            ['0% (Direct / None)', '$0.00', '$10,000.00', '$5,500.00', '55.0%', '1.76%'],
            ['2% (Razorpay preset)', '$200.00', '$9,800.00', '$5,300.00', '53.0%', '1.81%'],
            ['2.9% (Stripe preset)', '$290.00', '$9,710.00', '$5,210.00', '52.1%', '1.83%'],
            ['15% (Play Store preset)', '$1,500.00', '$8,500.00', '$4,000.00', '40.0%', '2.14%'],
            ['30% (App Store preset)', '$3,000.00', '$7,000.00', '$2,500.00', '25.0%', '2.73%'],
          ],
        },
        paragraphsAfter: [
          'Moving from the 2.9% preset to the 30% preset lowers gross proceeds by 27.1 percentage points, yet cuts monthly net profit from $5,210 to $2,500 (a 52% drop in profit) and raises break-even conversion from 1.83% to 2.73%.',
        ],
      },
      {
        heading: 'Using Custom fee rates for realistic modeling',
        paragraphs: [
          'Payment gateways often add fixed per-charge fees (for example, on low-ticket plans under $10, a flat fee represents a noticeable extra percentage). Compute your effective blended fee across refunds, international cards, and taxes, then enter it under the Custom option in Profitlytics.',
        ],
      },
    ],
  },
  {
    slug: 'model-multiple-saas-pricing-tiers',
    path: '/guides/model-multiple-saas-pricing-tiers',
    category: 'Pricing',
    published: '2026-12-28',
    modified: '2026-12-28',
    readTime: '6 min read',
    title: 'How to Model Multiple SaaS Pricing Tiers Without Guessing',
    seoTitle: 'How to Model Multiple SaaS Pricing Tiers & Unit Margins | Profitlytics',
    description:
      'Model Starter, Pro, and Team tiers with different conversion rates and resource consumption to find weighted profit margin and catch underpriced power-user plans.',
    excerpt:
      'A single blended ARPU hides whether your top tier carries healthy margins or quietly burns compute on heavy users.',
    ctaHref: '/saas-pricing-calculator',
    ctaLabel: 'Build your tier matrix in Profitlytics',
    relatedSlugs: ['pricing-and-cost-scenarios-before-launching', 'payment-platform-fees-saas-profitability', 'how-to-calculate-saas-profitability'],
    sections: [
      {
        heading: 'Why a blended average hides unprofitable tiers',
        paragraphs: [
          'Different subscription tiers rarely consume the same infrastructure. A Starter account might run 10 requests or jobs per month, while a Team tier runs 120. If you only model an average price and average usage, you miss the case where a heavy tier loses money every time someone upgrades into it.',
        ],
      },
      {
        heading: 'Per-tier margin check (hypothetical 3-tier product)',
        paragraphs: [
          'Below is the tier breakdown from our illustrative 10,000-user model ($0.15 unit cost, 2.9% fee preset). Profitlytics V1 lets you expand Revenue & Cost Separately to inspect each plan row before adding fixed expenses and free baseline costs.',
        ],
        table: {
          headers: ['Tier', 'Users (conv %)', 'Price', 'Usage cost / user', 'Unit margin after 2.9% fee', 'Tier contribution'],
          rows: [
            ['Starter', '200 (2.0%)', '$19.00', '$1.50 (10 units)', '$16.95 (89.2%)', '$3,389.80'],
            ['Pro', '80 (0.8%)', '$49.00', '$5.25 (35 units)', '$42.33 (86.4%)', '$3,386.32'],
            ['Team', '20 (0.2%)', '$129.00', '$18.00 (120 units)', '$107.26 (83.1%)', '$2,145.18'],
          ],
        },
        paragraphsAfter: [
          'Even though Starter has 10 times as many users as Team (200 vs 20), Team still supplies nearly one-quarter of total tier contribution ($2,145.18 of $8,921.30). Pro and Starter contribute almost identically despite Pro having less than half the customers.',
        ],
      },
      {
        heading: 'Catching thin-margin plans before launch',
        paragraphs: [
          'Profitlytics V1 automatically checks each tier after deducting commission and usage cost. When any tier falls below a 25% unit margin, Profitlytics flags that specific plan so you can raise its price, cap its monthly unit allowance, or reduce unit compute cost instead of changing prices across the entire product blindly.',
        ],
      },
      {
        heading: 'Assumptions and limitations',
        paragraphs: [
          'In Profitlytics V1, each tier derives its user count directly from Total Users multiplied by that tier conversion percentage. Ensure the sum of tier conversion rates stays realistic for your audience pool and does not accidentally exceed 100%.',
        ],
      },
    ],
  },
  {
    slug: 'why-user-growth-does-not-mean-profit',
    path: '/guides/why-user-growth-does-not-mean-profit',
    category: 'Growth Economics',
    published: '2026-12-28',
    modified: '2026-12-28',
    readTime: '5 min read',
    title: 'Why Growing Users Does Not Always Mean Growing Profit',
    seoTitle: 'Why User Growth Can Increase SaaS Losses (Unit Economics Example)',
    description:
      'See mathematically how scaling a freemium SaaS from 1,000 to 50,000 users can widen monthly losses when free-tier usage and commissions outpace contribution margin.',
    excerpt:
      'When unit economics are upside down, growth multiplies your losses. Compare a fragile model against a sustainable model from 1,000 to 50,000 users.',
    ctaHref: '/free-user-cost-calculator',
    ctaLabel: 'Stress-test scaling in Profitlytics',
    relatedSlugs: ['cost-to-serve-free-saas-users', 'break-even-conversion-rate', 'saas-unit-economics-explained'],
    sections: [
      {
        heading: 'When audience growth accelerates monthly burn',
        paragraphs: [
          'Founders often assume early losses exist only because fixed expenses are not yet spread across enough customers. That is true only when every incremental cohort of users generates positive contribution margin after free-tier costs, paid-tier usage, and commissions.',
          'When free usage cost exceeds what the converting slice of users pays back, every marketing campaign makes the monthly deficit larger.',
        ],
      },
      {
        heading: 'Hypothetical scaling trap: 1,000 to 50,000 users',
        paragraphs: [
          'Model an illustrative freemium app charging $15/mo at 1.5% conversion, 12 units per paid user, 2 free units per user, $0.50 cost per unit, 15% app-store fee preset, and $1,000 fixed monthly expenses (Included model).',
        ],
        table: {
          headers: ['Audience pool', 'Paid users', 'Gross revenue', 'Free usage cost', 'Total cost', 'Net profit'],
          rows: [
            ['1,000 users', '15', '$225.00', '$1,000.00', '$2,123.75', '-$1,898.75'],
            ['10,000 users', '150', '$2,250.00', '$10,000.00', '$12,237.50', '-$9,987.50'],
            ['50,000 users', '750', '$11,250.00', '$50,000.00', '$57,187.50', '-$45,937.50'],
          ],
        },
        paragraphsAfter: [
          'Revenue grows 50x from $225 to $11,250, yet monthly losses expand more than 24x from -$1,898.75 to -$45,937.50. Break-even conversion sits at 15.11% even at 50,000 users, far above the modeled 1.5%.',
        ],
      },
      {
        heading: 'What flipping unit economics looks like on the same scale',
        paragraphs: [
          'Change four assumptions in the hypothetical model: raise price to $29/mo, raise conversion to 2.5%, cut unit cost to $0.20 with 1 free unit and 10 paid units, and bill through a 2.9% web payment preset (fixed expenses unchanged at $1,000).',
        ],
        table: {
          headers: ['Audience pool', 'Paid users', 'Gross revenue', 'Total cost', 'Net profit (margin)'],
          rows: [
            ['1,000 users', '25', '$725.00', '$1,271.03', '-$546.03 (-75.31%)'],
            ['10,000 users', '250', '$7,250.00', '$3,710.25', '$3,539.75 (48.82%)'],
            ['50,000 users', '1,250', '$36,250.00', '$14,551.25', '$21,698.75 (59.86%)'],
          ],
        },
        paragraphsAfter: [
          'Both products lose money at 1,000 users, so early profit alone cannot tell them apart. Modeling the cohort math at 10,000 and 50,000 users exposes which one scales cleanly and which one needs pricing or cost fixes first.',
        ],
      },
      {
        heading: 'Assumptions and limitations',
        paragraphs: [
          'Both tables hold fixed expenses constant at $1,000 purely to isolate variable unit economics. In real operations, marketing, support, and infrastructure step up as audience grows. Test those step-ups using the Infra Scaling Penalty slider in Scenario Workshop or the dedicated budget fields in V2 Studio.',
        ],
      },
    ],
  },
  {
    slug: 'pricing-and-cost-scenarios-before-launching',
    path: '/guides/pricing-and-cost-scenarios-before-launching',
    category: 'Scenario Planning',
    published: '2026-12-28',
    modified: '2026-12-28',
    readTime: '5 min read',
    title: 'How to Run Pricing and Cost Scenarios Before Launching',
    seoTitle: 'Pre-Launch SaaS Pricing & Cost Scenario Testing Guide | Profitlytics',
    description:
      'Use deterministic sensitivity sliders and stress tests before launch to check price increases, conversion drops, cost inflation, churn spikes, and cash runway.',
    excerpt:
      'Single-point spreadsheets break on day one. Test downside and upside assumptions side by side using deterministic scenario modeling.',
    ctaHref: '/saas-pricing-calculator',
    ctaLabel: 'Open Scenario Workshop',
    relatedSlugs: ['model-multiple-saas-pricing-tiers', 'why-user-growth-does-not-mean-profit', 'saas-unit-economics-explained'],
    sections: [
      {
        heading: 'Why a single forecast rarely matches launch week',
        paragraphs: [
          'Before a product has paying cohorts, conversion rates, unit compute bills, and churn are all educated guesses. Building one rigid projection hides which assumption poses the largest risk if it misses by 20% or 50%.',
        ],
      },
      {
        heading: 'Four deterministic scenarios worth testing pre-launch',
        paragraphs: [
          'These checks use arithmetic only, with no predictive AI assumptions, so you can verify exactly why each outcome moves.',
        ],
        table: {
          headers: ['Scenario check', 'Where to run it in Profitlytics', 'Question it answers'],
          rows: [
            ['Price hike vs conversion dip', 'V1 Scenario Workshop', 'If you raise prices 20% and lose 10% of conversions, does net profit still rise?'],
            ['Free-tier overhang at scale', 'V1 Scenario Workshop (+400% growth)', 'Does scaling to 5x audience lift margin or trigger a Free Tier Burn warning?'],
            ['Infra scaling + volume discount', 'V1 Cost Reduction + Infra Penalty', 'Do lower per-unit vendor rates outweigh rising fixed server overhead?'],
            ['Churn shock & cost inflation', 'V2 Fragility Stress Test', 'How much monthly profit disappears if churn rises +5% or unit costs jump +30%?'],
          ],
        },
      },
      {
        heading: 'Adding runway sensitivity in V2 Studio',
        paragraphs: [
          'If your product operates at a loss during early growth, Profitlytics V2 divides Cash in Bank by your negative monthly net profit to estimate runway in months. Pairing that figure with the Fragility Stress Test shows whether a moderate cost spike or churn bump cuts runway below six months.',
        ],
      },
      {
        heading: 'Assumptions and limitations',
        paragraphs: [
          'Profitlytics scenario sliders reflect mathematical consequences of the values you select. They cannot predict competitor reactions, customer willingness to pay, or seasonal demand. Use them to narrow your pricing range and identify cost cliffs before committing engineering or marketing budget.',
        ],
      },
    ],
  },
];

export const GUIDES_HUB_META = {
  path: '/guides',
  title: 'SaaS Unit Economics & Profitability Guides | Profitlytics by Synliv',
  description:
    'Practical guides with verified formulas and worked hypothetical examples covering SaaS profitability, unit economics, free-user costs, break-even conversion, platform fees, and pricing scenarios.',
  h1: 'SaaS Economics Guides',
  lead:
    'Formula-backed guides for founders, indie hackers, and product builders. Every worked example uses the same equations running inside Profitlytics, with assumptions and limitations stated openly.',
};
