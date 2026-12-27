import React from 'react';
import { TrendingUp, Users, DollarSign, Activity, Zap, BarChart3, Target, Repeat } from 'lucide-react';
import { formatCompactMoney } from '../utils/currencies';

export const DashboardCards = ({ calc, currencySymbol }) => {
  const convPct = calc.users.total > 0 ? ((calc.users.paid / calc.users.total) * 100).toFixed(1) : '0.0';
  const ltvCacDisplay = calc.saas.ltvCacRatio === null ? 'Add spend' : `${calc.saas.ltvCacRatio.toFixed(1)}x`;
  const cacText = calc.saas.cac === null ? 'needs marketing & growth' : `cost to win 1: ${formatCompactMoney(calc.saas.cac, currencySymbol)}`;

  const cards = [
    {
      label: 'MRR (Monthly Revenue)',
      value: formatCompactMoney(calc.revenue.mrr, currencySymbol),
      sub: `Change/mo: ${calc.revenue.netNewMrr >= 0 ? '+' : ''}${formatCompactMoney(calc.revenue.netNewMrr, currencySymbol)}`,
      icon: DollarSign,
      color: '#818cf8',
      tone: 'info',
    },
    {
      label: 'ARR (Yearly Run Rate)',
      value: formatCompactMoney(calc.revenue.arr, currencySymbol),
      sub: calc.revenue.adRevenue + calc.revenue.sponsorship > 0
        ? `MRR x 12, plus ${formatCompactMoney(calc.revenue.adRevenue + calc.revenue.sponsorship, currencySymbol)} ads/mo`
        : 'MRR x 12 before costs',
      icon: BarChart3,
      color: '#a78bfa',
      tone: 'info',
    },
    {
      label: 'Monthly Profit',
      value: `${calc.profitability.profit > 0 ? '+' : ''}${formatCompactMoney(calc.profitability.profit, currencySymbol)}`,
      sub: `Keeps ${calc.profitability.margin.toFixed(1)}% overall (${calc.profitability.grossMargin.toFixed(0)}% after direct costs)`,
      icon: Activity,
      color: calc.profitability.profit >= 0 ? '#34d399' : '#f87171',
      tone: calc.profitability.profit >= 0 ? 'pos' : 'neg',
    },
    {
      label: 'Paying Customers',
      value: calc.users.paid.toLocaleString(),
      sub: `Out of ${calc.users.total.toLocaleString()} users (${convPct}%)`,
      icon: Users,
      color: '#fbbf24',
      tone: 'warn',
    },
    {
      label: 'Customer Value vs Cost',
      value: ltvCacDisplay,
      sub: calc.saas.ltvCacRatio === null
        ? `Value/customer: ${formatCompactMoney(calc.saas.ltv, currencySymbol)} (${cacText})`
        : `Lifetime profit ${formatCompactMoney(calc.saas.ltv, currencySymbol)} vs ${cacText}`,
      icon: Target,
      color: calc.saas.ltvCacRatio !== null && calc.saas.ltvCacRatio >= 3 ? '#34d399' : calc.saas.ltvCacRatio === null ? '#94a3b8' : calc.saas.ltvCacRatio < 1 ? '#f87171' : '#fbbf24',
      tone: calc.saas.ltvCacRatio !== null && calc.saas.ltvCacRatio >= 3 ? 'pos' : calc.saas.ltvCacRatio === null ? '' : calc.saas.ltvCacRatio < 1 ? 'neg' : 'warn',
    },
    {
      label: 'Quick Ratio (Growth / Loss)',
      value: calc.saas.quickRatio >= 100 ? 'High' : calc.saas.quickRatio.toFixed(1),
      sub: quickRatioLabel(calc.saas.quickRatio),
      icon: Zap,
      color: calc.saas.quickRatio >= 4 ? '#34d399' : calc.saas.quickRatio >= 2 ? '#fbbf24' : '#f87171',
      tone: calc.saas.quickRatio >= 4 ? 'pos' : calc.saas.quickRatio >= 2 ? 'warn' : 'neg',
    },
    {
      label: 'NRR (Revenue Kept)',
      value: `${calc.saas.nrr.toFixed(0)}%`,
      sub: calc.saas.nrr >= 100
        ? `Upgrades beat cancellations (+${(calc.saas.nrr - 100).toFixed(0)}%)`
        : `Existing revenue shrinks ${(100 - calc.saas.nrr).toFixed(0)}%/mo`,
      icon: Repeat,
      color: calc.saas.nrr >= 100 ? '#34d399' : '#f87171',
      tone: calc.saas.nrr >= 100 ? 'pos' : 'neg',
    },
    {
      label: 'Break-Even Users',
      value: calc.breakEven?.possible ? `${calc.breakEven.users.toLocaleString()}` : 'Unreach.',
      sub: calc.breakEven?.possible
        ? `${calc.breakEven.conversion.toFixed(1)}% of users | Sales eff.: ${calc.saas.magicNumber.toFixed(2)}`
        : 'Fix price or unit cost first',
      icon: TrendingUp,
      color: calc.breakEven?.possible ? (calc.profitability.profit >= 0 ? '#34d399' : '#818cf8') : '#f87171',
      tone: calc.breakEven?.possible ? (calc.profitability.profit >= 0 ? 'pos' : 'info') : 'neg',
    },
  ];

  return (
    <div className="v2-kpi-grid tabular-nums">
      {cards.map((card) => (
        <div key={card.label} className={`card v2-kpi-card ${card.tone ? `stat-card-${card.tone}` : ''}`}>
          <div className="v2-kpi-head">
            <span className="stat-label">{card.label}</span>
            <card.icon size={15} style={{ color: card.color }} aria-hidden="true" />
          </div>
          <div className="v2-kpi-value" style={{ color: card.color }}>
            {card.value}
          </div>
          <div className="v2-kpi-sub">{card.sub}</div>
        </div>
      ))}
    </div>
  );
};

function quickRatioLabel(qr) {
  if (qr >= 100) return 'No cancellations modeled';
  if (qr >= 4) return 'New sales far exceed churn';
  if (qr >= 2) return 'Growing faster than churn';
  if (qr >= 1) return 'New sales barely cover churn';
  return 'Losing revenue faster than gaining';
}
