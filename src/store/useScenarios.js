import { useState, useEffect } from 'react';
import { getCadenceMultiplier } from '../utils/v1Engine';
import { getCurrencyByCode } from '../utils/currencies';

const STORAGE_KEY = 'profitlytics_v2_clean_scenarios';

try {
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.removeItem('profitlytics_v2_scenarios');
  }
} catch {
  // Ignore storage access failures in restricted environments.
}

export const SCENARIO_PRESETS = [
  {
    key: 'b2b_saas',
    name: 'B2B SaaS Model',
    description: 'Higher contract value, low churn (1.5%), expansion (3%), per-tier costs.',
    metrics: {
      totalUsers: 5000,
      monthlyGrowthRate: 8,
      conversionRate: 3.5,
      monthlyChurn: 1.5,
      expansionRate: 3.0,
    },
    revenueModel: {
      plans: [
        { id: 1, name: 'Starter Tier', price: 79, conversionRate: 2.5, paidUsers: 125, paidUserCost: 3.5 },
        { id: 2, name: 'Growth Tier', price: 199, conversionRate: 1.0, paidUsers: 50, paidUserCost: 8.5 },
      ],
      platformFee: 2.9,
      flatFeePerTxn: 0.3,
      taxMode: 'exclusive',
      taxRatePct: 0,
    },
    costs: {
      costModel: 'independent',
      activeFreePct: 40,
      freeUserCost: 0.25,
      paidUserCost: 4.9,
      infrastructureCost: 800,
      fixedMonthlyCosts: 4000,
      marketingBudget: 3500,
      customerSupportCost: 1200,
      rdBudget: 2000,
    },
    adModel: { enabled: false, adEligiblePct: 100, impressionsPerUser: 10, rpm: 0, fillRatePct: 85, sponsorshipMonthly: 0 },
    capital: {
      cashInBank: 150000,
      oneTimeLaunchCosts: 0,
      targetMonthlyProfit: 5000,
      fundingRaised: 250000,
    },
  },
  {
    key: 'consumer_freemium',
    name: 'Consumer Freemium + Ads',
    description: 'Large user base, low price ($9.99), active free %, optional ad revenue.',
    metrics: {
      totalUsers: 50000,
      monthlyGrowthRate: 18,
      conversionRate: 2.0,
      monthlyChurn: 6.5,
      expansionRate: 0.5,
    },
    revenueModel: {
      plans: [
        { id: 1, name: 'Pro Monthly', price: 9.99, conversionRate: 1.6, paidUsers: 800, paidUserCost: 0.3 },
        { id: 2, name: 'Pro Plus', price: 19.99, conversionRate: 0.4, paidUsers: 200, paidUserCost: 0.6 },
      ],
      platformFee: 15,
      flatFeePerTxn: 0,
      taxMode: 'exclusive',
      taxRatePct: 0,
    },
    costs: {
      costModel: 'included',
      activeFreePct: 35,
      freeUserCost: 0.08,
      paidUserCost: 0.36,
      infrastructureCost: 1500,
      fixedMonthlyCosts: 2500,
      marketingBudget: 4000,
      customerSupportCost: 600,
      rdBudget: 1500,
    },
    adModel: { enabled: true, adEligiblePct: 100, impressionsPerUser: 30, rpm: 3.5, fillRatePct: 80, sponsorshipMonthly: 0 },
    capital: {
      cashInBank: 60000,
      oneTimeLaunchCosts: 2500,
      targetMonthlyProfit: 3000,
      fundingRaised: 50000,
    },
  },
  {
    key: 'ai_compute',
    name: 'AI & Compute Heavy',
    description: 'Token and GPU usage cost per tier, 22% growth, 5% churn, margin check.',
    metrics: {
      totalUsers: 12000,
      monthlyGrowthRate: 22,
      conversionRate: 4.0,
      monthlyChurn: 5.0,
      expansionRate: 4.0,
    },
    revenueModel: {
      plans: [
        { id: 1, name: 'AI Basic', price: 29, conversionRate: 3.0, paidUsers: 360, paidUserCost: 6.5 },
        { id: 2, name: 'AI Pro', price: 79, conversionRate: 1.0, paidUsers: 120, paidUserCost: 18.0 },
      ],
      platformFee: 2.9,
      flatFeePerTxn: 0.3,
      taxMode: 'exclusive',
      taxRatePct: 0,
    },
    costs: {
      costModel: 'included',
      activeFreePct: 50,
      freeUserCost: 0.4,
      paidUserCost: 9.38,
      infrastructureCost: 3000,
      fixedMonthlyCosts: 3000,
      marketingBudget: 5000,
      customerSupportCost: 800,
      rdBudget: 3500,
    },
    adModel: { enabled: false, adEligiblePct: 100, impressionsPerUser: 10, rpm: 0, fillRatePct: 85, sponsorshipMonthly: 0 },
    capital: {
      cashInBank: 100000,
      oneTimeLaunchCosts: 5000,
      targetMonthlyProfit: 10000,
      fundingRaised: 200000,
    },
  },
  {
    key: 'bootstrapped_lean',
    name: 'Bootstrapped / Lean SaaS',
    description: 'Low overhead, sustainable growth, no outside funding.',
    metrics: {
      totalUsers: 2500,
      monthlyGrowthRate: 6,
      conversionRate: 4.5,
      monthlyChurn: 3.0,
      expansionRate: 1.5,
    },
    revenueModel: {
      plans: [
        { id: 1, name: 'Solo', price: 39, conversionRate: 3.5, paidUsers: 88, paidUserCost: 1.0 },
        { id: 2, name: 'Team', price: 99, conversionRate: 1.0, paidUsers: 25, paidUserCost: 3.2 },
      ],
      platformFee: 2.9,
      flatFeePerTxn: 0.3,
      taxMode: 'exclusive',
      taxRatePct: 0,
    },
    costs: {
      costModel: 'independent',
      activeFreePct: 60,
      freeUserCost: 0.08,
      paidUserCost: 1.48,
      infrastructureCost: 250,
      fixedMonthlyCosts: 800,
      marketingBudget: 600,
      customerSupportCost: 0,
      rdBudget: 0,
    },
    adModel: { enabled: false, adEligiblePct: 100, impressionsPerUser: 10, rpm: 0, fillRatePct: 85, sponsorshipMonthly: 0 },
    capital: {
      cashInBank: 25000,
      oneTimeLaunchCosts: 0,
      targetMonthlyProfit: 3000,
      fundingRaised: 0,
    },
  },
];

export const DEFAULT_SCENARIO = {
  id: 'baseline',
  name: 'Baseline',
  isBaseline: true,
  metrics: {
    totalUsers: 1000,
    monthlyGrowthRate: 5,
    conversionRate: 2,
    monthlyChurn: 5,
    expansionRate: 0,
  },
  revenueModel: {
    plans: [
      { id: 1, name: 'Pro Plan', price: 199, conversionRate: 2, paidUsers: 20, paidUserCost: 50 },
    ],
    platformFee: 15,
    flatFeePerTxn: 0,
    taxMode: 'exclusive',
    taxRatePct: 0,
  },
  costs: {
    costModel: 'included',
    activeFreePct: 100,
    freeUserCost: 2.5,
    paidUserCost: 50,
    infrastructureCost: 0,
    fixedMonthlyCosts: 0,
    marketingBudget: 0,
    customerSupportCost: 0,
    rdBudget: 0,
  },
  adModel: {
    enabled: false,
    adEligiblePct: 100,
    impressionsPerUser: 20,
    rpm: 0,
    fillRatePct: 85,
    sponsorshipMonthly: 0,
  },
  capital: {
    cashInBank: 50000,
    oneTimeLaunchCosts: 0,
    targetMonthlyProfit: 0,
    fundingRaised: 0,
  },
};

const deepMerge = (target, source) => {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else if (target[key] === undefined) {
      result[key] = source[key];
    }
  }
  return result;
};

// Map V1 state into V2 Scenario structure with full parity (cost model, tax, flat fee, ads, per-tier cost).
export const mapV1ToV2 = (v1Data) => {
  const scenario = JSON.parse(JSON.stringify(DEFAULT_SCENARIO));
  if (!v1Data) return scenario;

  if (v1Data.totalUsers !== undefined) scenario.metrics.totalUsers = Math.max(0, Number(v1Data.totalUsers) || 0);
  if (v1Data.churnRate !== undefined) scenario.metrics.monthlyChurn = Math.max(0, Number(v1Data.churnRate) || 0);
  if (v1Data.commissionRate !== undefined) scenario.revenueModel.platformFee = Math.max(0, Number(v1Data.commissionRate) || 0);
  if (v1Data.flatFeePerTxn !== undefined) scenario.revenueModel.flatFeePerTxn = Math.max(0, Number(v1Data.flatFeePerTxn) || 0);
  if (v1Data.taxMode) scenario.revenueModel.taxMode = v1Data.taxMode;
  if (v1Data.taxRatePct !== undefined) scenario.revenueModel.taxRatePct = Math.max(0, Number(v1Data.taxRatePct) || 0);

  const unitCost = v1Data.unitCost !== undefined ? Math.max(0, Number(v1Data.unitCost) || 0) : 0;
  const freeUsage = v1Data.freeUsage !== undefined ? Math.max(0, Number(v1Data.freeUsage) || 0) : 0;
  const mult = getCadenceMultiplier(v1Data.freeCadence || 'monthly', v1Data.freeModel || 'freemium', v1Data.trialDays || 14);
  scenario.costs.freeUserCost = parseFloat((unitCost * freeUsage * mult).toFixed(4));
  scenario.costs.costModel = v1Data.isBaselineCostsForAll === false ? 'independent' : 'included';
  scenario.costs.activeFreePct = v1Data.activeFreePct !== undefined ? Number(v1Data.activeFreePct) : 100;

  if (v1Data.plans && Array.isArray(v1Data.plans) && v1Data.plans.length > 0) {
    scenario.revenueModel.plans = v1Data.plans.map((p) => {
      const pUsage = Math.max(0, Number(p.usage) || 0);
      return {
        id: p.id,
        name: p.name || `Plan ${p.id}`,
        price: Math.max(0, Number(p.price) || 0),
        conversionRate: Math.max(0, Number(p.conversionRate) || 0),
        paidUsers: p.paidUsers !== undefined ? p.paidUsers : Math.round((scenario.metrics.totalUsers || 0) * ((p.conversionRate || 0) / 100)),
        paidUserCost: parseFloat((unitCost * pUsage).toFixed(4)),
      };
    });
    scenario.metrics.conversionRate = parseFloat(
      v1Data.plans.reduce((sum, p) => sum + (Number(p.conversionRate) || 0), 0).toFixed(2)
    );
    const totalPaid = scenario.revenueModel.plans.reduce((s, p) => s + (p.paidUsers || 0), 0);
    const weightedPaidCost = scenario.revenueModel.plans.reduce((s, p) => s + (p.paidUserCost || 0) * (p.paidUsers || 1), 0);
    scenario.costs.paidUserCost = totalPaid > 0
      ? parseFloat((weightedPaidCost / scenario.revenueModel.plans.reduce((s, p) => s + (p.paidUsers || 1), 0)).toFixed(4))
      : scenario.revenueModel.plans[0].paidUserCost;
  }

  if (v1Data.expenses) {
    scenario.costs.marketingBudget = Math.max(0, Number(v1Data.expenses.marketing) || 0);
    scenario.costs.fixedMonthlyCosts = Math.max(0, Number(v1Data.expenses.other) || 0);
  }
  if (v1Data.targetProfit !== undefined) {
    scenario.capital.targetMonthlyProfit = Math.max(0, Number(v1Data.targetProfit) || 0);
  }
  if (v1Data.adModel && typeof v1Data.adModel === 'object') {
    scenario.adModel = deepMerge(v1Data.adModel, DEFAULT_SCENARIO.adModel);
  }
  const curCode = v1Data.currencyCode || v1Data.currency?.code;
  if (curCode) {
    const cur = getCurrencyByCode(curCode);
    scenario.capital.cashInBank = cur.defaultCash ?? scenario.capital.cashInBank;
  }

  return scenario;
};

export const useScenarios = (v1DataProp) => {
  const [scenarios, setScenarios] = useState(() => {
    try {
      const savedV2 = localStorage.getItem(STORAGE_KEY);
      if (savedV2) {
        const parsed = JSON.parse(savedV2);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Do NOT overwrite user-edited V2 Baseline on reload; only merge newly introduced schema fields!
          return parsed.map((s) => {
            const merged = deepMerge(s, DEFAULT_SCENARIO);
            if (merged.revenueModel.avgTicketSize !== undefined && (!merged.revenueModel.plans || merged.revenueModel.plans.length === 0)) {
              merged.revenueModel.plans = [{
                id: 1,
                name: 'Plan 1',
                price: merged.revenueModel.avgTicketSize,
                conversionRate: merged.metrics.conversionRate,
                paidUsers: Math.round(merged.metrics.totalUsers * (merged.metrics.conversionRate / 100)),
                paidUserCost: merged.costs.paidUserCost,
              }];
            }
            return merged;
          });
        }
      }

      // First run only: initialize from V1 data if available.
      let sourceV1 = v1DataProp;
      if (!sourceV1) {
        const savedV1 = localStorage.getItem('profitlytics_data');
        if (savedV1) sourceV1 = JSON.parse(savedV1);
      }
      return [sourceV1 ? mapV1ToV2(sourceV1) : DEFAULT_SCENARIO];
    } catch {
      return [DEFAULT_SCENARIO];
    }
  });

  const [activeId, setActiveId] = useState(() => scenarios[0]?.id || 'baseline');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
    } catch {
      // Ignore quota errors.
    }
  }, [scenarios]);

  const activeScenario = scenarios.find((s) => s.id === activeId) || scenarios[0];
  const baselineScenario = scenarios.find((s) => s.isBaseline) || scenarios[0];

  const updateScenario = (id, updates) => {
    setScenarios((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const merged = { ...s };
        for (const key of Object.keys(updates)) {
          if (updates[key] && typeof updates[key] === 'object' && !Array.isArray(updates[key])) {
            merged[key] = { ...s[key], ...updates[key] };
          } else {
            merged[key] = updates[key];
          }
        }
        return merged;
      })
    );
  };

  const cloneScenario = (id) => {
    const source = scenarios.find((s) => s.id === id);
    if (!source) return;
    const newId = `scenario_${Date.now()}`;
    const newScenario = {
      ...JSON.parse(JSON.stringify(source)),
      id: newId,
      name: `${source.name} (Copy)`,
      isBaseline: false,
    };
    setScenarios((prev) => [...prev, newScenario]);
    setActiveId(newId);
  };

  const deleteScenario = (id) => {
    if (scenarios.length <= 1) return;
    const target = scenarios.find((s) => s.id === id);
    if (target?.isBaseline) return;
    const next = scenarios.filter((s) => s.id !== id);
    setScenarios(next);
    if (activeId === id) setActiveId(next[0]?.id || 'baseline');
  };

  const saveAsBaseline = (id) => {
    const source = scenarios.find((s) => s.id === id);
    if (!source) return;
    setScenarios((prev) =>
      prev.map((s) =>
        s.isBaseline
          ? { ...JSON.parse(JSON.stringify(source)), id: s.id, isBaseline: true, name: 'Baseline' }
          : s
      )
    );
  };

  const importV1Data = (targetId = activeId) => {
    let sourceData = v1DataProp;
    if (!sourceData) {
      try {
        const saved = localStorage.getItem('profitlytics_data');
        if (saved) sourceData = JSON.parse(saved);
      } catch {
        return false;
      }
    }
    if (!sourceData) return false;
    const mapped = mapV1ToV2(sourceData);
    setScenarios((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              metrics: { ...s.metrics, ...mapped.metrics },
              revenueModel: { ...s.revenueModel, ...mapped.revenueModel },
              costs: { ...s.costs, ...mapped.costs },
              adModel: { ...s.adModel, ...mapped.adModel },
              capital: { ...s.capital, targetMonthlyProfit: mapped.capital.targetMonthlyProfit },
            }
          : s
      )
    );
    return true;
  };

  const addPresetScenario = (presetKey) => {
    const preset = SCENARIO_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    const newId = `preset_${preset.key}_${Date.now()}`;
    const newScenario = {
      ...JSON.parse(JSON.stringify(preset)),
      id: newId,
      isBaseline: false,
    };
    setScenarios((prev) => [...prev, newScenario]);
    setActiveId(newId);
  };

  const resetToBaseline = () => {
    let sourceV1 = v1DataProp;
    if (!sourceV1) {
      try {
        const saved = localStorage.getItem('profitlytics_data');
        if (saved) sourceV1 = JSON.parse(saved);
      } catch {
        // Ignore parse errors.
      }
    }
    const cleanBaseline = sourceV1 ? mapV1ToV2(sourceV1) : JSON.parse(JSON.stringify(DEFAULT_SCENARIO));
    setScenarios([cleanBaseline]);
    setActiveId(cleanBaseline.id || 'baseline');
  };

  const replaceAllScenarios = (list) => {
    if (!Array.isArray(list) || list.length === 0) return false;
    const cleaned = list.map((s, idx) => ({
      ...deepMerge(s, DEFAULT_SCENARIO),
      id: s.id || `imported_${idx}_${Date.now()}`,
      isBaseline: idx === 0,
    }));
    setScenarios(cleaned);
    setActiveId(cleaned[0].id);
    return true;
  };

  return {
    scenarios,
    activeId,
    setActiveId,
    activeScenario,
    baselineScenario,
    updateScenario,
    cloneScenario,
    deleteScenario,
    saveAsBaseline,
    resetToBaseline,
    importV1Data,
    addPresetScenario,
    replaceAllScenarios,
    presets: SCENARIO_PRESETS,
  };
};
