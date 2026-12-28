import React, { useState, useRef } from 'react';
import {
  Plus,
  Trash2,
  Lock,
  TrendingUp,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Check,
  Download,
  Upload,
} from 'lucide-react';
import { downloadFile } from '../utils/shareState';
import { ProfitlyticsLogo } from './ProfitlyticsLogo';

const Section = ({ id, title, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="calc-section">
      <button
        type="button"
        className="calc-section-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="calc-section-title">{title}</span>
        {open ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
      </button>
      {open && (
        <div id={id} className="calc-section-body">
          {children}
        </div>
      )}
    </div>
  );
};

const Field = ({ id, label, value, onChange, step = 1, suffix, min = 0, presets }) => (
  <div className="input-group">
    <label htmlFor={id}>
      {label}
      {suffix ? ` (${suffix})` : ''}
    </label>
    <input
      id={id}
      type="number"
      min={min}
      step={step}
      value={value}
      onChange={(e) => onChange(Math.max(min, parseFloat(e.target.value) || 0))}
    />
    {presets && presets.length > 0 && (
      <div className="preset-row">
        {presets.map((p) => {
          const active = value === p.value;
          return (
            <button
              key={p.label}
              type="button"
              className={`preset-chip ${active ? 'active' : ''}`}
              aria-pressed={active}
              onClick={() => onChange(p.value)}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    )}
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
  onResetToBaseline,
  onBack,
  onImportV1,
  onAddPreset,
  onReplaceAll,
  presets = [],
  currencySymbol,
}) => {
  const [showPresetMenu, setShowPresetMenu] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const importRef = useRef(null);

  const m = activeScenario.metrics;
  const r = activeScenario.revenueModel;
  const c = activeScenario.costs;
  const cap = activeScenario.capital || {};
  const ad = activeScenario.adModel || { enabled: false, adEligiblePct: 100, impressionsPerUser: 20, rpm: 0, fillRatePct: 85, sponsorshipMonthly: 0 };

  const setMetric = (field, val) => updateScenario(activeId, { metrics: { [field]: val } });
  const setRevenue = (field, val) => updateScenario(activeId, { revenueModel: { [field]: val } });
  const setCost = (field, val) => updateScenario(activeId, { costs: { [field]: val } });
  const setCapital = (field, val) => updateScenario(activeId, { capital: { [field]: val } });
  const setAd = (field, val) => updateScenario(activeId, { adModel: { [field]: val } });

  const updatePlan = (planId, patch) => {
    const nextPlans = (r.plans || []).map((p) => (p.id === planId ? { ...p, ...patch } : p));
    setRevenue('plans', nextPlans);
  };

  const addPlan = () => {
    const current = r.plans || [];
    const newId = current.length > 0 ? Math.max(...current.map((p) => Number(p.id) || 0)) + 1 : 1;
    setRevenue('plans', [
      ...current,
      { id: newId, name: `Tier ${newId}`, price: 29, conversionRate: 1, paidUserCost: c.paidUserCost || 0 },
    ]);
  };

  const removePlan = (planId) => {
    const current = r.plans || [];
    if (current.length <= 1) return;
    setRevenue('plans', current.filter((p) => p.id !== planId));
  };

  const flashStatus = (msg) => {
    setSyncStatus(msg);
    setTimeout(() => setSyncStatus((prev) => (prev === msg ? '' : prev)), 2600);
  };

  const handleSyncV1 = () => {
    if (onImportV1) {
      const ok = onImportV1(activeId);
      flashStatus(ok ? 'Synced from V1' : 'No saved V1 data found');
    }
  };

  const handleExportJson = () => {
    downloadFile('profitlytics-v2-scenarios.json', JSON.stringify(scenarios, null, 2), 'application/json');
    flashStatus('Scenarios exported');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (onReplaceAll && onReplaceAll(parsed)) {
          flashStatus('Scenarios imported');
        } else {
          flashStatus('Invalid scenario list JSON');
        }
      } catch {
        flashStatus('Could not parse JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <aside className="card inputs-sidebar" aria-label="V2 Studio scenario controls">
      <div className="sidebar-top-row">
        <div className="sidebar-brand-group">
          <ProfitlyticsLogo size={24} title="" />
          <span className="sidebar-brand-title">Profitlytics V2</span>
        </div>
        <button type="button" id="back-to-simple-btn" onClick={onBack} className="tool-chip-btn">
          <ArrowLeft size={13} aria-hidden="true" />
          <span>Simple</span>
        </button>
      </div>

      {/* Scenarios Manager */}
      <div className="v2-scenarios-block">
        <div className="v2-scenarios-head">
          <span className="stat-label">Scenarios</span>
          <div className="v2-inline-actions">
            <button type="button" id="sync-v1-btn" className="preset-chip active" onClick={handleSyncV1} title="Pull current inputs from V1 calculator">
              <RefreshCw size={11} aria-hidden="true" /> Sync V1
            </button>
            <button
              type="button"
              id="preset-menu-btn"
              className="preset-chip"
              aria-expanded={showPresetMenu}
              onClick={() => setShowPresetMenu((v) => !v)}
            >
              Preset
            </button>
            <button
              type="button"
              className="preset-chip"
              aria-label="Clone active scenario"
              onClick={() => cloneScenario(activeId)}
            >
              <Plus size={12} aria-hidden="true" />
            </button>
          </div>
        </div>

        {syncStatus && (
          <div className="toolbar-notice" role="status">
            <Check size={13} aria-hidden="true" />
            <span>{syncStatus}</span>
          </div>
        )}

        {showPresetMenu && (
          <div className="preset-dropdown" role="menu">
            <div className="stat-label">Industry Archetypes (starting assumptions)</div>
            {presets.map((p) => (
              <button
                key={p.key}
                type="button"
                role="menuitem"
                className="preset-option-btn"
                onClick={() => {
                  onAddPreset?.(p.key);
                  setShowPresetMenu(false);
                }}
              >
                <strong>{p.name}</strong>
                <span>{p.description}</span>
              </button>
            ))}
          </div>
        )}

        <div className="scenario-list">
          {scenarios.map((s) => {
            const active = activeId === s.id;
            return (
              <div key={s.id} className={`scenario-row ${active ? 'active' : ''}`}>
                <button
                  type="button"
                  className="scenario-select-btn"
                  aria-current={active ? 'true' : undefined}
                  onClick={() => setActiveId(s.id)}
                >
                  <span className="scenario-name-text">{s.name}</span>
                  {s.isBaseline && <Lock size={11} aria-label="Baseline" />}
                </button>
                {!s.isBaseline && (
                  <button
                    type="button"
                    className="icon-danger-btn"
                    aria-label={`Delete ${s.name}`}
                    onClick={() => deleteScenario(s.id)}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="v2-scenario-meta-actions">
          <button type="button" className="reset-link-btn" onClick={handleExportJson}>
            <Download size={12} aria-hidden="true" /> Export JSON
          </button>
          <button type="button" className="reset-link-btn" onClick={() => importRef.current?.click()}>
            <Upload size={12} aria-hidden="true" /> Import
          </button>
          <input ref={importRef} type="file" accept=".json,application/json" className="sr-only" onChange={handleImportJson} />
          {scenarios.length > 1 && onResetToBaseline && (
            <button type="button" className="reset-link-btn" onClick={onResetToBaseline}>
              Reset list
            </button>
          )}
        </div>
      </div>

      {/* Sections */}
      <Section id="v2-audience" title="Audience & Growth" defaultOpen={true}>
        <div className="input-group">
          <label htmlFor="v2-scenario-name">Scenario Name</label>
          <input
            id="v2-scenario-name"
            type="text"
            value={activeScenario.name}
            onChange={(e) => updateScenario(activeId, { name: e.target.value })}
          />
        </div>
        <Field id="v2-total-users" label="Total Users" value={m.totalUsers} onChange={(v) => setMetric('totalUsers', v)} />
        <div className="input-grid-2">
          <Field
            id="v2-growth"
            label="Growth"
            suffix="%/mo"
            step={0.5}
            value={m.monthlyGrowthRate}
            onChange={(v) => setMetric('monthlyGrowthRate', v)}
            presets={[
              { label: '0%', value: 0 },
              { label: '8%', value: 8 },
              { label: '18%', value: 18 },
            ]}
          />
          <Field
            id="v2-churn"
            label="Churn"
            suffix="%/mo"
            step={0.5}
            value={m.monthlyChurn}
            onChange={(v) => setMetric('monthlyChurn', v)}
            presets={[
              { label: '1.5%', value: 1.5 },
              { label: '4%', value: 4 },
              { label: '7%', value: 7 },
            ]}
          />
        </div>
        <Field
          id="v2-expansion"
          label="Expansion Rate"
          suffix="%/mo"
          step={0.5}
          value={m.expansionRate}
          onChange={(v) => setMetric('expansionRate', v)}
          presets={[
            { label: '0%', value: 0 },
            { label: '2%', value: 2 },
            { label: '5%', value: 5 },
          ]}
        />
      </Section>

      <Section id="v2-pricing" title="Plans, Fees & Tax" defaultOpen={true}>
        <div className="tiers-stack">
          {(r.plans || []).map((plan) => (
            <div key={plan.id} className="tier-row">
              <div className="tier-row-head">
                <label htmlFor={`v2-pname-${plan.id}`} className="sr-only">Plan name</label>
                <input
                  id={`v2-pname-${plan.id}`}
                  type="text"
                  className="tier-name-input"
                  value={plan.name}
                  onChange={(e) => updatePlan(plan.id, { name: e.target.value })}
                />
                {(r.plans || []).length > 1 && (
                  <button
                    type="button"
                    className="icon-danger-btn"
                    aria-label={`Remove ${plan.name}`}
                    onClick={() => removePlan(plan.id)}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                )}
              </div>
              <div className="input-grid-3">
                <div>
                  <label htmlFor={`v2-pprice-${plan.id}`}>Price ({currencySymbol})</label>
                  <input
                    id={`v2-pprice-${plan.id}`}
                    type="number"
                    min="0"
                    value={plan.price}
                    onChange={(e) => updatePlan(plan.id, { price: Math.max(0, parseFloat(e.target.value) || 0) })}
                  />
                </div>
                <div>
                  <label htmlFor={`v2-pconv-${plan.id}`}>Conv %</label>
                  <input
                    id={`v2-pconv-${plan.id}`}
                    type="number"
                    min="0"
                    step="0.1"
                    value={plan.conversionRate}
                    onChange={(e) => updatePlan(plan.id, { conversionRate: Math.max(0, parseFloat(e.target.value) || 0) })}
                  />
                </div>
                <div>
                  <label htmlFor={`v2-pcost-${plan.id}`}>Cost / user ({currencySymbol})</label>
                  <input
                    id={`v2-pcost-${plan.id}`}
                    type="number"
                    min="0"
                    step="0.1"
                    value={plan.paidUserCost ?? c.paidUserCost ?? 0}
                    onChange={(e) => updatePlan(plan.id, { paidUserCost: Math.max(0, parseFloat(e.target.value) || 0) })}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="add-tier-btn" onClick={addPlan}>
          <Plus size={14} aria-hidden="true" /> Add plan
        </button>

        <div className="input-grid-2">
          <Field
            id="v2-fee"
            label="Platform Fee"
            suffix="%"
            step={0.1}
            value={r.platformFee}
            onChange={(v) => setRevenue('platformFee', v)}
            presets={[
              { label: '0%', value: 0 },
              { label: '2.9%', value: 2.9 },
              { label: '15%', value: 15 },
              { label: '30%', value: 30 },
            ]}
          />
          <Field
            id="v2-flat-fee"
            label="Flat Fee / Payment"
            suffix={currencySymbol}
            step={0.05}
            value={r.flatFeePerTxn || 0}
            onChange={(v) => setRevenue('flatFeePerTxn', v)}
          />
        </div>
        <div className="input-grid-2">
          <div className="input-group">
            <label htmlFor="v2-tax-mode">Tax Mode</label>
            <select id="v2-tax-mode" value={r.taxMode || 'exclusive'} onChange={(e) => setRevenue('taxMode', e.target.value)}>
              <option value="exclusive">Exclusive</option>
              <option value="inclusive">Inclusive</option>
            </select>
          </div>
          <Field id="v2-tax-rate" label="Tax Rate" suffix="%" step={0.5} value={r.taxRatePct || 0} onChange={(v) => setRevenue('taxRatePct', Math.min(50, v))} />
        </div>
      </Section>

      <Section id="v2-costs" title="Costs & Free Model">
        <div className="input-group">
          <span className="field-label-text">User Cost Model</span>
          <div className="mode-toggle compact" role="group" aria-label="V2 user cost model">
            <button
              type="button"
              className={`mode-btn ${(c.costModel || 'independent') === 'independent' ? 'active' : ''}`}
              aria-pressed={(c.costModel || 'independent') === 'independent'}
              onClick={() => setCost('costModel', 'independent')}
            >
              Separate
            </button>
            <button
              type="button"
              className={`mode-btn ${c.costModel === 'included' ? 'active' : ''}`}
              aria-pressed={c.costModel === 'included'}
              onClick={() => setCost('costModel', 'included')}
            >
              Base + Paid
            </button>
          </div>
          <p className="field-hint">
            {c.costModel === 'included'
              ? 'Every paid user starts as a free user. Base usage is counted for the entire audience, with paid tier usage added on top.'
              : 'Paid users leave the free pool. Only non-paying users incur baseline free usage; costs are separate.'}
          </p>
        </div>
        <div className="input-grid-2">
          <Field id="v2-free-cost" label="Free User Cost" suffix={`${currencySymbol}/mo`} step={0.05} value={c.freeUserCost} onChange={(v) => setCost('freeUserCost', v)} />
          <Field id="v2-active-free" label="Active Free Users (%)" value={c.activeFreePct ?? 100} onChange={(v) => setCost('activeFreePct', Math.min(100, v))} />
        </div>
        <div className="input-grid-2">
          <Field id="v2-infra" label="Infrastructure" suffix={currencySymbol} value={c.infrastructureCost} onChange={(v) => setCost('infrastructureCost', v)} />
          <Field id="v2-fixed" label="Fixed Costs" suffix={currencySymbol} value={c.fixedMonthlyCosts} onChange={(v) => setCost('fixedMonthlyCosts', v)} />
          <Field id="v2-mkt" label="Marketing" suffix={currencySymbol} value={c.marketingBudget} onChange={(v) => setCost('marketingBudget', v)} />
          <Field id="v2-support" label="Support" suffix={currencySymbol} value={c.customerSupportCost} onChange={(v) => setCost('customerSupportCost', v)} />
        </div>
        <Field id="v2-rd" label="R&D Budget" suffix={`${currencySymbol}/mo`} value={c.rdBudget} onChange={(v) => setCost('rdBudget', v)} />
      </Section>

      <Section id="v2-ads" title="Ad & Sponsorship Revenue">
        <label className="switch-row" htmlFor="v2-ads-on">
          <span>Enable ad revenue on free users</span>
          <input
            id="v2-ads-on"
            type="checkbox"
            className="native-checkbox"
            checked={Boolean(ad.enabled)}
            onChange={(e) => setAd('enabled', e.target.checked)}
          />
        </label>
        {ad.enabled && (
          <>
            <div className="input-grid-2">
              <Field id="v2-ad-elig" label="Ad-eligible %" value={ad.adEligiblePct ?? 100} onChange={(v) => setAd('adEligiblePct', Math.min(100, v))} />
              <Field id="v2-ad-imp" label="Impr. / user / mo" value={ad.impressionsPerUser ?? 20} onChange={(v) => setAd('impressionsPerUser', v)} />
              <Field id="v2-ad-rpm" label="RPM" suffix={currencySymbol} step={0.1} value={ad.rpm ?? 0} onChange={(v) => setAd('rpm', v)} />
              <Field id="v2-ad-fill" label="Fill rate %" value={ad.fillRatePct ?? 85} onChange={(v) => setAd('fillRatePct', Math.min(100, v))} />
            </div>
            <Field id="v2-ad-sponsor" label="Sponsorships" suffix={`${currencySymbol}/mo`} value={ad.sponsorshipMonthly ?? 0} onChange={(v) => setAd('sponsorshipMonthly', v)} />
          </>
        )}
      </Section>

      <Section id="v2-capital" title="Capital, Runway & Target">
        <Field
          id="v2-cash"
          label="Cash in Bank"
          suffix={currencySymbol}
          value={cap.cashInBank ?? 50000}
          onChange={(v) => setCapital('cashInBank', v)}
          presets={[
            { label: '10k', value: 10000 },
            { label: '50k', value: 50000 },
            { label: '250k', value: 250000 },
          ]}
        />
        <div className="input-grid-2">
          <Field id="v2-launch" label="One-time launch" suffix={currencySymbol} value={cap.oneTimeLaunchCosts ?? 0} onChange={(v) => setCapital('oneTimeLaunchCosts', v)} />
          <Field id="v2-target" label="Target profit/mo" suffix={currencySymbol} value={cap.targetMonthlyProfit ?? 0} onChange={(v) => setCapital('targetMonthlyProfit', v)} />
        </div>
        <Field id="v2-funding" label="Funding Raised" suffix={currencySymbol} value={cap.fundingRaised ?? 0} onChange={(v) => setCapital('fundingRaised', v)} />
      </Section>

      <div className="v2-bottom-actions">
        <button type="button" className="tool-chip-btn full-w" onClick={() => saveAsBaseline(activeId)}>
          <Lock size={13} aria-hidden="true" />
          <span>Set as Baseline</span>
        </button>
      </div>
    </aside>
  );
};
