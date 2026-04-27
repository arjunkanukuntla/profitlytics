import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Lock, 
  TrendingUp,
  DollarSign,
  Users,
  Box,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Settings,
  Briefcase,
  PiggyBank
} from 'lucide-react';

const Section = ({ title, icon: Icon, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '15px', marginTop: '15px' }}>
      <div 
        onClick={() => setOpen(!open)} 
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', marginBottom: open ? '12px' : '0' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: open ? 'white' : 'var(--text-secondary)' }}>
          <Icon size={13} />
          {title}
        </div>
        {open ? <ChevronUp size={14} color="var(--text-secondary)" /> : <ChevronDown size={14} color="var(--text-secondary)" />}
      </div>
      {open && <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>{children}</div>}
    </div>
  );
};

const Field = ({ label, value, onChange, step, suffix, min }) => (
  <div className="input-group" style={{ marginBottom: '0' }}>
    <label style={{ fontSize: '0.72rem', marginBottom: '4px' }}>{label}{suffix && <span style={{ color: 'var(--text-secondary)', fontWeight: '400' }}> ({suffix})</span>}</label>
    <input 
      type="number" 
      min={min || 0}
      value={value} 
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)} 
      step={step || 1}
      style={{ padding: '8px 10px', fontSize: '0.85rem' }}
    />
  </div>
);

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
  const m = activeScenario.metrics;
  const r = activeScenario.revenueModel;
  const c = activeScenario.costs;
  const cap = activeScenario.capital;

  const setMetric = (field, val) => updateScenario(activeId, { metrics: { ...m, [field]: val } });
  const setRevenue = (field, val) => updateScenario(activeId, { revenueModel: { ...r, [field]: val } });
  const setCost = (field, val) => updateScenario(activeId, { costs: { ...c, [field]: val } });
  const setCapital = (field, val) => updateScenario(activeId, { capital: { ...cap, [field]: val } });

  return (
    <aside className="card inputs-sidebar" style={{ maxHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <TrendingUp className="text-secondary" size={22} />
          <h1 style={{ margin: 0, fontSize: '1.1rem' }}>Profitlytics V2</h1>
        </div>
        <button 
          onClick={onBack}
          className="mode-btn"
          style={{ padding: '5px 8px', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.05)' }}
        >
          <ArrowLeft size={11} /> Simple
        </button>
      </div>

      {/* Scenario Switcher */}
      <div style={{ marginBottom: '15px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h3 style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-secondary)', margin: 0 }}>Scenarios</h3>
          <button onClick={() => cloneScenario(activeId)} className="mode-btn" style={{ padding: '3px 7px', fontSize: '0.65rem' }}>
            <Plus size={11} /> New
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {scenarios.map(s => (
            <div 
              key={s.id}
              onClick={() => setActiveId(s.id)}
              style={{ 
                padding: '8px 10px', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                background: activeId === s.id ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255,255,255,0.02)',
                border: activeId === s.id ? '1px solid var(--accent-color)' : '1px solid transparent'
              }}
            >
              <Box size={12} />
              <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</span>
              {s.isBaseline && <Lock size={10} className="text-secondary" />}
            </div>
          ))}
        </div>
      </div>

      {/* Scrollable Input Sections */}
      <div style={{ flex: 1, overflowY: 'auto', paddingRight: '5px' }}>

        <Section title="Audience & Growth" icon={Users} defaultOpen={true}>
          <Field label="Total Users" value={m.totalUsers} onChange={(v) => setMetric('totalUsers', v)} />
          <Field label="Monthly Growth" value={m.monthlyGrowthRate} onChange={(v) => setMetric('monthlyGrowthRate', v)} suffix="%" step={0.5} />
          <Field label="Monthly Churn" value={m.monthlyChurn} onChange={(v) => setMetric('monthlyChurn', v)} suffix="%" step={0.5} />
          <Field label="Expansion Rate" value={m.expansionRate} onChange={(v) => setMetric('expansionRate', v)} suffix="%" step={0.5} />
        </Section>

        <Section title="Pricing & Revenue" icon={DollarSign} defaultOpen={true}>
          <div style={{ marginBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: '600' }}>PLANS</span>
              <button 
                onClick={() => {
                  const newPlans = [...(r.plans || [])];
                  const newId = newPlans.length > 0 ? Math.max(...newPlans.map(p => p.id)) + 1 : 1;
                  newPlans.push({ id: newId, name: `Subscription ${newId}`, price: 29, conversionRate: 1 });
                  setRevenue('plans', newPlans);
                }}
                className="mode-btn" 
                style={{ padding: '2px 6px', fontSize: '0.65rem' }}
              >
                <Plus size={10} style={{ marginRight: '2px' }} /> Add
              </button>
            </div>
            
            {(r.plans || []).map((plan, index) => (
              <div key={plan.id} style={{ background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '6px', marginBottom: '8px', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <input 
                    type="text" 
                    value={plan.name}
                    onChange={(e) => {
                      const newPlans = [...r.plans];
                      newPlans[index].name = e.target.value;
                      setRevenue('plans', newPlans);
                    }}
                    style={{ fontSize: '0.75rem', padding: '4px', background: 'transparent', border: '1px solid transparent', borderBottom: '1px solid var(--glass-border)', color: 'white', width: '120px' }}
                  />
                  {(r.plans || []).length > 1 && (
                    <button 
                      onClick={() => {
                        const newPlans = r.plans.filter(p => p.id !== plan.id);
                        setRevenue('plans', newPlans);
                      }}
                      style={{ background: 'none', border: 'none', color: 'var(--error-color)', cursor: 'pointer', padding: '0 4px' }}
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div className="input-group" style={{ marginBottom: '0' }}>
                    <label style={{ fontSize: '0.65rem' }}>Price (/mo)</label>
                    <input 
                      type="number" 
                      min="0"
                      value={plan.price}
                      onChange={(e) => {
                        const newPlans = [...r.plans];
                        newPlans[index].price = Math.max(0, parseFloat(e.target.value) || 0);
                        setRevenue('plans', newPlans);
                      }}
                      style={{ padding: '4px 6px', fontSize: '0.75rem' }}
                    />
                  </div>
                  <div className="input-group" style={{ marginBottom: '0' }}>
                    <label style={{ fontSize: '0.65rem' }}>Conv. (%)</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.1"
                      value={plan.conversionRate}
                      onChange={(e) => {
                        const newPlans = [...r.plans];
                        newPlans[index].conversionRate = Math.max(0, parseFloat(e.target.value) || 0);
                        setRevenue('plans', newPlans);
                      }}
                      style={{ padding: '4px 6px', fontSize: '0.75rem' }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Field label="Platform Fee" value={r.platformFee} onChange={(v) => setRevenue('platformFee', v)} suffix="%" step={0.1} />
        </Section>

        <Section title="Costs & Operations" icon={Settings}>
          <Field label="Cost per Free User" value={c.freeUserCost} onChange={(v) => setCost('freeUserCost', v)} suffix="/mo" step={0.01} />
          <Field label="Cost per Paid User" value={c.paidUserCost} onChange={(v) => setCost('paidUserCost', v)} suffix="/mo" step={0.01} />
          <Field label="Infrastructure" value={c.infrastructureCost} onChange={(v) => setCost('infrastructureCost', v)} suffix="/mo" />
          <Field label="Fixed Monthly Costs" value={c.fixedMonthlyCosts} onChange={(v) => setCost('fixedMonthlyCosts', v)} suffix="/mo" />
          <Field label="Marketing Budget" value={c.marketingBudget} onChange={(v) => setCost('marketingBudget', v)} suffix="/mo" />
          <Field label="Customer Support" value={c.customerSupportCost} onChange={(v) => setCost('customerSupportCost', v)} suffix="/mo" />
          <Field label="R&D Budget" value={c.rdBudget} onChange={(v) => setCost('rdBudget', v)} suffix="/mo" />
        </Section>

        <Section title="Capital & Runway" icon={PiggyBank}>
          <Field label="Cash in Bank" value={cap.cashInBank} onChange={(v) => setCapital('cashInBank', v)} />
          <Field label="Total Funding Raised" value={cap.fundingRaised} onChange={(v) => setCapital('fundingRaised', v)} />
        </Section>

        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '15px' }}>
          <button 
            onClick={() => saveAsBaseline(activeId)}
            className="mode-btn" 
            style={{ width: '100%', justifyContent: 'center', gap: '6px', color: 'var(--success-color)', padding: '8px' }}
          >
            <Lock size={12} /> Set as Baseline
          </button>
          {!activeScenario.isBaseline && (
            <button 
              onClick={() => deleteScenario(activeId)}
              className="mode-btn" 
              style={{ width: '100%', justifyContent: 'center', gap: '6px', color: 'var(--error-color)', padding: '8px' }}
            >
              <Trash2 size={12} /> Delete Scenario
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
