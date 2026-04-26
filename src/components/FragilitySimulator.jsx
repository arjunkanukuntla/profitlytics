import React, { useState } from 'react';
import { ShieldAlert, Zap } from 'lucide-react';
import { applyFragility, calculateEconomics } from '../utils/calculations';

export const FragilitySimulator = ({ scenario, baseCalc, currencySymbol }) => {
  const [modifiers, setModifiers] = useState({
    churnDelta: 0,
    convDelta: 0,
    costDelta: 0
  });

  const fragileScenario = applyFragility(scenario, modifiers);
  const fragileCalc = calculateEconomics(fragileScenario);
  
  const profitDelta = fragileCalc.profitability.profit - baseCalc.profitability.profit;

  return (
    <div className="card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1rem', margin: 0 }}>Fragility Stress Test</h3>
        <ShieldAlert size={20} className="text-secondary" />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="input-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <label>Churn Increase</label>
            <span style={{ color: 'var(--error-color)' }}>+{modifiers.churnDelta}%</span>
          </div>
          <input 
            type="range" min="0" max="20" step="0.5" 
            value={modifiers.churnDelta} 
            onChange={(e) => setModifiers({ ...modifiers, churnDelta: parseFloat(e.target.value) })}
            className="sim-slider"
          />
        </div>

        <div className="input-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <label>Cost Inflation</label>
            <span style={{ color: 'var(--error-color)' }}>+{modifiers.costDelta}%</span>
          </div>
          <input 
            type="range" min="0" max="100" step="5" 
            value={modifiers.costDelta} 
            onChange={(e) => setModifiers({ ...modifiers, costDelta: parseFloat(e.target.value) })}
            className="sim-slider"
          />
        </div>

        <div style={{ 
          padding: '20px', 
          background: 'rgba(0,0,0,0.2)', 
          borderRadius: '12px', 
          border: '1px solid var(--glass-border)',
          marginTop: '10px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={14} className="text-secondary" />
              <span style={{ fontSize: '0.85rem' }}>Impact on Monthly Profit</span>
            </div>
            <span style={{ 
              fontSize: '1.1rem', 
              fontWeight: '800', 
              color: profitDelta >= 0 ? '#10b981' : '#ef4444' 
            }}>
              {profitDelta >= 0 ? '+' : ''}{currencySymbol}{Math.round(profitDelta).toLocaleString()}
            </span>
          </div>
          <div style={{ 
            height: '4px', 
            background: 'rgba(255,255,255,0.1)', 
            borderRadius: '2px', 
            marginTop: '15px',
            overflow: 'hidden'
          }}>
            <div style={{ 
              width: `${Math.min(100, Math.abs(profitDelta / (baseCalc.profitability.profit || 1)) * 100)}%`, 
              height: '100%', 
              background: '#ef4444' 
            }}></div>
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '10px', fontStyle: 'italic' }}>
            Shows how "fragile" your profit is to market shocks and cost increases.
          </p>
        </div>
      </div>
    </div>
  );
};
