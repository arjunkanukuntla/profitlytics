import React, { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Download } from 'lucide-react';
import { projectTimeline } from '../utils/calculations';
import { formatCompactMoney } from '../utils/currencies';
import { buildProjectionCsv, downloadFile } from '../utils/shareState';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export const TimelineChart = ({ scenario, currencyCode, currencySymbol }) => {
  const [months, setMonths] = useState(12);
  const [showCash, setShowCash] = useState(false);
  const projection = useMemo(() => projectTimeline(scenario, months), [scenario, months]);

  const datasets = [
    {
      label: 'Monthly Revenue (MRR + Ads)',
      data: projection.rows.map((r) => Math.round(r.mrr + r.nonSubRev)),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.2)',
      tension: 0.25,
      borderWidth: 2.5,
      pointRadius: 2.5,
    },
    {
      label: 'Monthly Costs + Fees',
      data: projection.rows.map((r) => Math.round(r.totalBurn)),
      borderColor: '#ef4444',
      backgroundColor: 'rgba(239, 68, 68, 0.15)',
      tension: 0.25,
      borderWidth: 2,
      pointRadius: 2,
    },
  ];

  if (showCash) {
    datasets.push({
      label: 'Cash Balance',
      data: projection.rows.map((r) => Math.round(r.cashBalance)),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.15)',
      tension: 0.25,
      borderWidth: 2,
      borderDash: [5, 4],
      pointRadius: 2,
    });
  }

  const data = {
    labels: projection.rows.map((r) => `M${r.month}`),
    datasets,
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        labels: { color: '#cbd5e1', boxWidth: 12, font: { family: 'Outfit', size: 12 } },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${currencySymbol}${Number(ctx.parsed.y).toLocaleString()}`,
        },
      },
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: {
        ticks: {
          color: '#94a3b8',
          callback: (v) => formatCompactMoney(v, currencySymbol),
        },
        grid: { color: 'rgba(255,255,255,0.06)' },
      },
    },
  };

  const exportCsv = () => {
    const csv = buildProjectionCsv(projection, scenario.name, currencyCode);
    downloadFile(`profitlytics-${months}m-projection.csv`, csv, 'text/csv;charset=utf-8;');
  };

  return (
    <section className="card v2-panel">
      <div className="v2-panel-header">
        <div>
          <h3 className="v2-panel-title">{months}-Month Compounding Projection</h3>
          <p className="v2-panel-sub">
            Simple month-by-month estimate assuming {scenario.metrics.monthlyGrowthRate}% more users each month (not a guarantee).{' '}
            {projection.breakEvenMonth
              ? `Profitable from Month ${projection.breakEvenMonth}.`
              : `Does not reach profitability within ${months} months.`}
          </p>
        </div>
        <div className="v2-inline-actions">
          <div className="segmented-mini" role="group" aria-label="Chart lines">
            <button type="button" className={`mode-btn ${!showCash ? 'active' : ''}`} onClick={() => setShowCash(false)}>
              Rev vs Cost
            </button>
            <button type="button" className={`mode-btn ${showCash ? 'active' : ''}`} onClick={() => setShowCash(true)}>
              + Cash
            </button>
          </div>
          <div className="segmented-mini" role="group" aria-label="Projection horizon">
            {[12, 24].map((h) => (
              <button
                key={h}
                type="button"
                className={`mode-btn ${months === h ? 'active' : ''}`}
                onClick={() => setMonths(h)}
              >
                {h} mo
              </button>
            ))}
          </div>
          <button type="button" className="tool-chip-btn" onClick={exportCsv}>
            <Download size={14} aria-hidden="true" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      <div className="timeline-chart-wrap">
        <Line data={data} options={options} />
      </div>

      <div className="seo-table-wrap v2-projection-table">
        <table className="seo-table tabular-nums">
          <thead>
            <tr>
              <th>Month</th>
              <th>Users</th>
              <th>Paid</th>
              <th>MRR</th>
              <th>Ad/Sponsor</th>
              <th>Burn + Fees</th>
              <th>Net Profit</th>
              <th>Cash Balance</th>
            </tr>
          </thead>
          <tbody>
            {projection.rows.filter((r) => months === 12 || r.month === 1 || r.month % 3 === 0 || r.month === months).map((r) => (
              <tr key={r.month}>
                <td className="seo-td-strong">Month {r.month}</td>
                <td>{r.totalUsers.toLocaleString()}</td>
                <td>{r.paidUsers.toLocaleString()}</td>
                <td className={r.mrr > 0 ? 'text-success' : ''}>{formatCompactMoney(r.mrr, currencySymbol)}</td>
                <td className={r.nonSubRev > 0 ? 'text-success' : ''}>{formatCompactMoney(r.nonSubRev, currencySymbol)}</td>
                <td className={r.totalBurn > 0 ? 'text-error' : ''}>{formatCompactMoney(r.totalBurn, currencySymbol)}</td>
                <td className={r.netProfit >= 0 ? 'text-success' : 'text-error'}>
                  {r.netProfit > 0 ? '+' : ''}
                  {formatCompactMoney(r.netProfit, currencySymbol)}
                </td>
                <td className={r.cashBalance >= 0 ? 'text-success' : 'text-error'}>
                  {formatCompactMoney(r.cashBalance, currencySymbol)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
