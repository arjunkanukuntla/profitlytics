import React from 'react';
import { Battery, AlertCircle } from 'lucide-react';
import { formatMoney } from '../utils/currencies';

export const RunwayEstimator = ({ calc, currencySymbol, scenario }) => {
  const monthlyNet = calc.profitability.profit;
  const isProfitable = monthlyNet >= 0;
  const runwayMonths = calc.capital?.runwayMonths ?? (isProfitable ? Infinity : 0);
  const cashInBank = calc.capital?.cashInBank ?? (scenario?.capital?.cashInBank || 0);
  const oneTime = calc.capital?.oneTimeLaunchCosts ?? 0;
  const effectiveCash = calc.capital?.effectiveCash ?? cashInBank;
  const fundingRaised = scenario?.capital?.fundingRaised || 0;
  const totalBurn = calc.costs.total + calc.revenue.fees;

  const burnBreakdown = [
    { label: 'User Costs', value: calc.costs.free + calc.costs.paid },
    { label: 'Platform & Flat Fees', value: calc.revenue.fees },
    { label: 'Infrastructure', value: calc.costs.infra },
    { label: 'Fixed Costs', value: calc.costs.fixed },
    { label: 'Marketing', value: calc.costs.marketing },
    { label: 'Support + R&D', value: calc.costs.support + calc.costs.rd },
  ].filter((b) => b.value > 0);

  return (
    <section className={`card v2-panel ${isProfitable ? 'card-accent-pos' : runwayMonths < 6 ? 'card-accent-neg' : 'card-accent-warn'}`}>
      <div className="v2-panel-header">
        <h3 className="v2-panel-title">Cash Runway</h3>
        <Battery size={18} style={{ color: isProfitable ? '#34d399' : runwayMonths < 6 ? '#f87171' : '#fbbf24' }} aria-hidden="true" />
      </div>

      <div className="runway-rows tabular-nums">
        <div className="runway-row">
          <span>Cash in Bank</span>
          <strong>{formatMoney(cashInBank, currencySymbol)}</strong>
        </div>
        {oneTime > 0 && (
          <div className="runway-row">
            <span>Less: One-time launch</span>
            <strong className="text-warning">-{formatMoney(oneTime, currencySymbol)}</strong>
          </div>
        )}
        {oneTime > 0 && (
          <div className="runway-row">
            <span>Available Operating Cash</span>
            <strong>{formatMoney(effectiveCash, currencySymbol)}</strong>
          </div>
        )}
        {fundingRaised > 0 && (
          <div className="runway-row">
            <span>Funding Raised</span>
            <strong style={{ color: '#818cf8' }}>{formatMoney(fundingRaised, currencySymbol)}</strong>
          </div>
        )}
        <div className="runway-row">
          <span>Monthly Net</span>
          <strong className={isProfitable ? 'text-success' : 'text-error'}>
            {isProfitable ? '+' : ''}
            {formatMoney(monthlyNet, currencySymbol)}
          </strong>
        </div>
        <div className="runway-row">
          <span>Monthly Burn + Fees</span>
          <strong className="text-error">{formatMoney(totalBurn, currencySymbol)}</strong>
        </div>
      </div>

      <div className={`runway-banner tabular-nums ${isProfitable ? 'pos' : runwayMonths < 6 ? 'neg' : 'warn'}`}>
        <div className="stat-label">Estimated Runway</div>
        <div className="runway-banner-val">
          {isProfitable ? 'Profitable (no burn)' : `${runwayMonths.toFixed(1)} months`}
        </div>
      </div>

      {burnBreakdown.length > 0 && (
        <div className="burn-bars tabular-nums">
          <div className="stat-label">Burn Breakdown</div>
          {burnBreakdown.map((item) => {
            const pct = totalBurn > 0 ? (item.value / totalBurn) * 100 : 0;
            return (
              <div key={item.label} className="burn-bar-item">
                <div className="burn-bar-label">
                  <span>{item.label}</span>
                  <strong>
                    {formatMoney(item.value, currencySymbol)} ({pct.toFixed(0)}%)
                  </strong>
                </div>
                <div className="burn-track">
                  <div className="burn-fill" style={{ width: `${Math.min(100, pct)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!isProfitable && runwayMonths < 6 && (
        <div className="inline-warning" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>Less than 6 months runway left at current net burn.</span>
        </div>
      )}
    </section>
  );
};
