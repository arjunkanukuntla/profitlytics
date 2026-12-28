# Profitlytics Design System

Visual tokens, logo rules, semantic status coloring, accessibility ratios, and layout constraints for Profitlytics by Synliv (`https://profitlytics.synliv.app/`). Preserve this system when adding or editing UI.

## Brand Identity & Logo

- **Lockup:** Clean monochrome outline **`Calculator`** icon from `lucide-react` (`#f1f5f9`) paired with `Profitlytics` wordmark (`.profitlytics-wordmark`: `linear-gradient(135deg, #f8fafc 0%, #94a3b8 100%)`) and `by Synliv` sublabel.
- **Source component:** `src/components/ProfitlyticsLogo.jsx`.
- **Static assets:** `public/profitlytics-logo.svg`, `public/favicon.svg`, `favicon-32x32.png`, `favicon-64x64.png`, `apple-touch-icon.png`, `profitlytics-logo-192.png`, `profitlytics-logo-256.webp`, `profitlytics-logo-512.png`, `og-profitlytics.png` (1200x630), `profitlytics-app-preview.webp` (1200x675).
- **Rule:** Do **not** replace the monochrome `Calculator` outline icon with custom 3D renders, heavy gradient badges, or decorative finance icons.

## Color Palette

### Core Surfaces & Neutrals
| Token / Role | Hex / Value | Notes |
|---|---|---|
| Page background (`--bg-color`) | `#080c14` | Deep dark navy with subtle radial indigo/emerald wash |
| Elevated surface (`--surface-color`) | `#0e1422` | Editorial/SEO sections and secondary panels |
| Default card fill (`.card`) | `#0d1424` | 1px border `rgba(255, 255, 255, 0.09)`, radius `14px` |
| Primary text (`--text-primary`) | `#f8fafc` | Headings, active values |
| Body copy (editorial) | `#cbd5e1` | Long-form prose and secondary descriptions |
| Secondary / muted text (`--text-secondary`, `--text-muted`) | `#94a3b8` | Labels, hints, chart ticks (never use `#64748b`; fails AA at 4.11:1) |
| Primary accent (`--accent-color`) | `#6366f1` | Active toggles, 4px info left-bars, chart gross revenue bar |
| Accent hover / CTA bg (`--accent-hover`) | `#4f46e5` | Primary buttons with `#ffffff` text |
| Accent text (`--accent-text`) | `#818cf8` | Links, badges, Break-Even accents |

### Semantic Status Colors
Solid fills/borders use the 500-level tokens; small text inside dark and tinted cards uses the brighter 400-level tokens for comfortable WCAG AA readability:

| Meaning | Border / Icon / Solid Token | Text Token | Subtle Tint Class |
|---|---|---|---|
| **Profit / Healthy / Reached / Growth** | `#10b981` | `#34d399` | `.stat-card-pos`, `.card-accent-pos`, `.verdict-pos` |
| **Thin margin / Warning / Fees / Caution** | `#f59e0b` | `#fbbf24` | `.stat-card-warn`, `.card-accent-warn`, `.verdict-neutral` |
| **Loss / Cost / Burn / Critical / Churn** | `#ef4444` | `#f87171` | `.stat-card-neg`, `.card-accent-neg`, `.verdict-neg` |
| **Revenue / Break-Even / Totals / Targets** | `#6366f1` | `#818cf8` | `.stat-card-info`, `.card-accent-info`, `.breakdown-totals-card` |

## Semantic Coloring Rules

- **Inputs stay calm, outputs carry color.** Keep sidebar inputs dark slate (`rgba(10, 15, 26, 0.7)`) so green/red/amber results pop immediately on the right.
- **Never use color alone (accessibility rule).** Always pair green/red/amber states with a text label (`Profit`, `Thin margin`, `Loss`, `Reached`, `High Priority`), sign (`+`/`-`), and/or icon (`TrendingUp`, `AlertTriangle`, `DollarSign`, `CheckCircle2`, `Target`, `Lightbulb`).
- **Key card mappings:**
  - **KPI Strip (V1):** `GROSS REVENUE` indigo border, `NET REVENUE` green value + amber fee subtext, `TOTAL BURN (OP + FIX)` red border when spending > revenue, `NET PROFIT` & `NET MARGIN (%)` full border+tint matching sign/band.
  - **Verdict / Burndown Card:** 4px colored left border + matching icon + status pill + explicit equation line (`Revenue - Fees - Usage Costs - Fixed Expenses = Profit`).
  - **Break-Even & Target Profit:** 4px left border (indigo in progress, green reached, red unreachable).
  - **Segment Breakdown Cards:** Rounded per-segment rows (`seg-pos` / `seg-neg`) + highlighted indigo `FINAL TOTALS` card listing `Fees`, `Ops`, and `Fixed` (when `> 0`) separately so sums verify visually.
  - **Recommendations Card:** 4px left border matching `recommendationReport.tone` (`neg` red, `warn` amber, `pos` green, `info` indigo) with priority pills (`High` red, `Medium` amber, `Low` green).
  - **Quick Currency Conversion:** Emerald border + header tint + `$` icon, red fees/cost, green net revenue, and a highlighted green/red `Net Profit` (or `Total Burn / mo`) tile.
  - **V2 Studio:** Same semantic tokens across all 8 KPI cards, `Cash Runway` (green profitable, amber 6 to 12 mo, red < 6 mo), `Waterfall` total bar, `What-If Stress Test` output, `Planning Health Scorecard`, and `Scenario Comparison Matrix`.

## Verified WCAG AA Contrast Ratios (`contrast-check.py`)

Normal text requires `>= 4.5:1`; large text (18px+) and non-text UI boundaries require `>= 3.0:1`.

| Foreground | Background | Ratio | Normal Text |
|---|---|---|---|
| `#f8fafc` | `#080c14` | 18.71:1 | PASS |
| `#94a3b8` | `#080c14` | 7.63:1 | PASS |
| `#64748b` | `#080c14` | 4.11:1 | **FAIL (do not use)** |
| `#818cf8` | `#080c14` | 6.56:1 | PASS |
| `#ffffff` | `#4f46e5` | 6.29:1 | PASS |
| `#34d399` | `#0d1424` / `#0e1e23` | 9.56:1 / 8.89:1 | PASS |
| `#f87171` | `#0d1424` / `#1c141f` | 6.64:1 / 6.49:1 | PASS |
| `#ef4444` | `#0d1424` / `#1c141f` | 4.88:1 / 4.77:1 | PASS |
| `#fbbf24` | `#0d1424` / `#1c191d` | 11.01:1 / 10.43:1 | PASS |
| `#818cf8` | `#0d1424` / `#141830` | 6.16:1 / 5.85:1 | PASS |

Re-run `contrast-check.py` whenever introducing a new text or tint pairing.

## Typography

- **Font family:** `Outfit`, `system-ui`, `-apple-system`, `sans-serif` (loaded via `index.html` `<link>`, not render-blocking CSS `@import`).
- **Numeric alignment:** Always apply `.tabular-nums` (`font-variant-numeric: tabular-nums`) to KPI figures, tables, sliders, chart readouts, and breakdown rows.
- **Formulas (editorial):** `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` inside `.seo-formula-box`.
- **Single `<h1>` per page**, logical heading hierarchy, no skipped levels.

## Layout, Motion & Interaction Rules

- **Desktop grid:** `360px` sticky sidebar + `minmax(0, 1fr)` main panel (max-width `1380px`; Scenario Workshop expands to `1520px`, keeping `.main-content` as a normal flex column, **never** `display: contents`).
- **Mobile reflow:** Single column below `1120px`; mobile menu drawer below `860px`; 2-column KPI grid & stacked segment breakdown cards below `560px`.
- **Zero horizontal overflow:** Keep `min-width: 0; max-width: 100%; overflow-x: clip;` on shell/containers and wrap wide tables in `.seo-table-wrap { overflow-x: auto }`. Verified at `390x844`.
- **Keyboard & affordances:** Native `<button type="button">`, `<input type="checkbox">`, `<label htmlFor>`, `cursor: pointer` on enabled controls, `2px` `:focus-visible` ring (`var(--accent-text)`), Escape closes menus/dropdowns, and `@media (prefers-reduced-motion: reduce)` disables non-essential motion.
- **Performance discipline:** Keep `App`, `AdvancedApp`, and `chart.js` (`V1BreakdownChart` / `TimelineChart`) lazy-loaded so guide and landing pages never download calculator or charting bundles.
- **No decorative AI slop:** No generic finance stock photos, no sparkle icons on buttons, no purple hero-pill soup, no fake charts, no fabricated metrics.
