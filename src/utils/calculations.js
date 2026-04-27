export const calculateEconomics = (scenario) => {
  if (!scenario || !scenario.metrics || !scenario.revenueModel || !scenario.costs) {
    return {
      users: { total: 0, free: 0, paid: 0, newMonthly: 0, churnedMonthly: 0, netNew: 0 },
      revenue: { gross: 0, net: 0, fees: 0, mrr: 0, arr: 0, expansionMrr: 0, churnedMrr: 0, netNewMrr: 0 },
      costs: { free: 0, paid: 0, infra: 0, fixed: 0, marketing: 0, support: 0, rd: 0, total: 0 },
      profitability: { profit: 0, margin: 0, grossMargin: 0 },
      saas: { ltv: 0, cac: 0, ltvCacRatio: 0, paybackPeriod: 0, quickRatio: 0, nrr: 0, magicNumber: 0, arpu: 0 },
      breakEven: { users: 0, possible: false }
    };
  }

  const { metrics, revenueModel, costs } = scenario;

  // ── 1. USER BREAKDOWN ──
  const paidUsers = Math.round(metrics.totalUsers * (metrics.conversionRate / 100));
  const freeUsers = metrics.totalUsers - paidUsers;
  const newMonthlyUsers = Math.round(metrics.totalUsers * (metrics.monthlyGrowthRate / 100));
  const churnedMonthlyUsers = Math.round(paidUsers * (metrics.monthlyChurn / 100));
  const netNewUsers = newMonthlyUsers - churnedMonthlyUsers;

  // ── 2. REVENUE ──
  const mrr = paidUsers * revenueModel.avgTicketSize;
  const arr = mrr * 12;
  const grossRevenue = mrr;
  const platformFees = grossRevenue * (revenueModel.platformFee / 100);
  const netRevenue = grossRevenue - platformFees;

  // Expansion MRR (upsells from existing paid users)
  const expansionMrr = mrr * ((metrics.expansionRate || 0) / 100);
  // Churned MRR
  const churnedMrr = mrr * (metrics.monthlyChurn / 100);
  // Net New MRR
  const netNewMrr = (newMonthlyUsers * (metrics.conversionRate / 100) * revenueModel.avgTicketSize) + expansionMrr - churnedMrr;

  // ── 3. COSTS ──
  const freeUserCosts = freeUsers * costs.freeUserCost;
  const paidUserCosts = paidUsers * costs.paidUserCost;
  const infrastructureCosts = costs.infrastructureCost;
  const supportCosts = costs.customerSupportCost || 0;
  const rdCosts = costs.rdBudget || 0;
  const directCosts = freeUserCosts + paidUserCosts + infrastructureCosts;
  const operationalBurn = directCosts + costs.fixedMonthlyCosts + supportCosts + rdCosts;
  const marketingBurn = costs.marketingBudget;
  const totalMonthlyBurn = operationalBurn + marketingBurn;

  // ── 4. PROFITABILITY ──
  const netProfit = netRevenue - totalMonthlyBurn;
  const netMargin = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : -100;
  const grossMargin = grossRevenue > 0 ? ((netRevenue - directCosts) / grossRevenue) * 100 : 0;

  // ── 5. SAAS METRICS ──
  const churnDecimal = metrics.monthlyChurn / 100;
  const ltv = churnDecimal > 0 ? (revenueModel.avgTicketSize / churnDecimal) : 0;
  const cac = paidUsers > 0 ? (marketingBurn / (newMonthlyUsers * (metrics.conversionRate / 100) || 1)) : 0;
  const ltvCacRatio = cac > 0 ? ltv / cac : 0;
  const paybackPeriod = (revenueModel.avgTicketSize > 0 && cac > 0) ? (cac / revenueModel.avgTicketSize) : Infinity;

  // Quick Ratio = (New MRR + Expansion MRR) / Churned MRR  — measures growth vs. churn
  const newMrrFromGrowth = newMonthlyUsers * (metrics.conversionRate / 100) * revenueModel.avgTicketSize;
  const quickRatio = churnedMrr > 0 ? ((newMrrFromGrowth + expansionMrr) / churnedMrr) : (newMrrFromGrowth > 0 ? 999 : 0);

  // NRR (Net Revenue Retention) = (MRR + Expansion - Churn) / MRR * 100
  const nrr = mrr > 0 ? ((mrr + expansionMrr - churnedMrr) / mrr) * 100 : 0;

  // Magic Number = Net New ARR / Previous Quarter Marketing Spend  (simplified as monthly)
  const magicNumber = marketingBurn > 0 ? (netNewMrr * 12) / (marketingBurn * 3) : 0;

  // ARPU
  const arpu = paidUsers > 0 ? mrr / paidUsers : 0;

  // ── 6. BREAK-EVEN ──
  const contributionMarginPerUser = revenueModel.avgTicketSize * (1 - revenueModel.platformFee / 100) - costs.paidUserCost;
  const totalFixedCosts = costs.fixedMonthlyCosts + costs.infrastructureCost + marketingBurn + supportCosts + rdCosts;
  const requiredUsers = contributionMarginPerUser > 0 ? totalFixedCosts / contributionMarginPerUser : Infinity;

  return {
    users: { total: metrics.totalUsers, free: freeUsers, paid: paidUsers, newMonthly: newMonthlyUsers, churnedMonthly: churnedMonthlyUsers, netNew: netNewUsers },
    revenue: { gross: grossRevenue, net: netRevenue, fees: platformFees, mrr, arr, expansionMrr, churnedMrr, netNewMrr },
    costs: { free: freeUserCosts, paid: paidUserCosts, infra: infrastructureCosts, fixed: costs.fixedMonthlyCosts, marketing: marketingBurn, support: supportCosts, rd: rdCosts, total: totalMonthlyBurn },
    profitability: { profit: netProfit, margin: netMargin, grossMargin },
    saas: { ltv, cac, ltvCacRatio, paybackPeriod, quickRatio, nrr, magicNumber, arpu },
    breakEven: { users: Math.ceil(requiredUsers), possible: requiredUsers !== Infinity }
  };
};

export const applyFragility = (scenario, modifiers) => {
  const cloned = JSON.parse(JSON.stringify(scenario));
  cloned.metrics.monthlyChurn += modifiers.churnDelta || 0;
  cloned.metrics.conversionRate = Math.max(0, cloned.metrics.conversionRate + (modifiers.convDelta || 0));
  
  const costMultiplier = 1 + (modifiers.costDelta || 0) / 100;
  cloned.costs.freeUserCost *= costMultiplier;
  cloned.costs.paidUserCost *= costMultiplier;
  cloned.costs.infrastructureCost *= costMultiplier;
  
  return cloned;
};
