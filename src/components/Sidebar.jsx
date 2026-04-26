import React from 'react';
import { 
  Plus, 
  Trash2, 
  Lock, 
  Copy, 
  ChevronRight,
  TrendingUp,
  DollarSign,
  Users,
  Box,
  ArrowLeft
} from 'lucide-react';

export const Sidebar = ({ 
  scenarios, 
  activeId, 
  setActiveId, 
  activeScenario, 
  updateScenario,
  cloneScenario,
  deleteScenario,
  saveAsBaseline,
  onBack
}) => {
  return (
    <aside className="card inputs-sidebar" style={{ maxHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <TrendingUp className="text-secondary" size={24} />
          <h1 style={{ margin: 0, fontSize: '1.2rem' }}>Profitlytics V2</h1>
        </div>
        <button 
          onClick={onBack}
          className="mode-btn"
          style={{ padding: '6px 10px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(255,255,255,0.05)' }}
        >
          <ArrowLeft size={12} /> Simple Mode
        </button>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h3 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Scenarios</h3>
          <button onClick={() => cloneScenario(activeId)} className="mode-btn" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
            <Plus size={12} /> New
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {scenarios.map(s => (
            <div 
              key={s.id}
              onClick={() => setActiveId(s.id)}
              className={`card ${activeId === s.id ? 'active-scenario' : ''}`}
              style={{ 
                padding: '12px', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '10px',
                background: activeId === s.id ? 'rgba(99, 102, 241, 0.1)' : 'rgba(255,255,255,0.02)',
                border: activeId === s.id ? '1px solid var(--accent-color)' : '1px solid var(--glass-border)'
              }}
            >
              <Box size={14} />
              <span style={{ fontSize: '0.85rem', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</span>
              {s.isBaseline && <Lock size={12} className="text-secondary" />}
            </div>
          ))}
        </div>
      </div>

      <div className="input-section" style={{ flex: 1, overflowY: 'auto' }}>
        <h3 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '12px' }}>Edit Scenario</h3>
        
        <div className="input-group">
          <label><Users size={12} /> Total Audience</label>
          <input 
            type="number" 
            value={activeScenario.metrics.totalUsers} 
            onChange={(e) => updateScenario(activeId, { metrics: { ...activeScenario.metrics, totalUsers: parseInt(e.target.value) || 0 } })}
          />
        </div>

        <div className="input-group">
          <label><TrendingUp size={12} /> Conversion Rate (%)</label>
          <input 
            type="number" 
            value={activeScenario.metrics.conversionRate} 
            onChange={(e) => updateScenario(activeId, { metrics: { ...activeScenario.metrics, conversionRate: parseFloat(e.target.value) || 0 } })}
            step="0.1"
          />
        </div>

        <div className="input-group">
          <label><DollarSign size={12} /> Avg Subscription Price</label>
          <input 
            type="number" 
            value={activeScenario.revenueModel.avgTicketSize} 
            onChange={(e) => updateScenario(activeId, { revenueModel: { ...activeScenario.revenueModel, avgTicketSize: parseFloat(e.target.value) || 0 } })}
          />
        </div>

        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button 
            onClick={() => saveAsBaseline(activeId)}
            className="mode-btn" 
            style={{ width: '100%', justifyContent: 'center', gap: '8px', color: 'var(--success-color)' }}
          >
            <Lock size={14} /> Set as Baseline
          </button>
          {!activeScenario.isBaseline && (
            <button 
              onClick={() => deleteScenario(activeId)}
              className="mode-btn" 
              style={{ width: '100%', justifyContent: 'center', gap: '8px', color: 'var(--error-color)' }}
            >
              <Trash2 size={14} /> Delete Scenario
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
