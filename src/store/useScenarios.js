import { useState, useEffect } from 'react';

const STORAGE_KEY = 'profitlytics_v2_scenarios';

const DEFAULT_METRICS = {
  totalUsers: 10000,
  conversionRate: 2,
  monthlyChurn: 5,
};

const DEFAULT_SCENARIO = {
  id: 'baseline',
  name: 'Baseline (Real State)',
  isBaseline: true,
  metrics: { ...DEFAULT_METRICS },
  revenueModel: {
    avgTicketSize: 29,
    platformFee: 15,
  },
  costs: {
    freeUserCost: 0.10,
    paidUserCost: 0.50,
    infrastructureCost: 500,
    fixedMonthlyCosts: 2000,
    marketingBudget: 1000,
  },
  capital: {
    cashInBank: 50000,
  }
};

export const useScenarios = () => {
  const [scenarios, setScenarios] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [DEFAULT_SCENARIO];
      return (Array.isArray(parsed) && parsed.length > 0) ? parsed : [DEFAULT_SCENARIO];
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
    setScenarios(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const cloneScenario = (id) => {
    const source = scenarios.find(s => s.id === id);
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
