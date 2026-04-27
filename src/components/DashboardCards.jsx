import React from 'react';
import { TrendingUp, Users, DollarSign, Activity, Zap, BarChart3, Target, Repeat } from 'lucide-react';

export const DashboardCards = ({ calc, currencySymbol }) => {
  const cards = [
    {
      label: 'MRR',
      value: `${currencySymbol}${Math.round(calc.revenue.mrr).toLocaleString()}`,
      sub: `Net New: ${calc.revenue.netNewMrr >= 0 ? '+' : ''}${currencySymbol}${Math.round(calc.revenue.netNewMrr).toLocaleString()}/mo`,
      icon: DollarSign,
      color: '#6366f1'
    },
    {
      label: 'ARR',
      value: `${currencySymbol}${Math.round(calc.revenue.arr).toLocaleString()}`,
      sub: `${currencySymbol}${Math.round(calc.revenue.net).toLocaleString()} net/mo`,
      icon: BarChart3,
      color: '#8b5cf6'
    },
    {
      label: 'Net Profit',
      value: `${currencySymbol}${Math.round(calc.profitability.profit).toLocaleString()}`,
      sub: `Margin: ${calc.profitability.margin.toFixed(1)}% · Gross: ${calc.profitability.grossMargin.toFixed(0)}%`,
      icon: Activity,
      color: calc.profitability.profit >= 0 ? '#10b981' : '#ef4444'
    },
    {
      label: 'Paid Users',
      value: calc.users.paid.toLocaleString(),
      sub: `${calc.users.total.toLocaleString()} total · ${(calc.users.paid / calc.users.total * 100).toFixed(1)}% conv`,
      icon: Users,
      color: '#f59e0b'
    },
    {
      label: 'LTV / CAC',
      value: `${calc.saas.ltvCacRatio.toFixed(1)}x`,
      sub: `LTV: ${currencySymbol}${Math.round(calc.saas.ltv)} · CAC: ${currencySymbol}${Math.round(calc.saas.cac)}`,
      icon: Target,
      color: calc.saas.ltvCacRatio >= 3 ? '#10b981' : '#ef4444'
    },
    {
      label: 'Quick Ratio',
      value: calc.saas.quickRatio >= 100 ? '∞' : calc.saas.quickRatio.toFixed(1),
      sub: quickRatioLabel(calc.saas.quickRatio),
      icon: Zap,
      color: calc.saas.quickRatio >= 4 ? '#10b981' : calc.saas.quickRatio >= 2 ? '#f59e0b' : '#ef4444'
    },
    {
      label: 'NRR',
      value: `${calc.saas.nrr.toFixed(0)}%`,
      sub: calc.saas.nrr >= 100 ? 'Net expansion ✓' : 'Net contraction ✗',
      icon: Repeat,
      color: calc.saas.nrr >= 100 ? '#10b981' : '#ef4444'
    },
    {
      label: 'Payback',
      value: calc.saas.paybackPeriod === Infinity ? '∞' : `${calc.saas.paybackPeriod.toFixed(1)}mo`,
      sub: `ARPU: ${currencySymbol}${Math.round(calc.saas.arpu)}/mo`,
      icon: TrendingUp,
      color: calc.saas.paybackPeriod <= 12 ? '#10b981' : '#f59e0b'
    },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
      {cards.map((card, i) => (
        <div key={i} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{card.label}</span>
            <card.icon size={16} style={{ color: card.color, opacity: 0.8 }} />
          </div>
          <div style={{ fontSize: '1.35rem', fontWeight: '800', color: card.color }}>{card.value}</div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', lineHeight: '1.3' }}>{card.sub}</div>
        </div>
      ))}
    </div>
  );
};

function quickRatioLabel(qr) {
  if (qr >= 100) return 'Infinite growth potential';
  if (qr >= 4) return 'Excellent growth engine';
  if (qr >= 2) return 'Healthy, keep optimizing';
  if (qr >= 1) return 'Barely growing';
  return 'Shrinking — fix churn';
}
