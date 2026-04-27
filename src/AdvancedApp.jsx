import React, { useState } from 'react';
import { useScenarios } from './store/useScenarios';
import { Sidebar } from './components/Sidebar';
import { DashboardCards } from './components/DashboardCards';
import { FunnelView } from './components/FunnelView';
import { RunwayEstimator } from './components/RunwayEstimator';
import { FragilitySimulator } from './components/FragilitySimulator';
import { ScenarioComparison } from './components/ScenarioComparison';
import { calculateEconomics } from './utils/calculations';

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'INR', symbol: '₹' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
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
              style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white', borderRadius: '6px', outline: 'none' }}
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code} style={{ background: '#0b0e14' }}>{c.code} ({c.symbol})</option>
              ))}
            </select>
          </div>

          <DashboardCards calc={activeCalc} currencySymbol={currency.symbol} />
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <FunnelView calc={activeCalc} currencySymbol={currency.symbol} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <RunwayEstimator calc={activeCalc} currencySymbol={currency.symbol} cashInBank={activeScenario.capital.cashInBank} />
              <FragilitySimulator scenario={activeScenario} baseCalc={activeCalc} currencySymbol={currency.symbol} />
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

export default AdvancedApp;
