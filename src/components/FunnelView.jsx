import React from 'react';
import { TrendingUp, TrendingDown, UserPlus, UserMinus } from 'lucide-react';

export const FunnelView = ({ calc, scenario, currencySymbol }) => {
  const churnRate = scenario?.metrics?.monthlyChurn || 0;
  const growthRate = scenario?.metrics?.monthlyGrowthRate || 0;

  const funnelSteps = [
    { label: 'Total Audience', value: calc.users.total, color: 'rgba(99, 102, 241, 0.08)', borderColor: 'rgba(99, 102, 241, 0.2)', width: '100%' },
    { label: 'Free Users', value: calc.users.free, color: 'rgba(245, 158, 11, 0.08)', borderColor: 'rgba(245, 158, 11, 0.2)', width: '85%' },
    { label: 'Paid Customers', value: calc.users.paid, color: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.3)', width: '65%' },
  ];

  return (
    <div className="card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '20px' }}>User Acquisition Pipeline</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {funnelSteps.map((step, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <div style={{ 
              width: step.width, 
              background: step.color, 
              padding: '14px 16px', 
              borderRadius: '10px', 
              border: `1px solid ${step.borderColor}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              transition: 'all 0.3s ease'
            }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>{step.label}</span>
              <span style={{ fontWeight: '800', fontSize: '1rem' }}>{step.value.toLocaleString()}</span>
            </div>
            {i < funnelSteps.length - 1 && (
              <div style={{ width: '2px', height: '8px', background: 'var(--glass-border)' }}></div>
            )}
          </div>
        ))}
      </div>

      {/* Key Rates */}
      <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
        <Pill label="Conversion" value={`${(calc.users.paid / calc.users.total * 100).toFixed(1)}%`} color="#6366f1" />
        <Pill label="Churn" value={`${churnRate}%`} color="#ef4444" />
        <Pill label="Growth" value={`${growthRate}%`} color="#10b981" />
        <Pill label="ARPU" value={`${currencySymbol}${Math.round(calc.saas.arpu)}`} color="#f59e0b" />
      </div>

      {/* Monthly Movement */}
      <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <UserPlus size={16} style={{ color: '#10b981' }} />
          <div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>New Users/mo</div>
            <div style={{ fontWeight: '800', color: '#10b981' }}>+{calc.users.newMonthly.toLocaleString()}</div>
          </div>
        </div>
        <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.06)', border: '1px solid rgba(239, 68, 68, 0.15)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <UserMinus size={16} style={{ color: '#ef4444' }} />
          <div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Churned/mo</div>
            <div style={{ fontWeight: '800', color: '#ef4444' }}>-{calc.users.churnedMonthly.toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Pill = ({ label, value, color }) => (
  <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', textAlign: 'center' }}>
    <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>{label}</div>
    <div style={{ fontSize: '0.95rem', fontWeight: '800', color }}>{value}</div>
  </div>
);
