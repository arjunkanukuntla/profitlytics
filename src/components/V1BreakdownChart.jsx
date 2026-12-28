import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { formatCompactMoney } from '../utils/currencies.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function V1BreakdownChart({ data, currencySymbol }) {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            `${currencySymbol}${Number(ctx.parsed.y).toLocaleString(undefined, {
              maximumFractionDigits: 2,
            })}`,
        },
      },
    },
    scales: {
      x: { ticks: { color: '#94a3b8', font: { size: 11 } }, grid: { display: false } },
      y: {
        ticks: { color: '#94a3b8', callback: (v) => formatCompactMoney(v, currencySymbol) },
        grid: { color: 'rgba(255,255,255,0.06)' },
      },
    },
  };

  return <Bar data={data} options={options} />;
}
