import { useState, useEffect } from 'react';

const STORAGE_KEY = 'profitlytics_v2_scenarios';

const DEFAULT_SCENARIO = {
  id: 'baseline',
  name: 'Baseline',
  isBaseline: true,
  metrics: {
    totalUsers: 10000,
    monthlyGrowthRate: 5,
    conversionRate: 2,
    monthlyChurn: 5,
    expansionRate: 0,
  },
  revenueModel: {
    plans: [
      { id: 1, name: 'Subscription 1', price: 29, conversionRate: 2, paidUsers: 200 }
    ],
    platformFee: 15,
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

// Map V1 data to V2 Scenario structure
const mapV1ToV2 = (v1Data) => {
  const scenario = JSON.parse(JSON.stringify(DEFAULT_SCENARIO));
  if (v1Data.totalUsers !== undefined) scenario.metrics.totalUsers = v1Data.totalUsers;
  if (v1Data.churnRate !== undefined) scenario.metrics.monthlyChurn = v1Data.churnRate;
  if (v1Data.commissionRate !== undefined) scenario.revenueModel.platformFee = v1Data.commissionRate;
  if (v1Data.plans && Array.isArray(v1Data.plans)) {
    scenario.revenueModel.plans = v1Data.plans;
    // Calculate total conversion rate based on plans for V2 metrics
    scenario.metrics.conversionRate = v1Data.plans.reduce((sum, p) => sum + (p.conversionRate || 0), 0);
  }
  if (v1Data.expenses) {
    if (v1Data.expenses.marketing !== undefined) scenario.costs.marketingBudget = v1Data.expenses.marketing;
    if (v1Data.expenses.other !== undefined) scenario.costs.fixedMonthlyCosts = v1Data.expenses.other;
  }
  if (v1Data.unitCost !== undefined && v1Data.freeUsage !== undefined) {
    scenario.costs.freeUserCost = v1Data.unitCost * v1Data.freeUsage;
  }
  return scenario;
};

export const useScenarios = () => {
  const [scenarios, setScenarios] = useState(() => {
    try {
      // 1. Try to load V2 data
      const savedV2 = localStorage.getItem(STORAGE_KEY);
      
      // 2. Try to load V1 data
      const savedV1 = localStorage.getItem('profitlytics_data');
      let v1Scenario = null;
      if (savedV1) {
        try {
          const v1Data = JSON.parse(savedV1);
          v1Scenario = mapV1ToV2(v1Data);
        } catch (e) {
          console.error("Error parsing V1 data", e);
        }
      }

      if (!savedV2) {
        // If no V2 data exists, but V1 does, seed with V1!
        return v1Scenario ? [v1Scenario] : [DEFAULT_SCENARIO];
      }

      const parsed = JSON.parse(savedV2);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return v1Scenario ? [v1Scenario] : [DEFAULT_SCENARIO];
      }

      // Merge each scenario with defaults
      return parsed.map(s => {
        let merged = deepMerge(s, DEFAULT_SCENARIO);
        // Migration: If the scenario has avgTicketSize but no plans, migrate it
        if (merged.revenueModel.avgTicketSize !== undefined && (!merged.revenueModel.plans || merged.revenueModel.plans.length === 0)) {
          merged.revenueModel.plans = [{
            id: 1,
            name: 'Subscription 1',
            price: merged.revenueModel.avgTicketSize,
            conversionRate: merged.metrics.conversionRate,
            paidUsers: Math.round(merged.metrics.totalUsers * (merged.metrics.conversionRate / 100))
          }];
        }
        
        // IMPORTANT: If this is the 'baseline' scenario, and we just mounted, 
        // we might want to sync ANY changes the user just made in V1.
        // For a seamless experience, we can override the 'baseline' with V1 data on every load.
        if (merged.isBaseline && v1Scenario) {
          merged = { ...merged, ...v1Scenario, id: 'baseline', isBaseline: true, name: 'Baseline' };
        }

        return merged;
      });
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
