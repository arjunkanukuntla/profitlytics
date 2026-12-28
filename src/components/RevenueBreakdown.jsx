import React from 'react';
import { formatMoney } from '../utils/currencies';

export const RevenueBreakdown = ({ calc, currencySymbol }) => {
  const bars = [
    { label: 'Gross MRR', value: calc.revenue.gross, color: '#6366f1' },
    { label: 'Ads + Sponsor', value: calc.revenue.adRevenue + calc.revenue.sponsorship, color: '#38bdf8' },
    { label: 'Platform Fees', value: -calc.revenue.fees, color: '#f59e0b' },
    { label: 'Free Usage', value: -calc.costs.free, color: '#ef4444' },
    { label: 'Paid Usage', value: -calc.costs.paid, color: '#fb7185' },
    { label: 'Infrastructure', value: -calc.costs.infra, color: '#ef4444' },
    { label: 'Fixed Costs', value: -calc.costs.fixed, color: '#eab308' },
    { label: 'Marketing', value: -calc.costs.marketing, color: '#f59e0b' },
    { label: 'Support + R&D', value: -(calc.costs.support + calc.costs.rd), color: '#f97316' },
  ].filter((b) => Math.abs(b.value) > 0.001);

  const maxValue = Math.max(...bars.map((b) => Math.abs(b.value)), 1);

  const mrrParts = [
    { label: 'Base MRR', value: calc.revenue.mrr, cls: '' },
    { label: 'Expansion MRR', value: calc.revenue.expansionMrr, cls: 'text-success' },
    { label: 'Churned MRR', value: -calc.revenue.churnedMrr, cls: 'text-error' },
    { label: 'Net New MRR', value: calc.revenue.netNewMrr, cls: calc.revenue.netNewMrr >= 0 ? 'text-success' : 'text-error' },
  ];

  return (
    <section className="card v2-panel">
      <div className="v2-panel-header">
        <h3 className="v2-panel-title">Revenue &amp; Cost Waterfall</h3>
        <span className="field-hint">Cost model: {calc.costModel === 'included' ? 'Base + Paid' : 'Separate'}</span>
      </div>

      <div className="waterfall-stack tabular-nums">
        {bars.map((bar) => (
          <div key={bar.label} className="waterfall-row">
            <span className="waterfall-label">{bar.label}</span>
            <div className="waterfall-track">
              <div
                className="waterfall-bar"
                style={{
                  width: `${Math.max(1, (Math.abs(bar.value) / maxValue) * 100)}%`,
                  background: bar.color,
                }}
              />
            </div>
            <span className={`waterfall-val ${bar.value >= 0 ? 'text-success' : 'text-error'}`}>
              {bar.value >= 0 ? '+' : ''}
              {formatMoney(bar.value, currencySymbol)}
            </span>
          </div>
        ))}

        <div className={`waterfall-total ${calc.profitability.profit >= 0 ? 'pos' : 'neg'}`}>
          <span>Net Profit</span>
          <strong className={calc.profitability.profit >= 0 ? 'text-success' : 'text-error'}>
            {calc.profitability.profit > 0 ? '+' : ''}
            {formatMoney(calc.profitability.profit, currencySymbol)}
          </strong>
        </div>
      </div>

      {calc.planRows && calc.planRows.length > 0 && (
        <div className="seo-table-wrap">
          <table className="seo-table tabular-nums">
            <thead>
              <tr>
                <th>Tier</th>
                <th>Users</th>
                <th>Unit Cost</th>
                <th>MRR</th>
                <th>Fees</th>
                <th>Usage</th>
                <th>Contribution</th>
              </tr>
            </thead>
            <tbody>
              {calc.planRows.map((p) => (
                <tr key={p.id}>
                  <td className="seo-td-strong">{p.name} ({p.conversionRate.toFixed(1)}%)</td>
                  <td>{p.users.toLocaleString()}</td>
                  <td>{formatMoney(p.unitCost, currencySymbol, 2)}</td>
                  <td className={p.mrr > 0 ? 'text-success' : ''}>{formatMoney(p.mrr, currencySymbol)}</td>
                  <td className="text-warning">-{formatMoney(p.fees, currencySymbol)}</td>
                  <td className="text-error">-{formatMoney(p.usageCost, currencySymbol)}</td>
                  <td className={p.contribution >= 0 ? 'text-success' : 'text-error'}>
                    {p.contribution > 0 ? '+' : ''}
                    {formatMoney(p.contribution, currencySymbol)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mini-kpi-row tabular-nums">
        {mrrParts.map((part) => (
          <div key={part.label} className="converter-cell">
            <div className="stat-label">{part.label}</div>
            <div className={`converter-val ${part.cls}`}>
              {part.value >= 0 ? '+' : ''}
              {formatMoney(part.value, currencySymbol)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
