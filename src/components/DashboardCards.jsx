import React from 'react';
import { TrendingUp, Users, DollarSign, Activity, Zap, BarChart3, Target, Repeat } from 'lucide-react';
import { formatCompactMoney } from '../utils/currencies';

export const DashboardCards = ({ calc, currencySymbol }) => {
  const convPct = calc.users.total > 0 ? ((calc.users.paid / calc.users.total) * 100).toFixed(1) : '0.0';
  const ltvCacDisplay = calc.saas.ltvCacRatio === null ? 'Add spend' : `${calc.saas.ltvCacRatio.toFixed(1)}x`;
  const cacText = calc.saas.cac === null || calc.saas.cac === 0 ? 'add marketing spend' : `cost to win 1: ${formatCompactMoney(calc.saas.cac, currencySymbol)}`;

  const cards = [
    {
      label: 'MRR',
      value: formatCompactMoney(calc.revenue.mrr, currencySymbol),
      sub: `Monthly subscription sales (${calc.revenue.netNewMrr >= 0 ? '+' : ''}${formatCompactMoney(calc.revenue.netNewMrr, currencySymbol)}/mo)`,
      icon: DollarSign,
      color: '#818cf8',
      tone: 'info',
    },
    {
      label: 'ARR',
      value: formatCompactMoney(calc.revenue.arr, currencySymbol),
      sub: calc.revenue.adRevenue + calc.revenue.sponsorship > 0
        ? `Yearly pace (MRR x 12) + ${formatCompactMoney(calc.revenue.adRevenue + calc.revenue.sponsorship, currencySymbol)} ads/mo`
        : 'Yearly pace if monthly sales stay the same',
      icon: BarChart3,
      color: '#a78bfa',
      tone: 'info',
    },
    {
      label: 'NET PROFIT (MONTHLY)',
      value: `${calc.profitability.profit > 0 ? '+' : ''}${formatCompactMoney(calc.profitability.profit, currencySymbol)}`,
      sub: `Kept after fees & bills (${calc.profitability.margin.toFixed(1)}% of sales)`,
      icon: Activity,
      color: calc.profitability.profit >= 0 ? '#34d399' : '#f87171',
      tone: calc.profitability.profit >= 0 ? 'pos' : 'neg',
    },
    {
      label: 'PAYING CUSTOMERS',
      value: calc.users.paid.toLocaleString(),
      sub: `${convPct}% of your ${calc.users.total.toLocaleString()} users pay`,
      icon: Users,
      color: '#fbbf24',
      tone: 'warn',
    },
    {
      label: 'LTV / CAC RATIO',
      value: ltvCacDisplay,
      sub: calc.saas.ltvCacRatio === null
        ? `Avg customer earns ${formatCompactMoney(calc.saas.ltv, currencySymbol)} · ${cacText}`
        : calc.profitability.profit < 0 && calc.saas.ltvCacRatio >= 3
          ? `Paid users only (${formatCompactMoney(calc.saas.ltv, currencySymbol)} vs ${cacText}); excludes free users & bills`
          : `Earns ${formatCompactMoney(calc.saas.ltv, currencySymbol)} vs ${cacText} (aim for 3x+)`,
      icon: Target,
      color: calc.saas.ltvCacRatio !== null && calc.saas.ltvCacRatio >= 3 ? '#34d399' : calc.saas.ltvCacRatio === null ? '#94a3b8' : calc.saas.ltvCacRatio < 1 ? '#f87171' : '#fbbf24',
      tone: calc.saas.ltvCacRatio !== null && calc.saas.ltvCacRatio >= 3 ? 'pos' : calc.saas.ltvCacRatio === null ? '' : calc.saas.ltvCacRatio < 1 ? 'neg' : 'warn',
    },
    {
      label: 'QUICK RATIO',
      value: calc.saas.quickRatio >= 100 ? 'High' : calc.saas.quickRatio.toFixed(1),
      sub: quickRatioLabel(calc.saas.quickRatio),
      icon: Zap,
      color: calc.saas.quickRatio >= 4 ? '#34d399' : calc.saas.quickRatio >= 2 ? '#fbbf24' : '#f87171',
      tone: calc.saas.quickRatio >= 4 ? 'pos' : calc.saas.quickRatio >= 2 ? 'warn' : 'neg',
    },
    {
      label: 'NRR (NET RETENTION)',
      value: `${calc.saas.nrr.toFixed(0)}%`,
      sub: calc.saas.nrr >= 100
        ? `Upgrades beat cancels (+${(calc.saas.nrr - 100).toFixed(0)}%/mo)`
        : `Loses ${(100 - calc.saas.nrr).toFixed(0)}%/mo from cancels`,
      icon: Repeat,
      color: calc.saas.nrr >= 100 ? '#34d399' : '#f87171',
      tone: calc.saas.nrr >= 100 ? 'pos' : 'neg',
    },
    {
      label: 'BREAK-EVEN USERS',
      value: calc.breakEven?.possible ? `${calc.breakEven.users.toLocaleString()}` : 'Unreach.',
      sub: calc.breakEven?.possible
        ? `Need ${calc.breakEven.conversion.toFixed(1)}% paying to cover costs`
        : 'Raise price or cut cost first',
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
