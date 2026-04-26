import React from 'react';
import { TrendingUp, Users, DollarSign, Activity } from 'lucide-react';

export const DashboardCards = ({ calc, currencySymbol }) => {
  const cards = [
    {
      label: 'Monthly Net Revenue',
      value: `${currencySymbol}${Math.round(calc.revenue.net).toLocaleString()}`,
      sub: `Gross: ${currencySymbol}${Math.round(calc.revenue.gross).toLocaleString()}`,
      icon: DollarSign,
      color: '#6366f1'
    },
    {
      label: 'Monthly Net Profit',
      value: `${currencySymbol}${Math.round(calc.profitability.profit).toLocaleString()}`,
      sub: `Margin: ${calc.profitability.margin.toFixed(1)}%`,
      icon: Activity,
      color: calc.profitability.profit >= 0 ? '#10b981' : '#ef4444'
    },
    {
      label: 'Paid Customers',
      value: calc.users.paid.toLocaleString(),
      sub: `${calc.users.total.toLocaleString()} total audience`,
      icon: Users,
      color: '#f59e0b'
    },
    {
      label: 'LTV / CAC Ratio',
      value: calc.saas.ltvCacRatio.toFixed(1),
      sub: `Payback: ${calc.saas.paybackPeriod.toFixed(1)}mo`,
      icon: TrendingUp,
      color: calc.saas.ltvCacRatio >= 3 ? '#10b981' : '#ef4444'
    }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
      {cards.map((card, i) => (
        <div key={i} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>{card.label}</span>
            <card.icon size={18} style={{ color: card.color }} />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{card.value}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{card.sub}</div>
        </div>
      ))}
    </div>
  );
};
