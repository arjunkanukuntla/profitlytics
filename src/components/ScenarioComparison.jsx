import React from 'react';
import { calculateEconomics } from '../utils/calculations';

export const ScenarioComparison = ({ scenarios, currencySymbol }) => {
  const calculated = scenarios.map(s => ({
    name: s.name,
    isBaseline: s.isBaseline,
    ...calculateEconomics(s)
  }));

  return (
    <div className="card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '20px' }}>Scenario Comparison Matrix</h3>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
              <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Metric</th>
              {calculated.map((s, i) => (
                <th key={i} style={{ 
                  textAlign: 'right', 
                  padding: '12px', 
                  fontSize: '0.8rem', 
                  color: s.isBaseline ? 'var(--secondary-color)' : 'white'
                }}>
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <td style={{ padding: '12px', fontSize: '0.85rem' }}>Paid Users</td>
              {calculated.map((s, i) => <td key={i} style={{ textAlign: 'right', padding: '12px', fontSize: '0.85rem' }}>{s.users.paid.toLocaleString()}</td>)}
            </tr>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <td style={{ padding: '12px', fontSize: '0.85rem' }}>Net Revenue</td>
              {calculated.map((s, i) => <td key={i} style={{ textAlign: 'right', padding: '12px', fontSize: '0.85rem' }}>{currencySymbol}{Math.round(s.revenue.net).toLocaleString()}</td>)}
            </tr>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <td style={{ padding: '12px', fontSize: '0.85rem' }}>Total Burn</td>
              {calculated.map((s, i) => <td key={i} style={{ textAlign: 'right', padding: '12px', fontSize: '0.85rem', color: '#ef4444' }}>{currencySymbol}{Math.round(s.costs.total).toLocaleString()}</td>)}
            </tr>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <td style={{ padding: '12px', fontSize: '0.85rem', fontWeight: '700' }}>Net Profit</td>
              {calculated.map((s, i) => (
                <td key={i} style={{ 
                  textAlign: 'right', 
                  padding: '12px', 
                  fontSize: '0.85rem', 
                  fontWeight: '700',
                  color: s.profitability.profit >= 0 ? '#10b981' : '#ef4444'
                }}>
                  {currencySymbol}{Math.round(s.profitability.profit).toLocaleString()}
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ padding: '12px', fontSize: '0.85rem' }}>Net Margin</td>
              {calculated.map((s, i) => (
                <td key={i} style={{ 
                  textAlign: 'right', 
                  padding: '12px', 
                  fontSize: '0.85rem',
                  color: s.profitability.margin >= 0 ? '#10b981' : '#ef4444'
                }}>
                  {s.profitability.margin.toFixed(1)}%
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
