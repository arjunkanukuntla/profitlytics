import React from 'react';
import { UserPlus, UserMinus } from 'lucide-react';
import { formatCompactMoney } from '../utils/currencies';

export const FunnelView = ({ calc, scenario, currencySymbol }) => {
  const churnRate = scenario?.metrics?.monthlyChurn || 0;
  const growthRate = scenario?.metrics?.monthlyGrowthRate || 0;
  const convPct = calc.users.total > 0 ? ((calc.users.paid / calc.users.total) * 100).toFixed(1) : '0.0';

  const funnelSteps = [
    { label: 'Total Audience', value: calc.users.total, cls: 'funnel-step-total' },
    { label: `Free Pool (${calc.users.billableFree.toLocaleString()} billable)`, value: calc.users.free, cls: 'funnel-step-free' },
    { label: 'Paid Customers', value: calc.users.paid, cls: 'funnel-step-paid' },
  ];

  return (
    <section className="card v2-panel">
      <h3 className="v2-panel-title">User Acquisition Pipeline</h3>
      <div className="funnel-mini">
        {funnelSteps.map((step) => (
          <div key={step.label} className={`funnel-step ${step.cls}`}>
            <span>{step.label}</span>
            <strong className="tabular-nums">{step.value.toLocaleString()}</strong>
          </div>
        ))}
      </div>

      <div className="mini-kpi-row tabular-nums">
        <div className="converter-cell stat-card-info">
          <div className="stat-label">Conversion</div>
          <div className="converter-val text-accent">{convPct}%</div>
        </div>
        <div className="converter-cell stat-card-neg">
          <div className="stat-label">Churn</div>
          <div className="converter-val text-error">{churnRate}%</div>
        </div>
        <div className="converter-cell stat-card-pos">
          <div className="stat-label">Growth</div>
          <div className="converter-val text-success">{growthRate}%</div>
        </div>
        <div className="converter-cell stat-card-warn">
          <div className="stat-label">ARPU</div>
          <div className="converter-val text-warning">{formatCompactMoney(calc.saas.arpu, currencySymbol)}</div>
        </div>
      </div>

      <div className="input-grid-2 tabular-nums">
        <div className="movement-pill pos">
          <UserPlus size={16} aria-hidden="true" />
          <div>
            <div className="stat-label">New Users / mo</div>
            <strong>+{calc.users.newMonthly.toLocaleString()}</strong>
          </div>
        </div>
        <div className="movement-pill neg">
          <UserMinus size={16} aria-hidden="true" />
          <div>
            <div className="stat-label">Churned Paid / mo</div>
            <strong>-{calc.users.churnedMonthly.toLocaleString()}</strong>
          </div>
        </div>
      </div>
    </section>
  );
};
