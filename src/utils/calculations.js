export const calculateEconomics = (scenario) => {
  if (!scenario || !scenario.metrics || !scenario.revenueModel || !scenario.costs) {
    return {
      users: { total: 0, free: 0, paid: 0 },
      revenue: { gross: 0, net: 0, fees: 0 },
      costs: { free: 0, paid: 0, infra: 0, fixed: 0, marketing: 0, total: 0 },
      profitability: { profit: 0, margin: 0 },
      saas: { ltv: 0, cac: 0, ltvCacRatio: 0, paybackPeriod: 0 },
      breakEven: { users: 0, possible: false }
    };
  }
  const { metrics, revenueModel, costs, capital } = scenario;
  
  // 1. User breakdown
  const freeUsers = Math.round(metrics.totalUsers * (1 - metrics.conversionRate / 100));
  const paidUsers = Math.round(metrics.totalUsers * (metrics.conversionRate / 100));
  
  // 2. Revenue
  const grossRevenue = paidUsers * revenueModel.avgTicketSize;
  const platformFees = grossRevenue * (revenueModel.platformFee / 100);
  const netRevenue = grossRevenue - platformFees;
  
  // 3. Costs
  const freeUserCosts = freeUsers * costs.freeUserCost;
  const paidUserCosts = paidUsers * costs.paidUserCost;
  const infrastructureCosts = costs.infrastructureCost;
  const operationalBurn = freeUserCosts + paidUserCosts + infrastructureCosts + costs.fixedMonthlyCosts;
  const marketingBurn = costs.marketingBudget;
  const totalMonthlyBurn = operationalBurn + marketingBurn;
  
  // 4. Profitability
  const netProfit = netRevenue - totalMonthlyBurn;
  const netMargin = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : -100;
  
  // 5. SaaS Metrics
  const churnDecimal = metrics.monthlyChurn / 100;
  const ltv = churnDecimal > 0 ? (revenueModel.avgTicketSize / churnDecimal) : 0;
  const cac = paidUsers > 0 ? (marketingBurn / paidUsers) : 0;
  const ltvCacRatio = cac > 0 ? ltv / cac : 0;
  const paybackPeriod = (revenueModel.avgTicketSize > 0 && cac > 0) ? (cac / revenueModel.avgTicketSize) : Infinity;

  // 6. Break-even Analysis
  const contributionMarginPerUser = revenueModel.avgTicketSize * (1 - revenueModel.platformFee / 100) - costs.paidUserCost;
  const requiredUsers = contributionMarginPerUser > 0 ? (costs.fixedMonthlyCosts + costs.infrastructureCost + marketingBurn) / contributionMarginPerUser : Infinity;

  return {
    users: { total: metrics.totalUsers, free: freeUsers, paid: paidUsers },
    revenue: { gross: grossRevenue, net: netRevenue, fees: platformFees },
    costs: { free: freeUserCosts, paid: paidUserCosts, infra: infrastructureCosts, fixed: costs.fixedMonthlyCosts, marketing: marketingBurn, total: totalMonthlyBurn },
    profitability: { profit: netProfit, margin: netMargin },
    saas: { ltv, cac, ltvCacRatio, paybackPeriod },
    breakEven: { users: Math.ceil(requiredUsers), possible: requiredUsers !== Infinity }
  };
};

export const applyFragility = (scenario, modifiers) => {
  const cloned = JSON.parse(JSON.stringify(scenario));
  cloned.metrics.monthlyChurn += modifiers.churnDelta || 0;
  cloned.metrics.conversionRate += modifiers.convDelta || 0;
  
  // Apply cost multiplier
  const costMultiplier = 1 + (modifiers.costDelta || 0) / 100;
  cloned.costs.freeUserCost *= costMultiplier;
  cloned.costs.paidUserCost *= costMultiplier;
  cloned.costs.infrastructureCost *= costMultiplier;
  
  return cloned;
};
