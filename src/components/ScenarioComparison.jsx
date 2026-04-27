import React from 'react';
import { calculateEconomics } from '../utils/calculations';

export const ScenarioComparison = ({ scenarios, currencySymbol }) => {
  const calculated = scenarios.map(s => ({
    name: s.name,
    isBaseline: s.isBaseline,
    ...calculateEconomics(s)
  }));

  const rows = [
    { label: 'MRR', key: (c) => `${currencySymbol}${Math.round(c.revenue.mrr).toLocaleString()}`, group: 'revenue' },
    { label: 'ARR', key: (c) => `${currencySymbol}${Math.round(c.revenue.arr).toLocaleString()}`, group: 'revenue' },
    { label: 'Net Revenue', key: (c) => `${currencySymbol}${Math.round(c.revenue.net).toLocaleString()}`, group: 'revenue' },
    { label: 'Paid Users', key: (c) => c.users.paid.toLocaleString(), group: 'users' },
    { label: 'Net New Users/mo', key: (c) => `${c.users.netNew >= 0 ? '+' : ''}${c.users.netNew.toLocaleString()}`, group: 'users' },
    { label: 'Total Burn', key: (c) => `${currencySymbol}${Math.round(c.costs.total).toLocaleString()}`, group: 'costs', colorFn: () => '#ef4444' },
    { label: 'Net Profit', key: (c) => `${currencySymbol}${Math.round(c.profitability.profit).toLocaleString()}`, group: 'profit', colorFn: (c) => c.profitability.profit >= 0 ? '#10b981' : '#ef4444', bold: true },
    { label: 'Net Margin', key: (c) => `${c.profitability.margin.toFixed(1)}%`, group: 'profit', colorFn: (c) => c.profitability.margin >= 0 ? '#10b981' : '#ef4444' },
    { label: 'Gross Margin', key: (c) => `${c.profitability.grossMargin.toFixed(1)}%`, group: 'profit' },
    { label: 'LTV / CAC', key: (c) => `${c.saas.ltvCacRatio.toFixed(1)}x`, group: 'saas', colorFn: (c) => c.saas.ltvCacRatio >= 3 ? '#10b981' : '#ef4444' },
    { label: 'Quick Ratio', key: (c) => c.saas.quickRatio >= 100 ? '∞' : c.saas.quickRatio.toFixed(1), group: 'saas', colorFn: (c) => c.saas.quickRatio >= 4 ? '#10b981' : c.saas.quickRatio >= 2 ? '#f59e0b' : '#ef4444' },
    { label: 'NRR', key: (c) => `${c.saas.nrr.toFixed(0)}%`, group: 'saas', colorFn: (c) => c.saas.nrr >= 100 ? '#10b981' : '#ef4444' },
    { label: 'Payback', key: (c) => c.saas.paybackPeriod === Infinity ? '∞' : `${c.saas.paybackPeriod.toFixed(1)}mo`, group: 'saas' },
  ];

  return (
    <div className="card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '20px' }}>Scenario Comparison Matrix</h3>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
              <th style={{ textAlign: 'left', padding: '10px 12px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Metric</th>
              {calculated.map((s, i) => (
                <th key={i} style={{ 
                  textAlign: 'right', 
                  padding: '10px 12px', 
                  fontSize: '0.75rem', 
                  color: s.isBaseline ? 'var(--accent-color)' : 'white'
                }}>
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                <td style={{ padding: '10px 12px', fontSize: '0.8rem', fontWeight: row.bold ? '700' : '400' }}>{row.label}</td>
                {calculated.map((s, i) => (
                  <td key={i} style={{ 
                    textAlign: 'right', 
                    padding: '10px 12px', 
                    fontSize: '0.8rem', 
                    fontWeight: row.bold ? '700' : '400',
                    color: row.colorFn ? row.colorFn(s) : 'var(--text-primary)'
                  }}>
                    {row.key(s)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
