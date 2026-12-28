import React, { useState } from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';
import { applyFragility, calculateEconomics } from '../utils/calculations';
import { formatMoney } from '../utils/currencies';

export const FragilitySimulator = ({ scenario, baseCalc, currencySymbol }) => {
  const [modifiers, setModifiers] = useState({
    churnDelta: 0,
    convDelta: 0,
    costDelta: 0,
  });

  const fragileScenario = applyFragility(scenario, modifiers);
  const fragileCalc = calculateEconomics(fragileScenario);
  const profitDelta = fragileCalc.profitability.profit - baseCalc.profitability.profit;
  const barWidth = Math.min(100, Math.abs(profitDelta / (Math.abs(baseCalc.profitability.profit) || 1)) * 100);

  return (
    <section className="card v2-panel">
      <div className="v2-panel-header">
        <div className="panel-heading-row">
          <ShieldAlert size={17} className="text-secondary" aria-hidden="true" />
          <h3 className="v2-panel-title">What-If Stress Test</h3>
        </div>
        <button
          type="button"
          className="reset-link-btn"
          onClick={() => setModifiers({ churnDelta: 0, convDelta: 0, costDelta: 0 })}
        >
          <RotateCcw size={12} aria-hidden="true" /> Reset
        </button>
      </div>

      <div className="stress-controls">
        <div>
          <label htmlFor="frag-churn" className="control-label">
            <span>Churn Spike (absolute)</span>
            <span className="text-error tabular-nums">+{modifiers.churnDelta.toFixed(1)}%</span>
          </label>
          <input
            id="frag-churn"
            type="range"
            min="0"
            max="20"
            step="0.5"
            value={modifiers.churnDelta}
            onChange={(e) => setModifiers((prev) => ({ ...prev, churnDelta: parseFloat(e.target.value) }))}
            className="sim-slider"
          />
        </div>

        <div>
          <label htmlFor="frag-conv" className="control-label">
            <span>Conversion Drop (percentage pts)</span>
            <span className="text-error tabular-nums">{modifiers.convDelta.toFixed(1)}%</span>
          </label>
          <input
            id="frag-conv"
            type="range"
            min="-5"
            max="0"
            step="0.1"
            value={modifiers.convDelta}
            onChange={(e) => setModifiers((prev) => ({ ...prev, convDelta: parseFloat(e.target.value) }))}
            className="sim-slider"
          />
        </div>

        <div>
          <label htmlFor="frag-cost" className="control-label">
            <span>Cost Inflation</span>
            <span className="text-error tabular-nums">+{modifiers.costDelta}%</span>
          </label>
          <input
            id="frag-cost"
            type="range"
            min="0"
            max="100"
            step="5"
            value={modifiers.costDelta}
            onChange={(e) => setModifiers((prev) => ({ ...prev, costDelta: parseFloat(e.target.value) }))}
            className="sim-slider"
          />
        </div>
      </div>

      <div className={`stress-output tabular-nums ${profitDelta > 0 ? 'pos' : profitDelta < 0 ? 'neg' : ''}`}>
        <div className="runway-row">
          <span>Monthly Profit Impact</span>
          <strong className={profitDelta >= 0 ? 'text-success' : 'text-error'}>
            {profitDelta >= 0 ? '+' : ''}
            {formatMoney(profitDelta, currencySymbol)}
          </strong>
        </div>
        <div className="runway-row">
          <span>Stressed Net Profit</span>
          <strong className={fragileCalc.profitability.profit >= 0 ? 'text-success' : 'text-error'}>
            {fragileCalc.profitability.profit > 0 ? '+' : ''}
            {formatMoney(fragileCalc.profitability.profit, currencySymbol)}
          </strong>
        </div>
        <div className="runway-row">
          <span>Stressed LTV / CAC</span>
          <strong className={fragileCalc.saas.ltvCacRatio === null ? '' : fragileCalc.saas.ltvCacRatio >= 3 ? 'text-success' : fragileCalc.saas.ltvCacRatio < 1 ? 'text-error' : 'text-warning'}>
            {fragileCalc.saas.ltvCacRatio === null ? 'Add spend' : `${fragileCalc.saas.ltvCacRatio.toFixed(2)}x`}
          </strong>
        </div>
        <div className="burn-track">
          <div
            className="burn-fill"
            style={{ width: `${barWidth}%`, background: profitDelta >= 0 ? '#10b981' : '#ef4444' }}
          />
        </div>
        <p className="field-hint">
          Shows what happens to profit if more users cancel, fewer buy, and costs jump all at once.
        </p>
      </div>
    </section>
  );
};
