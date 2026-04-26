import React from 'react';

export const FunnelView = ({ calc }) => {
  const funnelSteps = [
    { label: 'Total Audience', value: calc.users.total, color: 'rgba(255,255,255,0.05)', width: '100%' },
    { label: 'Free Users', value: calc.users.free, color: 'rgba(99, 102, 241, 0.1)', width: '90%' },
    { label: 'Paid Customers', value: calc.users.paid, color: 'rgba(16, 185, 129, 0.2)', width: '70%' },
  ];

  return (
    <div className="card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '20px' }}>User Acquisition Pipeline</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {funnelSteps.map((step, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
            <div style={{ 
              width: step.width, 
              background: step.color, 
              padding: '15px', 
              borderRadius: '8px', 
              border: '1px solid var(--glass-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>{step.label}</span>
              <span style={{ fontWeight: '800' }}>{step.value.toLocaleString()}</span>
            </div>
            {i < funnelSteps.length - 1 && (
              <div style={{ width: '2px', height: '10px', background: 'var(--glass-border)' }}></div>
            )}
          </div>
        ))}
      </div>
      <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="card" style={{ padding: '15px', background: 'rgba(255,255,255,0.02)', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Conversion</div>
          <div style={{ fontSize: '1.2rem', fontWeight: '800' }}>{(calc.users.paid / calc.users.total * 100).toFixed(1)}%</div>
        </div>
        <div className="card" style={{ padding: '15px', background: 'rgba(255,255,255,0.02)', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Churn</div>
          <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--error-color)' }}>{calc.saas.ltv > 0 ? '5.0%' : '0%'}</div>
        </div>
      </div>
    </div>
  );
};
