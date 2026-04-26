import React from 'react';
import { Battery, AlertCircle } from 'lucide-react';

export const RunwayEstimator = ({ calc, currencySymbol, cashInBank }) => {
  const monthlyNet = calc.profitability.profit;
  const isProfitable = monthlyNet >= 0;
  const runwayMonths = isProfitable ? Infinity : Math.abs(cashInBank / monthlyNet);

  return (
    <div className="card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1rem', margin: 0 }}>Cash Runway</h3>
        <Battery size={20} style={{ color: isProfitable ? '#10b981' : '#f59e0b' }} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <span>Cash in Bank</span>
          <span style={{ color: 'white', fontWeight: '700' }}>{currencySymbol}{cashInBank.toLocaleString()}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <span>Monthly Net</span>
          <span style={{ color: isProfitable ? '#10b981' : '#ef4444', fontWeight: '700' }}>
            {isProfitable ? '+' : ''}{currencySymbol}{Math.round(monthlyNet).toLocaleString()}
          </span>
        </div>

        <div style={{ 
          marginTop: '10px',
          padding: '20px', 
          background: isProfitable ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
          borderRadius: '12px',
          textAlign: 'center',
          border: `1px solid ${isProfitable ? '#10b98133' : '#f59e0b33'}`
        }}>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '5px' }}>
            Estimated Runway
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '900', color: isProfitable ? '#10b981' : '#f59e0b' }}>
            {isProfitable ? '∞' : `${runwayMonths.toFixed(1)}`}
            <span style={{ fontSize: '1rem', fontWeight: '600', marginLeft: '5px' }}>{isProfitable ? 'Default Profitable' : 'Months'}</span>
          </div>
        </div>

        {!isProfitable && runwayMonths < 6 && (
          <div style={{ display: 'flex', gap: '10px', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <AlertCircle size={16} style={{ color: '#ef4444', flexShrink: 0 }} />
            <p style={{ fontSize: '0.75rem', color: '#ef4444', margin: 0 }}>Critical: Less than 6 months runway. Reduce burn or improve conversion immediately.</p>
          </div>
        )}
      </div>
    </div>
  );
};
