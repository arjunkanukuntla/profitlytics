import React from 'react';

export const RevenueBreakdown = ({ calc, currencySymbol }) => {
  const bars = [
    { label: 'Gross Revenue', value: calc.revenue.gross, color: '#6366f1' },
    { label: 'Platform Fees', value: -calc.revenue.fees, color: '#f59e0b' },
    { label: 'User Costs', value: -(calc.costs.free + calc.costs.paid), color: '#ef4444' },
    { label: 'Infrastructure', value: -calc.costs.infra, color: '#ef4444' },
    { label: 'Fixed Costs', value: -calc.costs.fixed, color: '#ef4444' },
    { label: 'Marketing', value: -calc.costs.marketing, color: '#f59e0b' },
    { label: 'Support + R&D', value: -(calc.costs.support + calc.costs.rd), color: '#f59e0b' },
  ].filter(b => b.value !== 0);

  const maxValue = Math.max(...bars.map(b => Math.abs(b.value)), 1);

  // MRR breakdown
  const mrrParts = [
    { label: 'Base MRR', value: calc.revenue.mrr, color: '#6366f1' },
    { label: 'Expansion MRR', value: calc.revenue.expansionMrr, color: '#10b981' },
    { label: 'Churned MRR', value: -calc.revenue.churnedMrr, color: '#ef4444' },
    { label: 'Net New MRR', value: calc.revenue.netNewMrr, color: calc.revenue.netNewMrr >= 0 ? '#10b981' : '#ef4444' },
  ];

  return (
    <div className="card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '20px' }}>Revenue & Cost Waterfall</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {bars.map((bar, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', width: '100px', textAlign: 'right', flexShrink: 0 }}>{bar.label}</span>
            <div style={{ flex: 1, height: '24px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
              <div style={{ 
                width: `${Math.abs(bar.value) / maxValue * 100}%`, 
                height: '100%', 
                background: bar.color, 
                opacity: 0.7,
                borderRadius: '4px',
                transition: 'width 0.5s ease',
                minWidth: '2px'
              }}></div>
            </div>
            <span style={{ 
              fontSize: '0.8rem', 
              fontWeight: '700', 
              color: bar.value >= 0 ? '#10b981' : '#ef4444', 
              width: '90px', 
              textAlign: 'right',
              flexShrink: 0
            }}>
              {bar.value >= 0 ? '+' : ''}{currencySymbol}{Math.round(bar.value).toLocaleString()}
            </span>
          </div>
        ))}
        
        {/* Net Result */}
        <div style={{ borderTop: '1px solid var(--glass-border)', marginTop: '5px', paddingTop: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: '800', width: '100px', textAlign: 'right', flexShrink: 0 }}>Net Profit</span>
          <div style={{ flex: 1 }}></div>
          <span style={{ 
            fontSize: '1.1rem', 
            fontWeight: '900', 
            color: calc.profitability.profit >= 0 ? '#10b981' : '#ef4444',
            width: '90px',
            textAlign: 'right',
            flexShrink: 0
          }}>
            {currencySymbol}{Math.round(calc.profitability.profit).toLocaleString()}
          </span>
        </div>
      </div>

      {/* MRR Movement */}
      <div style={{ marginTop: '24px', borderTop: '1px solid var(--glass-border)', paddingTop: '16px' }}>
        <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '12px', letterSpacing: '0.5px' }}>MRR Movement</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          {mrrParts.map((part, i) => (
            <div key={i} style={{ padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{part.label}</div>
              <div style={{ fontSize: '0.9rem', fontWeight: '800', color: part.color }}>
                {part.value >= 0 ? '+' : ''}{currencySymbol}{Math.round(part.value).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
