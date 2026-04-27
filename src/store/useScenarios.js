import { useState, useEffect } from 'react';

const STORAGE_KEY = 'profitlytics_v2_scenarios';

const DEFAULT_SCENARIO = {
  id: 'baseline',
  name: 'Baseline',
  isBaseline: true,
  metrics: {
    totalUsers: 10000,
    monthlyGrowthRate: 5,     // % new users per month
    conversionRate: 2,         // % free → paid
    monthlyChurn: 5,           // % paid users lost per month
    expansionRate: 0,          // % existing paid users that upgrade
  },
  revenueModel: {
    avgTicketSize: 29,
    platformFee: 15,
    annualDiscount: 0,         // % discount for annual plans
    annualPlanPercent: 0,      // % of paid users on annual
  },
  costs: {
    freeUserCost: 0.10,
    paidUserCost: 0.50,
    infrastructureCost: 500,
    fixedMonthlyCosts: 2000,
    marketingBudget: 1000,
    customerSupportCost: 0,
    rdBudget: 0,
  },
  capital: {
    cashInBank: 50000,
    monthlyBurnTarget: 0,
    fundingRaised: 0,
  }
};

// Deep merge: ensures old saved data gets new default fields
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

export const useScenarios = () => {
  const [scenarios, setScenarios] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [DEFAULT_SCENARIO];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length === 0) return [DEFAULT_SCENARIO];
      // Merge each scenario with defaults so new fields are always present
      return parsed.map(s => deepMerge(s, DEFAULT_SCENARIO));
    } catch (e) {
      console.error("Error loading scenarios:", e);
      return [DEFAULT_SCENARIO];
    }
  });
  
  const [activeId, setActiveId] = useState(() => scenarios[0]?.id || 'baseline');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
  }, [scenarios]);

  const activeScenario = scenarios.find(s => s.id === activeId) || scenarios[0];
  const baselineScenario = scenarios.find(s => s.isBaseline);

  const updateScenario = (id, updates) => {
    setScenarios(prev => prev.map(s => {
      if (s.id !== id) return s;
      // Deep merge for nested objects
      const merged = { ...s };
      for (const key of Object.keys(updates)) {
        if (updates[key] && typeof updates[key] === 'object' && !Array.isArray(updates[key])) {
          merged[key] = { ...s[key], ...updates[key] };
        } else {
          merged[key] = updates[key];
        }
      }
      return merged;
    }));
  };

  const cloneScenario = (id) => {
    const source = scenarios.find(s => s.id === id);
    if (!source) return;
    const newId = `scenario_${Date.now()}`;
    const newScenario = {
      ...JSON.parse(JSON.stringify(source)),
      id: newId,
      name: `${source.name} (Clone)`,
      isBaseline: false,
    };
    setScenarios(prev => [...prev, newScenario]);
    setActiveId(newId);
  };

  const deleteScenario = (id) => {
    if (id === 'baseline') return;
    setScenarios(prev => prev.filter(s => s.id !== id));
    setActiveId('baseline');
  };

  const saveAsBaseline = (id) => {
    const source = scenarios.find(s => s.id === id);
    if (!source) return;
    setScenarios(prev => prev.map(s => {
      if (s.id === 'baseline') {
        return { ...JSON.parse(JSON.stringify(source)), id: 'baseline', isBaseline: true, name: 'Baseline (Updated)' };
      }
      return s;
    }));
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
    saveAsBaseline
  };
};
