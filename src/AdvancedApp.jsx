import React, { useState } from 'react';
import { Target, AlertTriangle } from 'lucide-react';
import { useScenarios } from './store/useScenarios';
import { Sidebar } from './components/Sidebar';
import { DashboardCards } from './components/DashboardCards';
import { FunnelView } from './components/FunnelView';
import { RunwayEstimator } from './components/RunwayEstimator';
import { FragilitySimulator } from './components/FragilitySimulator';
import { ScenarioComparison } from './components/ScenarioComparison';
import { RevenueBreakdown } from './components/RevenueBreakdown';
import { TimelineChart } from './components/TimelineChart';
import { calculateEconomics } from './utils/calculations';
import { CURRENCIES, getCurrencyByCode, formatMoney } from './utils/currencies';

const AdvancedApp = ({ onBack, v1Data }) => {
  const [currencyCode, setCurrencyCode] = useState(() => v1Data?.currencyCode || v1Data?.currency?.code || 'USD');
  const currency = getCurrencyByCode(currencyCode);

  const {
    scenarios,
    activeId,
    setActiveId,
    activeScenario,
    updateScenario,
    cloneScenario,
    deleteScenario,
    saveAsBaseline,
    resetToBaseline,
    importV1Data,
    addPresetScenario,
    replaceAllScenarios,
    presets,
  } = useScenarios(v1Data);

  if (!activeScenario || !activeScenario.metrics || !activeScenario.revenueModel) {
    const handleReset = () => {
      localStorage.removeItem('profitlytics_v2_clean_scenarios');
      window.location.reload();
    };
    return (
      <div className="v2-error-state">
        <p>Scenario data is missing or unreadable.</p>
        <div className="seo-cta-row">
          <button type="button" onClick={onBack} className="seo-btn-secondary">
            Return to Simple Mode
          </button>
          <button type="button" onClick={handleReset} className="seo-btn-primary">
            Reset V2 Scenarios
          </button>
        </div>
      </div>
    );
  }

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
        onResetToBaseline={resetToBaseline}
        onBack={onBack}
        onImportV1={importV1Data}
        onAddPreset={addPresetScenario}
        onReplaceAll={replaceAllScenarios}
        presets={presets}
        currencySymbol={currency.symbol}
      />

      <main className="main-content">
        <div className="v2-top-bar">
          <div>
            <h1 className="v2-main-title">{activeScenario.name}</h1>
            <p className="field-hint">
              Display symbol only. Changes are saved locally in browser storage and do not overwrite V1 automatically.
            </p>
          </div>
          <div className="v2-currency-pick">
            <label htmlFor="v2-currency" className="sr-only">Workspace currency</label>
            <select id="v2-currency" value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeCalc.totalConvWarning && (
          <div className="inline-warning" role="alert">
            <AlertTriangle size={15} aria-hidden="true" />
            <span>Combined plan conversion exceeds 100%. Review your tier conversion rates.</span>
          </div>
        )}

        <DashboardCards calc={activeCalc} currencySymbol={currency.symbol} />

        {activeCalc.targetGoal && (
          <div className={`card goal-strip ${!activeCalc.targetGoal.possible ? 'card-accent-neg' : activeCalc.targetGoal.alreadyMet || activeCalc.profitability.profit >= activeCalc.targetGoal.targetProfit ? 'card-accent-pos' : 'card-accent-info'}`}>
            <div className="goal-block">
              <div className="panel-heading-row">
                <Target
                  size={16}
                  className={!activeCalc.targetGoal.possible ? 'text-error' : activeCalc.targetGoal.alreadyMet || activeCalc.profitability.profit >= activeCalc.targetGoal.targetProfit ? 'text-success' : 'accent-icon'}
                  aria-hidden="true"
                />
                <h2 className="panel-heading">Target Profit: {formatMoney(activeCalc.targetGoal.targetProfit, currency.symbol)}/mo</h2>
                <span className={`status-tag ${!activeCalc.targetGoal.possible ? 'neg' : activeCalc.targetGoal.alreadyMet || activeCalc.profitability.profit >= activeCalc.targetGoal.targetProfit ? 'pos' : 'warn'}`}>
                  {!activeCalc.targetGoal.possible ? 'Unreachable' : activeCalc.targetGoal.alreadyMet || activeCalc.profitability.profit >= activeCalc.targetGoal.targetProfit ? 'Hit' : 'In progress'}
                </span>
              </div>
              <p className="goal-text tabular-nums">
                {activeCalc.targetGoal.alreadyMet
                  ? 'Current non-subscription revenue already covers this target.'
                  : !activeCalc.targetGoal.possible
                    ? 'Unreachable within the current audience size or margin structure.'
                    : `Requires ${activeCalc.targetGoal.users.toLocaleString()} paid users (${activeCalc.targetGoal.conversion.toFixed(2)}% of total audience).`}
              </p>
            </div>
          </div>
        )}

        <TimelineChart scenario={activeScenario} currencyCode={currency.code} currencySymbol={currency.symbol} />

        <div className="v2-two-col">
          <FunnelView calc={activeCalc} scenario={activeScenario} currencySymbol={currency.symbol} />
          <RunwayEstimator calc={activeCalc} currencySymbol={currency.symbol} scenario={activeScenario} />
        </div>

        <RevenueBreakdown calc={activeCalc} currencySymbol={currency.symbol} />

        <div className="v2-two-col">
          <FragilitySimulator scenario={activeScenario} baseCalc={activeCalc} currencySymbol={currency.symbol} />
          <HealthScore calc={activeCalc} />
        </div>

        <ScenarioComparison scenarios={scenarios} currencySymbol={currency.symbol} />
      </main>
    </div>
  );
};

const HealthScore = ({ calc }) => {
  const ltvCac = calc.saas.ltvCacRatio ?? 0;
  const paybackVal = calc.saas.paybackPeriod === Infinity ? 0 : Math.max(0, 24 - calc.saas.paybackPeriod);
  const scores = [
    { label: 'LTV / CAC Ratio', value: ltvCac, display: calc.saas.ltvCacRatio === null ? 'Add spend' : `${ltvCac.toFixed(1)}x`, target: 3, max: 10 },
    { label: 'Quick Ratio', value: Math.min(calc.saas.quickRatio, 10), display: calc.saas.quickRatio >= 100 ? 'High' : calc.saas.quickRatio.toFixed(1), target: 4, max: 10 },
    { label: 'NRR (Net Retention)', value: calc.saas.nrr, display: `${calc.saas.nrr.toFixed(0)}%`, target: 100, max: 150 },
    { label: 'Gross Margin', value: Math.max(0, calc.profitability.grossMargin), display: `${calc.profitability.grossMargin.toFixed(1)}%`, target: 70, max: 100 },
    { label: 'CAC Payback Period', value: paybackVal, display: calc.saas.paybackPeriod === Infinity ? 'Unreach.' : `${calc.saas.paybackPeriod.toFixed(1)} mo`, target: 12, max: 24 },
  ];

  const overallScore = scores.reduce((sum, s) => sum + Math.min(1, s.value / s.target) * 20, 0);
  const grade = overallScore >= 90 ? 'A+' : overallScore >= 80 ? 'A' : overallScore >= 70 ? 'B+' : overallScore >= 60 ? 'B' : overallScore >= 50 ? 'C' : 'D';
  const gradeColor = overallScore >= 70 ? '#34d399' : overallScore >= 50 ? '#fbbf24' : '#f87171';
  const gradeTone = overallScore >= 70 ? 'card-accent-pos' : overallScore >= 50 ? 'card-accent-warn' : 'card-accent-neg';

  return (
    <section className={`card v2-panel ${gradeTone}`}>
      <div className="v2-panel-header">
        <h3 className="v2-panel-title">Planning Health Scorecard</h3>
        <span className="field-hint">Indicative targets</span>
      </div>
      <div className="health-summary tabular-nums">
        <span className="health-grade" style={{ color: gradeColor }}>{grade}</span>
        <span className="field-hint">{Math.round(overallScore)}/100 against standard planning thresholds</span>
      </div>
      <div className="burn-bars tabular-nums">
        {scores.map((s) => {
          const pct = Math.min(100, Math.max(2, (s.value / s.max) * 100));
          const ratio = s.target > 0 ? s.value / s.target : 0;
          const statusCls = ratio >= 1 ? 'text-success' : ratio >= 0.6 ? 'text-warning' : 'text-error';
          const barColor = ratio >= 1 ? '#10b981' : ratio >= 0.6 ? '#f59e0b' : '#ef4444';
          return (
            <div key={s.label} className="burn-bar-item">
              <div className="burn-bar-label">
                <span>{s.label}</span>
                <strong className={statusCls}>{s.display}</strong>
              </div>
              <div className="burn-track">
                <div className="burn-fill" style={{ width: `${pct}%`, background: barColor }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default AdvancedApp;
