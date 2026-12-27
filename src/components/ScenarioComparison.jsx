import React from 'react';
import { calculateEconomics } from '../utils/calculations';
import { formatMoney } from '../utils/currencies';

export const ScenarioComparison = ({ scenarios, currencySymbol }) => {
  const calculated = scenarios.map((s) => ({
    id: s.id,
    name: s.name,
    isBaseline: s.isBaseline,
    ...calculateEconomics(s),
  }));

  const rows = [
    { label: 'MRR', render: (c) => formatMoney(c.revenue.mrr, currencySymbol), cls: (c) => (c.revenue.mrr > 0 ? 'text-success' : '') },
    { label: 'ARR', render: (c) => formatMoney(c.revenue.arr, currencySymbol), cls: (c) => (c.revenue.arr > 0 ? 'text-accent' : '') },
    { label: 'Ads + Sponsorship', render: (c) => formatMoney(c.revenue.adRevenue + c.revenue.sponsorship, currencySymbol), cls: (c) => (c.revenue.adRevenue + c.revenue.sponsorship > 0 ? 'text-success' : '') },
    { label: 'Paid Users', render: (c) => c.users.paid.toLocaleString() },
    { label: 'Total Burn + Fees', render: (c) => formatMoney(c.costs.total + c.revenue.fees, currencySymbol), cls: () => 'text-error' },
    { label: 'Net Profit', render: (c) => `${c.profitability.profit > 0 ? '+' : ''}${formatMoney(c.profitability.profit, currencySymbol)}`, cls: (c) => (c.profitability.profit >= 0 ? 'text-success' : 'text-error'), bold: true },
    { label: 'Net Margin', render: (c) => `${c.profitability.margin.toFixed(1)}%`, cls: (c) => (c.profitability.margin > 15 ? 'text-success' : c.profitability.margin >= 0 ? 'text-warning' : 'text-error') },
    { label: 'Gross Margin', render: (c) => `${c.profitability.grossMargin.toFixed(1)}%`, cls: (c) => (c.profitability.grossMargin >= 70 ? 'text-success' : c.profitability.grossMargin >= 40 ? 'text-warning' : 'text-error') },
    { label: 'Break-Even Users', render: (c) => (c.breakEven.possible ? `${c.breakEven.users.toLocaleString()} (${c.breakEven.conversion.toFixed(1)}%)` : 'Unreachable'), cls: (c) => (c.breakEven.possible ? (c.profitability.profit >= 0 ? 'text-success' : 'text-accent') : 'text-error') },
    { label: 'Margin LTV / CAC', render: (c) => (c.saas.ltvCacRatio === null ? 'Add spend' : `${c.saas.ltvCacRatio.toFixed(1)}x`), cls: (c) => (c.saas.ltvCacRatio === null ? 'text-secondary' : c.saas.ltvCacRatio >= 3 ? 'text-success' : c.saas.ltvCacRatio < 1 ? 'text-error' : 'text-warning') },
    { label: 'Quick Ratio', render: (c) => (c.saas.quickRatio >= 100 ? 'High' : c.saas.quickRatio.toFixed(1)), cls: (c) => (c.saas.quickRatio >= 4 ? 'text-success' : c.saas.quickRatio >= 2 ? 'text-warning' : 'text-error') },
    { label: 'NRR', render: (c) => `${c.saas.nrr.toFixed(0)}%`, cls: (c) => (c.saas.nrr >= 100 ? 'text-success' : 'text-error') },
    { label: 'Magic Number', render: (c) => c.saas.magicNumber.toFixed(2), cls: (c) => (c.saas.magicNumber >= 0.75 ? 'text-success' : c.saas.magicNumber >= 0.5 ? 'text-warning' : 'text-error') },
    { label: 'Payback', render: (c) => (c.saas.paybackPeriod === Infinity ? 'Unreach.' : `${c.saas.paybackPeriod.toFixed(1)} mo`), cls: (c) => (c.saas.paybackPeriod === Infinity || c.saas.paybackPeriod > 18 ? 'text-error' : c.saas.paybackPeriod <= 12 ? 'text-success' : 'text-warning') },
    { label: 'Runway', render: (c) => (c.capital.runwayMonths === Infinity ? 'Profitable' : `${c.capital.runwayMonths.toFixed(1)} mo`), cls: (c) => (c.capital.runwayMonths === Infinity ? 'text-success' : c.capital.runwayMonths < 6 ? 'text-error' : 'text-warning') },
  ];

  return (
    <section className="card v2-panel">
      <h3 className="v2-panel-title">Scenario Comparison Matrix</h3>
      <div className="seo-table-wrap">
        <table className="seo-table tabular-nums">
          <thead>
            <tr>
              <th>Metric</th>
              {calculated.map((s) => (
                <th key={s.id} style={{ textAlign: 'right', color: s.isBaseline ? '#818cf8' : '#f8fafc' }}>
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <td className={row.bold ? 'seo-td-strong' : ''}>{row.label}</td>
                {calculated.map((s) => (
                  <td
                    key={s.id}
                    className={row.cls ? row.cls(s) : ''}
                    style={{ textAlign: 'right', fontWeight: row.bold ? 700 : 400 }}
                  >
                    {row.render(s)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
