import React, { useState } from 'react';
import { useScenarios } from './store/useScenarios';
import { Sidebar } from './components/Sidebar';
import { DashboardCards } from './components/DashboardCards';
import { FunnelView } from './components/FunnelView';
import { RunwayEstimator } from './components/RunwayEstimator';
import { FragilitySimulator } from './components/FragilitySimulator';
import { ScenarioComparison } from './components/ScenarioComparison';
import { RevenueBreakdown } from './components/RevenueBreakdown';
import { calculateEconomics } from './utils/calculations';

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'INR', symbol: '₹' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'AUD', symbol: 'A$' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'JPY', symbol: '¥' },
  { code: 'SGD', symbol: 'S$' },
];

const AdvancedApp = ({ onBack }) => {
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  
  const {
    scenarios,
    activeId,
    setActiveId,
    activeScenario,
    baselineScenario,
    updateScenario,
    cloneScenario,
    deleteScenario,
    saveAsBaseline
  } = useScenarios();

  if (!activeScenario || !activeScenario.metrics || !activeScenario.revenueModel) {
    const handleReset = () => {
      localStorage.removeItem('profitlytics_v2_scenarios');
      window.location.reload();
    };

    return (
      <div style={{ color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '20px', textAlign: 'center', padding: '20px' }}>
        <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>Scenario data is missing or corrupted.</p>
        <div style={{ display: 'flex', gap: '15px' }}>
          <button onClick={onBack} className="mode-btn" style={{ padding: '10px 20px' }}>Return to Simple Mode</button>
          <button onClick={handleReset} className="mode-btn" style={{ padding: '10px 20px', background: 'var(--error-color)', color: 'white' }}>Reset Advanced Data</button>
        </div>
      </div>
    );
  }

  try {
    const activeCalc = calculateEconomics(activeScenario);

    return (
      <div className="dashboard">
        <Sidebar 
          scenarios={scenarios}
          activeId={activeId}
          setActiveId={setActiveId}
          activeScenario={activeScenario}
          updateScenario={updateScenario}
          cloneScenario={cloneScenario}
          deleteScenario={deleteScenario}
          saveAsBaseline={saveAsBaseline}
          onBack={onBack}
        />
        
        <main className="main-content" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '-10px' }}>
            <select 
              value={currency.code}
              onChange={(e) => setCurrency(CURRENCIES.find(c => c.code === e.target.value) || CURRENCIES[0])}
              style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white', borderRadius: '6px', outline: 'none', cursor: 'pointer' }}
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code} style={{ background: '#0b0e14' }}>{c.code} ({c.symbol})</option>
              ))}
            </select>
          </div>

          <DashboardCards calc={activeCalc} currencySymbol={currency.symbol} />
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <FunnelView calc={activeCalc} scenario={activeScenario} currencySymbol={currency.symbol} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <RunwayEstimator calc={activeCalc} currencySymbol={currency.symbol} cashInBank={activeScenario.capital.cashInBank} scenario={activeScenario} />
            </div>
          </div>

          <RevenueBreakdown calc={activeCalc} currencySymbol={currency.symbol} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <FragilitySimulator scenario={activeScenario} baseCalc={activeCalc} currencySymbol={currency.symbol} />
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '16px' }}>SaaS Health Score</h3>
              <HealthScore calc={activeCalc} currencySymbol={currency.symbol} />
            </div>
          </div>

          <ScenarioComparison scenarios={scenarios} currencySymbol={currency.symbol} />
        </main>
      </div>
    );
  } catch (error) {
    console.error("AdvancedApp render error:", error);
    return (
      <div style={{ color: 'white', padding: '40px', textAlign: 'center' }}>
        <h2>Something went wrong in Version 2.</h2>
        <p>{error.message}</p>
        <button onClick={onBack} className="mode-btn" style={{ marginTop: '20px' }}>Return to Simple Mode</button>
      </div>
    );
  }
};

// SaaS Health Score — composite scoring system
const HealthScore = ({ calc }) => {
  const scores = [
    { label: 'LTV/CAC', value: calc.saas.ltvCacRatio, target: 3, max: 10, unit: 'x' },
    { label: 'Quick Ratio', value: Math.min(calc.saas.quickRatio, 10), target: 4, max: 10, unit: '' },
    { label: 'NRR', value: calc.saas.nrr, target: 100, max: 150, unit: '%' },
    { label: 'Gross Margin', value: calc.profitability.grossMargin, target: 70, max: 100, unit: '%' },
    { label: 'Payback', value: calc.saas.paybackPeriod === Infinity ? 0 : Math.max(0, 24 - calc.saas.paybackPeriod), target: 12, max: 24, unit: 'mo' },
  ];

  const overallScore = scores.reduce((sum, s) => {
    const normalized = Math.min(1, s.value / s.target);
    return sum + normalized * 20; // each metric is 20 points
  }, 0);

  const grade = overallScore >= 90 ? 'A+' : overallScore >= 80 ? 'A' : overallScore >= 70 ? 'B+' : overallScore >= 60 ? 'B' : overallScore >= 50 ? 'C' : 'D';
  const gradeColor = overallScore >= 70 ? '#10b981' : overallScore >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{ fontSize: '3rem', fontWeight: '900', color: gradeColor }}>{grade}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{Math.round(overallScore)}/100 Overall Score</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {scores.map((s, i) => {
          const pct = Math.min(100, (s.value / s.max) * 100);
          const isGood = s.value >= s.target;
          return (
            <div key={i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '3px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
                <span style={{ fontWeight: '700', color: isGood ? '#10b981' : '#f59e0b' }}>
                  {s.label === 'Payback' ? `${calc.saas.paybackPeriod === Infinity ? '∞' : calc.saas.paybackPeriod.toFixed(1)}mo` : `${typeof s.value === 'number' ? s.value.toFixed(1) : s.value}${s.unit}`}
                </span>
              </div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px' }}>
                <div style={{ 
                  width: `${Math.max(2, pct)}%`, 
                  height: '100%', 
                  background: isGood ? '#10b981' : '#f59e0b', 
                  borderRadius: '2px',
                  transition: 'width 0.5s ease'
                }}></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdvancedApp;
