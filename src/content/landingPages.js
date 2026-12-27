export const LANDING_PAGES = [
  {
    path: '/saas-profitability-calculator',
    navLabel: 'SaaS Profitability',
    title: 'SaaS Profitability Calculator: Model Revenue, Costs & Margin | Profitlytics',
    description:
      'Calculate SaaS net profit and margin across multiple subscription tiers, platform fee assumptions, free-user operating costs, and fixed monthly burn. Free browser tool by Synliv.',
    h1: 'SaaS Profitability Calculator',
    lead:
      'Gross revenue shows what customers pay before costs leave your account. Profitlytics lets you combine subscription tiers, variable usage, payment commissions, and fixed expenses in one local-first browser model.',
    ctaLabel: 'Open Profitability Calculator',
    ctaHref: '/',
    secondaryCtaLabel: 'Open V2 Studio',
    secondaryCtaHref: '/#v2',
    relatedLinks: [
      { href: '/unit-economics-calculator', label: 'Unit Economics Calculator' },
      { href: '/break-even-calculator', label: 'Break-Even Conversion Calculator' },
      { href: '/guides/how-to-calculate-saas-profitability', label: 'Guide: How to calculate SaaS profitability' },
      { href: '/guides/payment-platform-fees-saas-profitability', label: 'Guide: Payment platform fees and net margin' },
    ],
    sections: [
      {
        heading: 'How Profitlytics computes monthly net profit',
        paragraphs: [
          'Profitlytics separates top-line revenue from the four outflows that determine whether a subscription product actually makes money: payment or app-store fees, paid-tier usage costs, free-tier usage costs, and fixed monthly expenses such as marketing, hosting, and tools.',
          'Gross Revenue sums each tier multiplied by its derived user count from your total audience. Net Revenue subtracts your chosen commission percentage. Net Profit then subtracts variable operational costs and fixed expenses from Net Revenue.',
        ],
        formulas: [
          'Gross Revenue = SUM(Tier Users x Tier Price)',
          'Net Revenue = Gross Revenue x (1 - Platform Fee % / 100)',
          'Total Cost = Paid Usage Cost + Free Usage Cost + Platform Fees + Fixed Expenses',
          'Net Profit = Gross Revenue - Total Cost',
          'Net Margin % = (Net Profit / Gross Revenue) x 100',
        ],
      },
      {
        heading: 'Illustrative 3-tier SaaS profitability example',
        paragraphs: [
          'The table below is a hypothetical example modeled in USD with a 10,000-user audience, $0.15 cost per resource unit, 2 free units per user, $1,200 monthly marketing spend, $800 fixed server and tool costs, and an example 2.9% card-processing fee assumption (Included cost model). Actual fees depend on provider terms and region.',
        ],
        table: {
          headers: ['Line item', 'Assumption', 'Monthly amount'],
          rows: [
            ['Starter tier (2.0% conversion)', '200 users x $19 (10 units each)', '$3,800.00 gross ($300.00 usage)'],
            ['Pro tier (0.8% conversion)', '80 users x $49 (35 units each)', '$3,920.00 gross ($420.00 usage)'],
            ['Team tier (0.2% conversion)', '20 users x $129 (120 units each)', '$2,580.00 gross ($360.00 usage)'],
            ['Total Gross Revenue', '300 paid users (3.0% total)', '$10,300.00'],
            ['Platform fee deduction', 'Example 2.9% preset', '-$298.70 ($10,001.30 net rev)'],
            ['Paid-tier usage cost', '7,200 units x $0.15', '-$1,080.00'],
            ['Free baseline usage (Included)', '10,000 users x 2 units x $0.15', '-$3,000.00'],
            ['Fixed monthly expenses', '$1,200 marketing + $800 servers/tools', '-$2,000.00'],
            ['Net Profit / Net Margin', 'Before income tax or founder salary', '$3,921.30 (38.07%)'],
          ],
        },
        note: 'Hypothetical scenario for illustration only, not customer data or financial advice. Under the Independent cost model (charging baseline usage to only the 9,700 non-paying users), free usage drops by $90 to $2,910 and net profit rises to $4,011.30 (38.94%).',
      },
      {
        heading: 'V1 multi-tier dashboard vs V2 Studio',
        paragraphs: [
          'Use the default V1 calculator when you want fast checks across 10 currencies (INR, USD, EUR, GBP, AUD, CAD, JPY, CNY, SGD, AED using static reference rates), dynamic subscription tiers, Independent vs Included free-tier cost models, and split-screen scenario comparison.',
          'Switch to V2 Studio (#v2) when you want saved multi-scenario comparisons, MRR and ARR waterfalls, expansion and churn dynamics, customer support and R&D budgets, cash runway estimation, and fragility stress tests.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why is Net Revenue different from Net Profit?',
        a: 'Net Revenue only subtracts payment or app-store commission fees from Gross Revenue. Net Profit subtracts infrastructure usage for paid and free users plus fixed monthly expenses like marketing, servers, and software.',
      },
      {
        q: 'Does Profitlytics include tax or payroll automatically?',
        a: 'No. Profitlytics models the inputs you enter. You can include recurring salaries, taxes, or contractor expenses inside Fixed Expenses (V1) or Fixed Monthly Costs, Customer Support, and R&D budgets (V2).',
      },
    ],
  },
  {
    path: '/unit-economics-calculator',
    navLabel: 'Unit Economics',
    title: 'Unit Economics Calculator: LTV, CAC, Payback, NRR & Margins | Profitlytics',
    description:
      'Model SaaS unit economics in your browser: ARPU, gross margin, net margin, LTV, CAC, LTV/CAC ratio, payback period, Quick Ratio, and NRR. Free tool by Synliv, no signup.',
    h1: 'SaaS Unit Economics Calculator',
    lead:
      'Profitlytics pairs a per-user contribution model in V1 with full SaaS unit economics in V2 Studio, helping founders inspect LTV, CAC, payback period, gross margin, Quick Ratio, and Net Revenue Retention from their own assumptions.',
    ctaLabel: 'Launch V2 Unit Economics Studio',
    ctaHref: '/#v2',
    secondaryCtaLabel: 'Start with Simple Calculator',
    secondaryCtaHref: '/',
    relatedLinks: [
      { href: '/saas-profitability-calculator', label: 'SaaS Profitability Calculator' },
      { href: '/free-user-cost-calculator', label: 'Free User Cost Calculator' },
      { href: '/guides/saas-unit-economics-explained', label: 'Guide: SaaS unit economics explained' },
      { href: '/guides/why-user-growth-does-not-mean-profit', label: 'Guide: Why user growth does not mean profit' },
    ],
    sections: [
      {
        heading: 'Exact unit economics formulas used in Profitlytics V2',
        paragraphs: [
          'Every metric displayed inside V2 Studio is calculated deterministically inside src/utils/calculations.js in the browser. Knowing the exact formula helps you spot assumptions that inflate or understate business health.',
          'Note one important distinction between V1 and V2 LTV: V1 computes LTV from per-user margin after commission and variable usage divided by monthly churn. V2 computes LTV as ARPU (average ticket size) divided by monthly churn rate. Keep that definition in mind when comparing V1 and V2 views.',
        ],
        formulas: [
          'ARPU = MRR / Paid Users',
          'Gross Margin % = ((Net Revenue - Direct Costs) / Gross Revenue) x 100',
          'Direct Costs (V2) = Free User Costs + Paid User Costs + Infrastructure',
          'LTV (V2) = ARPU / (Monthly Churn % / 100)',
          'CAC (V2) = Marketing Budget / New Paid Users Acquired',
          'Payback Period (V2) = CAC / ARPU',
          'NRR % = ((MRR + Expansion MRR - Churned MRR) / MRR) x 100',
          'Quick Ratio = (New MRR + Expansion MRR) / Churned MRR',
        ],
      },
      {
        heading: 'Worked hypothetical unit economics snapshot',
        paragraphs: [
          'Suppose a B2B SaaS product has 4,000 total users, 120 paid customers (3.0% conversion) paying $49/mo, 10% monthly audience growth (400 new users, 12 new paid), 4% monthly churn, 2% expansion rate, and an example 2.9% payment fee. Variable costs are $0.15 per free user and $5 per paid user; monthly budgets are $400 infra, $1,200 fixed, $1,800 marketing, $300 support, and $500 R&D.',
        ],
        table: {
          headers: ['Metric', 'Calculation', 'Result'],
          rows: [
            ['MRR / ARR', '120 paid users x $49 (x 12 for ARR)', '$5,880 / $70,560'],
            ['Net Revenue', '$5,880 - $170.52 (2.9% fee)', '$5,709.48'],
            ['Direct Costs', '(3,880 x $0.15) + (120 x $5) + $400', '$1,582.00'],
            ['Gross Margin', '($5,709.48 - $1,582.00) / $5,880', '70.20%'],
            ['Total Monthly Burn', '$1,582 + $1,200 + $1,800 + $300 + $500', '$5,382.00'],
            ['Net Profit / Net Margin', '$5,709.48 - $5,382.00', '$327.48 (5.57%)'],
            ['LTV / CAC', '$1,225 LTV ($49 / 0.04) vs $150 CAC ($1,800 / 12)', '8.17x'],
            ['Payback Period', '$150 / $49 ARPU', '3.06 months'],
            ['NRR', '($5,880 + $117.60 - $235.20) / $5,880', '98.00%'],
            ['Quick Ratio', '($588.00 + $117.60) / $235.20', '3.00'],
          ],
        },
        note: 'Illustrative numbers only. Industry benchmarks vary by segment and stage; Profitlytics scores these against configurable planning targets rather than guaranteed investor standards.',
      },
      {
        heading: 'Built-in industry archetype presets',
        paragraphs: [
          'Inside V2 Studio, you can load four starting templates to compare how different business models behave: B2B SaaS Model, Consumer Freemium, AI & Compute Heavy, and Bootstrapped / Lean SaaS. Treat every preset as a starting hypothesis you replace with your own numbers.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can I import my V1 calculator assumptions into V2 Studio?',
        a: 'Yes. Opening V2 Studio loads your V1 baseline from browser storage (localStorage), and the Sync V1 button inside the V2 sidebar lets you pull updated V1 inputs into the active scenario at any time.',
      },
      {
        q: 'Does Profitlytics connect to Stripe or live analytics?',
        a: 'No. Profitlytics is intentionally local-first with no account connections or external analytics integrations. You type assumptions directly in the browser.',
      },
    ],
  },
  {
    path: '/break-even-calculator',
    navLabel: 'Break-Even',
    title: 'SaaS Break-Even Conversion Rate Calculator | Profitlytics',
    description:
      'Calculate both break-even user count and break-even conversion percentage from your audience pool, pricing tiers, platform fees, and free-user costs. Free browser calculator by Synliv.',
    h1: 'SaaS Break-Even Conversion Calculator',
    lead:
      'A raw break-even user count misses half the picture for freemium products because growing the audience also grows free-tier cost. Profitlytics calculates the conversion percentage needed across your entire audience pool to cover burn.',
    ctaLabel: 'Calculate Break-Even Conversion',
    ctaHref: '/',
    secondaryCtaLabel: 'Read Break-Even Guide',
    secondaryCtaHref: '/guides/break-even-conversion-rate',
    relatedLinks: [
      { href: '/free-user-cost-calculator', label: 'Free User Cost Calculator' },
      { href: '/saas-profitability-calculator', label: 'SaaS Profitability Calculator' },
      { href: '/guides/break-even-conversion-rate', label: 'Guide: Break-even conversion rate' },
      { href: '/guides/cost-to-serve-free-saas-users', label: 'Guide: Cost to serve free SaaS users' },
    ],
    sections: [
      {
        heading: 'Why break-even conversion % matters more than user count alone',
        paragraphs: [
          'If a product needs 120 paying users to break even, that sounds specific until you ask how many free users you must attract to convert 120 customers. If free accounts consume API calls, storage, or bandwidth, every 1,000 free signups raises your monthly burn before a single person upgrades.',
          'Expressing break-even as a required conversion percentage connects pricing directly to acquisition reality. You can immediately check whether your modeled audience needs 0.8% conversion or an unrealistic 15% conversion to pay its bills.',
        ],
        formulas: [
          'Contribution per Paid User (Included) = Tier Price x (1 - Fee %) - (Tier Units x Unit Cost)',
          'Contribution per Paid User (Independent) = Tier Price x (1 - Fee %) - (Tier Units x Unit Cost) + (Free Units x Unit Cost)',
          'Fixed Burn to Recover = Fixed Expenses + (Total Users x Free Units x Unit Cost)',
          'Break-Even Users = ceil(Fixed Burn to Recover / Weighted Avg Contribution per Paid User)',
          'Break-Even Conversion % = (Fixed Burn to Recover / (Total Users x Weighted Avg Contribution)) x 100',
        ],
      },
      {
        heading: 'How audience scale lowers (or traps) break-even conversion',
        paragraphs: [
          'The hypothetical comparison below uses $29/mo pricing, 10 units per paid user, 1 free unit per user, $0.20 unit cost, 2.9% fee assumption, and $1,000 fixed monthly expenses ($500 marketing + $500 servers/tools) under the Included cost model. Fixed costs amortize over larger pools, so break-even conversion drops as audience grows.',
        ],
        table: {
          headers: ['Audience pool', 'Fixed + free baseline burn', 'Break-even paid users', 'Break-even conversion %'],
          rows: [
            ['1,000 users', '$1,200.00', '46 users', '4.59%'],
            ['10,000 users', '$3,000.00', '115 users', '1.15%'],
            ['50,000 users', '$11,000.00', '421 users', '0.84%'],
          ],
        },
        note: 'Illustrative example. Notice that at 50,000 users, break-even conversion floors toward free baseline cost divided by paid contribution ($0.20 / $26.159 = 0.76%). It can never drop below that floor regardless of audience size.',
      },
      {
        heading: 'When break-even is mathematically unreachable',
        paragraphs: [
          'Profitlytics flags break-even as unreachable when weighted contribution margin per converted user is zero or negative. That happens when payment fees plus variable usage cost exceed the subscription price. In that situation, increasing marketing or traffic multiplies losses rather than moving toward profitability.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why does the Included model show a higher break-even user count than Independent?',
        a: 'In the Included model, every paid user still carries their baseline free usage cost, so converting a free user does not remove that baseline expense. In the Independent model, converting a user removes them from the free pool, increasing net contribution per upgrade.',
      },
      {
        q: 'Does Profitlytics support multi-tier break-even calculations?',
        a: 'Yes. V1 computes a weighted average contribution margin across all active subscription tiers based on each tier conversion mix, then calculates the total audience conversion percentage needed to reach zero net profit.',
      },
    ],
  },
  {
    path: '/saas-pricing-calculator',
    navLabel: 'Pricing & Scenarios',
    title: 'SaaS Pricing & Scenario Comparison Calculator | Profitlytics',
    description:
      'Model multiple SaaS pricing tiers and compare your baseline against hypothetical price shifts, conversion drops, audience growth, and infra scaling penalties in your browser.',
    h1: 'SaaS Pricing & Scenario Calculator',
    lead:
      'Small changes in price, conversion, or unit cost compound quickly across tiers. Profitlytics combines a dynamic subscription tier matrix with a split-screen Scenario Workshop so you can compare your baseline against hypothetical adjustments side by side.',
    ctaLabel: 'Open Scenario Workshop',
    ctaHref: '/',
    secondaryCtaLabel: 'Read Scenario Testing Guide',
    secondaryCtaHref: '/guides/pricing-and-cost-scenarios-before-launching',
    relatedLinks: [
      { href: '/saas-profitability-calculator', label: 'SaaS Profitability Calculator' },
      { href: '/guides/model-multiple-saas-pricing-tiers', label: 'Guide: Model multiple SaaS pricing tiers' },
      { href: '/guides/pricing-and-cost-scenarios-before-launching', label: 'Guide: Run pre-launch pricing scenarios' },
    ],
    sections: [
      {
        heading: 'What you can test in the Scenario Workshop',
        paragraphs: [
          'Toggle Scenario Workshop in the Profitlytics V1 sidebar to open a split-screen baseline versus simulated view. Sliders apply deterministic mathematical adjustments to your current model without changing your saved baseline.',
          'All projections are mathematical outputs from your assumptions. Profitlytics does not use predictive AI or guarantee future conversion behavior.',
        ],
        table: {
          headers: ['Scenario slider', 'Range in V1', 'What it models'],
          rows: [
            ['User Growth', '-50% to +500%', 'Audience scaling (e.g., 10,000 to 50,000 users) plus marketing scaling'],
            ['Price Shift', '-50% to +100%', 'Raising or discounting every subscription tier proportionally'],
            ['Conversion Shift', '-50% to +50%', 'Relative change in tier conversion rates after a pricing or funnel change'],
            ['Cost Reduction (Scale)', '0% to 80%', 'Lower per-unit compute, API, or infrastructure pricing at higher volume'],
            ['Infra Scaling Penalty', '0% to 100%', 'Extra fixed infra cost added for every 10% audience growth step'],
          ],
        },
      },
      {
        heading: 'Hypothetical price increase vs discount comparison',
        paragraphs: [
          'Using the same 3-tier baseline from our profitability example (10,000 audience, $19/$49/$129 tiers, 3.0% combined conversion, $0.15 unit cost, 2 free units, 2.9% fee, $2,000 fixed burn, Included model), compare raising prices 20% even if conversion dips 10% against discounting 15% to chase 15% more conversions.',
        ],
        table: {
          headers: ['Scenario', 'Paid users', 'Gross revenue', 'Total cost', 'Net profit (margin)'],
          rows: [
            ['Baseline', '300', '$10,300.00', '$6,378.70', '$3,921.30 (38.07%)'],
            ['+20% price, -10% conversion', '270', '$11,124.00', '$6,294.60', '$4,829.40 (43.41%)'],
            ['-15% price, +15% conversion', '345', '$10,068.25', '$6,533.98', '$3,534.27 (35.10%)'],
            ['50,000 users (+400%), no infra penalty', '1,500', '$51,500.00', '$28,693.50', '$22,806.50 (44.28%)'],
            ['50,000 users, -20% unit cost, +10% infra penalty', '1,500', '$51,500.00', '$27,813.50', '$23,686.50 (45.99%)'],
          ],
        },
        note: 'Hypothetical numbers only. Real customer price sensitivity depends on product value, switching costs, and market positioning.',
      },
    ],
    faqs: [
      {
        q: 'Can I save multiple pricing scenarios permanently?',
        a: 'Yes. In V2 Studio (#v2), you can clone scenarios, rename them, lock a baseline, compare metrics side by side in the Scenario Comparison Matrix, and keep everything saved in browser localStorage.',
      },
      {
        q: 'Does changing the Price Shift slider overwrite my baseline tiers?',
        a: 'No. In V1 Scenario Workshop, your baseline stays intact in the left column while simulated adjustments render independently in the right column.',
      },
    ],
  },
  {
    path: '/free-user-cost-calculator',
    navLabel: 'Free User Costs',
    title: 'Free User Cost Calculator: Independent vs Included Models | Profitlytics',
    description:
      'Calculate how much free users cost your SaaS product. Compare Profitlytics Independent vs Included cost models to quantify free-tier infrastructure burn before scaling.',
    h1: 'Free User Infrastructure Cost Calculator',
    lead:
      'Free accounts rarely cost zero. Authentication, storage, API calls, email delivery, and compute all add up across non-paying users. Profitlytics models that cost explicitly with two distinct calculation modes: Independent and Included.',
    ctaLabel: 'Model Free User Costs',
    ctaHref: '/',
    secondaryCtaLabel: 'Read Free User Economics Guide',
    secondaryCtaHref: '/guides/cost-to-serve-free-saas-users',
    relatedLinks: [
      { href: '/break-even-calculator', label: 'Break-Even Conversion Calculator' },
      { href: '/saas-profitability-calculator', label: 'SaaS Profitability Calculator' },
      { href: '/guides/cost-to-serve-free-saas-users', label: 'Guide: Cost to serve free SaaS users' },
      { href: '/guides/why-user-growth-does-not-mean-profit', label: 'Guide: Why user growth does not mean profit' },
    ],
    sections: [
      {
        heading: 'Independent vs Included: which cost model fits your product?',
        paragraphs: [
          'Profitlytics V1 includes a User Cost Model toggle directly in the sidebar. Picking the wrong model can quietly understate infrastructure bills when conversion rates rise or when free onboarding consumes heavy resources.',
        ],
        table: {
          headers: ['Aspect', 'Independent model', 'Included model'],
          rows: [
            ['Users charged free baseline', 'Total Users - Paid Users', 'All Total Users (entire audience)'],
            ['Formula', '(Total - Paid) x Free Units x Unit Cost + SUM(Paid x Tier Units x Unit Cost)', 'Total x Free Units x Unit Cost + SUM(Paid x Tier Units x Unit Cost)'],
            ['Best fit', 'Paid plans replace free quota completely (separate metering)', 'Every paid user also receives free baseline onboarding, trial usage, or always-on quota'],
            ['Break-even effect', 'Lower break-even threshold (upgrade removes free cost)', 'Higher break-even threshold (baseline cost stays on every user)'],
          ],
        },
      },
      {
        heading: 'Side-by-side illustrative comparison on 1,000 users',
        paragraphs: [
          'Suppose a product has 1,000 total users, 100 paid users (10% conversion) paying $29/mo and consuming 20 units, 4 free baseline units per user, $0.50 per unit, a 2.9% fee preset, and $400 fixed monthly expenses.',
        ],
        table: {
          headers: ['Metric', 'Independent', 'Included'],
          rows: [
            ['Users billed free baseline', '900 users', '1,000 users'],
            ['Free baseline usage cost', '$1,800.00', '$2,000.00'],
            ['Paid-tier usage cost', '$1,000.00', '$1,000.00'],
            ['Gross revenue / fee (2.9%)', '$2,900.00 / -$84.10', '$2,900.00 / -$84.10'],
            ['Total cost (incl. $400 fixed)', '$3,284.10', '$3,484.10'],
            ['Net profit (margin)', '-$384.10 (-13.24%)', '-$584.10 (-20.14%)'],
            ['Break-even users / conversion', '120 users (11.91%)', '133 users (13.22%)'],
          ],
        },
        note: 'Hypothetical numbers only. The $200 monthly difference equals 100 paid users x 4 free units x $0.50. At 10% conversion, that gap shifts net margin by 6.9 percentage points.',
      },
      {
        heading: 'Practical levers when free-tier burn dominates total cost',
        paragraphs: [
          'In the Scenario Workshop, Profitlytics automatically warns you when free user cost exceeds 50% of total burn. When that happens in your model, test four adjustments: lower the free usage allowance, optimize unit cost per API or compute call, raise conversion rates by tightening feature gating, or switch from an open free tier to a time-limited trial.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Which mode should I pick if I am unsure?',
        a: 'Start with Included if your paid plans sit on top of a free tier allowance or if every signup triggers onboarding compute/API calls. It is the more conservative assumption for budgeting.',
      },
      {
        q: 'Does Profitlytics V2 Studio use Independent or Included?',
        a: 'V2 Studio applies Free User Cost to (Total Users - Paid Users) and Paid User Cost to Paid Users directly, matching the Independent model structure while adding separate infrastructure, support, R&D, and marketing budgets.',
      },
    ],
  },
  {
    path: '/about',
    navLabel: 'About',
    title: 'About Profitlytics by Synliv: Origin, Architecture & Methodology',
    description:
      'Learn why Synliv built Profitlytics, how V1 evolved into V2 Studio, how calculations work locally in your browser, and the assumptions behind currencies, fees, and analytics.',
    h1: 'About Profitlytics by Synliv',
    lead:
      'Profitlytics is a local-first SaaS profitability and unit economics modeling tool built by Synliv, an independent product studio in Warangal, Telangana, India.',
    ctaLabel: 'Open Profitlytics Calculator',
    ctaHref: '/',
    secondaryCtaLabel: 'Visit Synliv Studio',
    secondaryCtaHref: 'https://synliv.app/products/profitlytics',
    relatedLinks: [
      { href: '/guides', label: 'Browse educational guides' },
      { href: '/saas-profitability-calculator', label: 'SaaS Profitability Calculator' },
      { href: '/unit-economics-calculator', label: 'Unit Economics Calculator' },
    ],
    sections: [
      {
        heading: 'Why Profitlytics exists',
        paragraphs: [
          'Profitlytics started from a practical problem encountered while building products at Synliv: signups and gross revenue do not show whether a product is financially sustainable. Pricing tiers, free-to-paid conversion, per-user resource consumption, payment commissions, and fixed monthly overhead all interact.',
          'Version 1 began as a simple revenue-versus-operational-cost calculator for single-tier indie projects. Version 2 grew into a multi-tier client-side financial modeling app with Independent and Included cost models, break-even conversion rates, split-screen scenario comparison, saved multi-scenario matrices, cash runway estimation, and fragility stress tests.',
        ],
      },
      {
        heading: 'Local-first architecture and honest privacy note',
        paragraphs: [
          'Core calculations happen entirely inside your browser using JavaScript, with your entered models saved to browser localStorage so you can return without losing inputs. Profitlytics does not require a login, user account, backend database, external financial account connection, or AI API for modeling.',
          'Web usage measurement is enabled via Vercel Analytics (@vercel/analytics) to understand aggregate page traffic. Because analytics is present, Profitlytics does not claim zero data collection or zero tracking. No claim of bank-grade security, end-to-end encryption, or compliance certifications is made.',
        ],
      },
      {
        heading: 'Assumptions, limitations, and creator details',
        paragraphs: [
          'Currency conversions in V1 cover 10 currencies (INR, USD, EUR, GBP, AUD, CAD, JPY, CNY, SGD, AED) using static reference rates built into the application bundle, not a live foreign-exchange API. Built-in platform fee presets for Google Play Store (15%), Apple App Store (30%), Stripe (2.9%), and Razorpay (2%) are configurable example assumptions, not universal guarantees.',
          'Profitlytics is created and maintained by Synliv (founded May 2025 by Arjun Kanukuntla in Warangal, Telangana, India). Contact: grievance@synliv.com. All outputs are educational and planning projections based on user inputs, not financial, accounting, tax, or investment advice.',
        ],
      },
    ],
    faqs: [],
  },
];
