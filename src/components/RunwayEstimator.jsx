import React from 'react';
import { Battery, AlertCircle, TrendingDown } from 'lucide-react';

export const RunwayEstimator = ({ calc, currencySymbol, cashInBank, scenario }) => {
  const monthlyNet = calc.profitability.profit;
  const isProfitable = monthlyNet >= 0;
  const runwayMonths = isProfitable ? Infinity : Math.abs(cashInBank / monthlyNet);
  const totalBurn = calc.costs.total;
  const fundingRaised = scenario?.capital?.fundingRaised || 0;

  const burnBreakdown = [
    { label: 'User Costs', value: calc.costs.free + calc.costs.paid },
    { label: 'Infrastructure', value: calc.costs.infra },
    { label: 'Fixed Costs', value: calc.costs.fixed },
    { label: 'Marketing', value: calc.costs.marketing },
    { label: 'Support + R&D', value: calc.costs.support + calc.costs.rd },
  ].filter(b => b.value > 0);

  return (
    <div className="card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '1rem', margin: 0 }}>Cash Runway</h3>
        <Battery size={20} style={{ color: isProfitable ? '#10b981' : runwayMonths < 6 ? '#ef4444' : '#f59e0b' }} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <Row label="Cash in Bank" value={`${currencySymbol}${cashInBank.toLocaleString()}`} />
        {fundingRaised > 0 && <Row label="Funding Raised" value={`${currencySymbol}${fundingRaised.toLocaleString()}`} color="var(--accent-color)" />}
        <Row label="Monthly Net" value={`${isProfitable ? '+' : ''}${currencySymbol}${Math.round(monthlyNet).toLocaleString()}`} color={isProfitable ? '#10b981' : '#ef4444'} />
        <Row label="Monthly Burn" value={`${currencySymbol}${Math.round(totalBurn).toLocaleString()}`} color="#ef4444" />

        {/* Runway Display */}
        <div style={{ 
          marginTop: '8px',
          padding: '16px', 
          background: isProfitable ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)', 
          borderRadius: '12px',
          textAlign: 'center',
          border: `1px solid ${isProfitable ? '#10b98125' : '#f59e0b25'}`
        }}>
          <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '4px', letterSpacing: '1px' }}>
            Estimated Runway
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '900', color: isProfitable ? '#10b981' : '#f59e0b' }}>
            {isProfitable ? '∞' : `${runwayMonths.toFixed(1)}`}
            <span style={{ fontSize: '0.85rem', fontWeight: '600', marginLeft: '4px' }}>{isProfitable ? 'Profitable' : 'Months'}</span>
          </div>
        </div>

        {/* Burn Breakdown */}
        {burnBreakdown.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '8px', textTransform: 'uppercase' }}>Burn Breakdown</div>
            {burnBreakdown.map((item, i) => {
              const pct = totalBurn > 0 ? (item.value / totalBurn * 100) : 0;
              return (
                <div key={i} style={{ marginBottom: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '3px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                    <span style={{ fontWeight: '600' }}>{currencySymbol}{Math.round(item.value).toLocaleString()} ({pct.toFixed(0)}%)</span>
                  </div>
                  <div style={{ height: '3px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: '#ef4444', borderRadius: '2px', opacity: 0.6 }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!isProfitable && runwayMonths < 6 && (
          <div style={{ display: 'flex', gap: '8px', padding: '10px', background: 'rgba(239, 68, 68, 0.08)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.15)' }}>
            <AlertCircle size={14} style={{ color: '#ef4444', flexShrink: 0, marginTop: '1px' }} />
            <p style={{ fontSize: '0.7rem', color: '#ef4444', margin: 0, lineHeight: '1.4' }}>Critical: Less than 6 months runway. Reduce burn or raise funds immediately.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Row = ({ label, value, color }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
    <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
    <span style={{ color: color || 'white', fontWeight: '700' }}>{value}</span>
  </div>
);
