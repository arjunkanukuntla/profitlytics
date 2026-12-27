// Pure deterministic calculation & projection engine for Profitlytics V2 Studio.

export const calculateEconomics = (scenario) => {
  if (!scenario || !scenario.metrics || !scenario.revenueModel || !scenario.costs) {
    return {
      users: { total: 0, free: 0, paid: 0, billableFree: 0, newMonthly: 0, newPaidMonthly: 0, churnedMonthly: 0, netNew: 0 },
      revenue: { gross: 0, tax: 0, net: 0, fees: 0, pctFees: 0, flatFees: 0, mrr: 0, arr: 0, adRevenue: 0, sponsorship: 0, totalInflow: 0, expansionMrr: 0, churnedMrr: 0, netNewMrr: 0 },
      costs: { free: 0, paid: 0, infra: 0, fixed: 0, marketing: 0, support: 0, rd: 0, direct: 0, total: 0 },
      profitability: { profit: 0, margin: 0, grossMargin: 0, freeTierNetMargin: 0 },
      saas: { ltv: 0, ltvRevenue: 0, cac: null, ltvCacRatio: null, paybackPeriod: Infinity, quickRatio: 0, nrr: 0, magicNumber: 0, arpu: 0, contributionPerUser: 0 },
      breakEven: { users: 0, conversion: 0, possible: false },
      targetGoal: null,
      capital: { cashInBank: 0, oneTimeLaunchCosts: 0, effectiveCash: 0, runwayMonths: Infinity },
      planRows: [],
      costModel: 'independent',
      totalConvWarning: false,
    };
  }

  const { metrics, revenueModel, costs } = scenario;
  const capital = scenario.capital || {};
  const adModel = scenario.adModel || { enabled: false };
  const costModel = costs.costModel || 'independent'; // 'independent' | 'included'
  const activeFreePct = Math.min(100, Math.max(0, Number(costs.activeFreePct ?? 100))) / 100;
  const taxMode = revenueModel.taxMode || 'exclusive';
  const taxRate = Math.max(0, Number(revenueModel.taxRatePct) || 0) / 100;
  const platformFeePct = Math.max(0, Number(revenueModel.platformFee) || 0) / 100;
  const flatFeePerTxn = Math.max(0, Number(revenueModel.flatFeePerTxn) || 0);
  const targetMonthlyProfit = Math.max(0, Number(capital.targetMonthlyProfit) || 0);

  const totalUsers = Math.max(0, Number(metrics.totalUsers) || 0);
  const monthlyGrowthRate = Math.max(0, Number(metrics.monthlyGrowthRate) || 0);
  const monthlyChurn = Math.max(0, Number(metrics.monthlyChurn) || 0);
  const expansionRate = Math.max(0, Number(metrics.expansionRate) || 0);

  const plans = Array.isArray(revenueModel.plans) ? revenueModel.plans : [];

  let paidUsers = 0;
  let grossBilled = 0;
  let mrr = 0;
  let paidUserCosts = 0;
  let totalConvRateSum = 0;
  const planRows = [];

  if (plans.length > 0) {
    for (const plan of plans) {
      const conv = Math.max(0, Number(plan.conversionRate) || 0);
      totalConvRateSum += conv;
      const planPaid = Math.round(totalUsers * (conv / 100));
      const billedPrice = Math.max(0, Number(plan.price) || 0);
      const preTaxPrice = taxMode === 'inclusive' && taxRate > 0 ? billedPrice / (1 + taxRate) : billedPrice;
      const planGrossBilled = planPaid * billedPrice;
      const planMrr = planPaid * preTaxPrice;
      const planUnitCost = plan.paidUserCost !== undefined && plan.paidUserCost !== null
        ? Math.max(0, Number(plan.paidUserCost) || 0)
        : Math.max(0, Number(costs.paidUserCost) || 0);
      const planCost = planPaid * planUnitCost;
      const planFee = planGrossBilled * platformFeePct + planPaid * flatFeePerTxn;

      paidUsers += planPaid;
      grossBilled += planGrossBilled;
      mrr += planMrr;
      paidUserCosts += planCost;

      planRows.push({
        id: plan.id,
        name: plan.name,
        users: planPaid,
        conversionRate: conv,
        price: preTaxPrice,
        mrr: planMrr,
        fees: planFee,
        usageCost: planCost,
        contribution: planMrr - planFee - planCost,
        unitCost: planUnitCost,
      });
    }
  } else {
    const conv = Math.max(0, Number(metrics.conversionRate) || 0);
    totalConvRateSum = conv;
    paidUsers = Math.round(totalUsers * (conv / 100));
    const billedPrice = Math.max(0, Number(revenueModel.avgTicketSize) || 0);
    const preTaxPrice = taxMode === 'inclusive' && taxRate > 0 ? billedPrice / (1 + taxRate) : billedPrice;
    grossBilled = paidUsers * billedPrice;
    mrr = paidUsers * preTaxPrice;
    paidUserCosts = paidUsers * Math.max(0, Number(costs.paidUserCost) || 0);
  }

  const taxCollected = taxMode === 'inclusive' ? grossBilled - mrr : 0;
  const arpu = paidUsers > 0 ? mrr / paidUsers : 0;
  const effectiveConversionRate = totalUsers > 0 ? (paidUsers / totalUsers) * 100 : 0;
  const freeUsers = Math.max(0, totalUsers - paidUsers);

  const freePool = costModel === 'included' ? totalUsers : freeUsers;
  const billableFree = freePool * activeFreePct;
  const freeUserCostEach = Math.max(0, Number(costs.freeUserCost) || 0);
  const freeUserCosts = billableFree * freeUserCostEach;

  // Optional Ad & Sponsorship revenue on active non-paying users.
  const activeNonPaying = freeUsers * activeFreePct;
  const adEligible = adModel.enabled ? activeNonPaying * (Math.min(100, Math.max(0, Number(adModel.adEligiblePct) || 0)) / 100) : 0;
  const adImpressions = adModel.enabled
    ? adEligible * Math.max(0, Number(adModel.impressionsPerUser) || 0) * (Math.min(100, Math.max(0, Number(adModel.fillRatePct) || 0)) / 100)
    : 0;
  const adRevenue = adModel.enabled ? (adImpressions / 1000) * Math.max(0, Number(adModel.rpm) || 0) : 0;
  const sponsorship = adModel.enabled ? Math.max(0, Number(adModel.sponsorshipMonthly) || 0) : 0;
  const totalNonSubRev = adRevenue + sponsorship;

  const newMonthlyUsers = Math.round(totalUsers * (monthlyGrowthRate / 100));
  const newPaidMonthly = newMonthlyUsers * (effectiveConversionRate / 100);
  const churnedMonthlyUsers = Math.round(paidUsers * (monthlyChurn / 100));
  const netNewUsers = newMonthlyUsers - churnedMonthlyUsers;

  const arr = mrr * 12;
  const pctFees = grossBilled * platformFeePct;
  const flatFees = paidUsers * flatFeePerTxn;
  const platformFees = pctFees + flatFees;
  const netRevenue = mrr - platformFees;
  const totalInflow = mrr + totalNonSubRev;

  const expansionMrr = mrr * (expansionRate / 100);
  const churnedMrr = mrr * (monthlyChurn / 100);
  const newMrrFromGrowth = newPaidMonthly * arpu;
  const netNewMrr = newMrrFromGrowth + expansionMrr - churnedMrr;

  const infrastructureCosts = Math.max(0, Number(costs.infrastructureCost) || 0);
  const supportCosts = Math.max(0, Number(costs.customerSupportCost) || 0);
  const rdCosts = Math.max(0, Number(costs.rdBudget) || 0);
  const fixedMonthlyCosts = Math.max(0, Number(costs.fixedMonthlyCosts) || 0);
  const marketingBurn = Math.max(0, Number(costs.marketingBudget) || 0);

  const directCosts = freeUserCosts + paidUserCosts + infrastructureCosts;
  const operationalBurn = directCosts + fixedMonthlyCosts + supportCosts + rdCosts;
  const totalMonthlyBurn = operationalBurn + marketingBurn;

  const netProfit = netRevenue + totalNonSubRev - totalMonthlyBurn;
  const netMargin = totalInflow > 0 ? (netProfit / totalInflow) * 100 : totalMonthlyBurn > 0 ? -100 : 0;
  const grossMargin = totalInflow > 0 ? ((netRevenue + totalNonSubRev - directCosts) / totalInflow) * 100 : 0;

  // Margin-adjusted LTV & Payback (plus gross revenue LTV for transparent comparison).
  const avgPaidUnitCost = paidUsers > 0 ? paidUserCosts / paidUsers : Math.max(0, Number(costs.paidUserCost) || 0);
  const avgFeePerPaid = paidUsers > 0 ? platformFees / paidUsers : arpu * platformFeePct + flatFeePerTxn;
  const contributionPerUser = arpu - avgFeePerPaid - avgPaidUnitCost;

  const churnDecimal = monthlyChurn / 100;
  const ltv = churnDecimal > 0 ? contributionPerUser / churnDecimal : 0;
  const ltvRevenue = churnDecimal > 0 ? arpu / churnDecimal : 0;

  // Fix 0% growth CAC bug: return null when no new paid users are acquired.
  const cac = newPaidMonthly > 0 ? marketingBurn / newPaidMonthly : null;
  const ltvCacRatio = cac !== null && cac > 0 ? ltv / cac : null;
  const paybackPeriod = contributionPerUser > 0 && cac !== null && cac > 0 ? cac / contributionPerUser : Infinity;

  const quickRatio = churnedMrr > 0 ? (newMrrFromGrowth + expansionMrr) / churnedMrr : newMrrFromGrowth + expansionMrr > 0 ? 999 : 0;
  const nrr = mrr > 0 ? ((mrr + expansionMrr - churnedMrr) / mrr) * 100 : 0;
  const magicNumber = marketingBurn > 0 ? (netNewMrr * 12) / (marketingBurn * 3) : 0;

  // Accurate break-even & target profit (accounts for free user costs & ad subsidy!).
  const adPerNonPaying = adModel.enabled && freeUsers > 0 ? adRevenue / freeUsers : 0;
  const freeSavingOnConvert = costModel === 'included' ? 0 : activeFreePct * freeUserCostEach;
  const netContribOnConvert = contributionPerUser + freeSavingOnConvert - adPerNonPaying;
  const baselineFreeBurn = totalUsers * activeFreePct * freeUserCostEach;
  const fixedToCover =
    fixedMonthlyCosts + infrastructureCosts + marketingBurn + supportCosts + rdCosts + baselineFreeBurn - (totalUsers * adPerNonPaying + sponsorship);

  const solveGoal = (target) => {
    if (netContribOnConvert <= 0 || totalUsers === 0) {
      return { users: 0, conversion: 0, possible: false, targetProfit: target };
    }
    const needed = fixedToCover + target;
    if (needed <= 0) return { users: 0, conversion: 0, possible: true, alreadyMet: true, targetProfit: target };
    const reqUsers = needed / netContribOnConvert;
    return {
      users: Math.ceil(reqUsers),
      conversion: (reqUsers / totalUsers) * 100,
      possible: reqUsers <= totalUsers,
      targetProfit: target,
    };
  };

  const oneTimeLaunchCosts = Math.max(0, Number(capital.oneTimeLaunchCosts) || 0);
  const cashInBank = Math.max(0, Number(capital.cashInBank) || 0);
  const effectiveCash = Math.max(0, cashInBank - oneTimeLaunchCosts);
  const runwayMonths = netProfit >= 0 ? Infinity : effectiveCash / Math.abs(netProfit);

  return {
    users: {
      total: totalUsers,
      free: freeUsers,
      paid: paidUsers,
      billableFree: Math.round(billableFree),
      newMonthly: newMonthlyUsers,
      newPaidMonthly,
      churnedMonthly: churnedMonthlyUsers,
      netNew: netNewUsers,
    },
    revenue: {
      gross: mrr,
      grossBilled,
      tax: taxCollected,
      net: netRevenue,
      fees: platformFees,
      pctFees,
      flatFees,
      mrr,
      arr,
      adRevenue,
      sponsorship,
      totalInflow,
      expansionMrr,
      churnedMrr,
      netNewMrr,
    },
    costs: {
      free: freeUserCosts,
      paid: paidUserCosts,
      infra: infrastructureCosts,
      fixed: fixedMonthlyCosts,
      marketing: marketingBurn,
      support: supportCosts,
      rd: rdCosts,
      direct: directCosts,
      total: totalMonthlyBurn,
    },
    profitability: {
      profit: netProfit,
      margin: netMargin,
      grossMargin,
      freeTierNetMargin: adRevenue - freeUserCosts,
    },
    saas: {
      ltv,
      ltvRevenue,
      cac,
      ltvCacRatio,
      paybackPeriod,
      quickRatio,
      nrr,
      magicNumber,
      arpu,
      contributionPerUser,
    },
    breakEven: solveGoal(0),
    targetGoal: targetMonthlyProfit > 0 ? solveGoal(targetMonthlyProfit) : null,
    capital: {
      cashInBank,
      oneTimeLaunchCosts,
      effectiveCash,
      runwayMonths,
    },
    planRows,
    costModel,
    totalConvWarning: totalConvRateSum > 100,
  };
};

// 12 or 24-month compounding projection (deterministic model from current scenario inputs).
export const projectTimeline = (scenario, months = 12) => {
  const rows = [];
  if (!scenario || !scenario.metrics) return { rows, breakEvenMonth: null, endCash: 0 };

  const capital = scenario.capital || {};
  let runningUsers = Math.max(0, Number(scenario.metrics.totalUsers) || 0);
  let runningCash = Math.max(0, (Number(capital.cashInBank) || 0) - (Number(capital.oneTimeLaunchCosts) || 0));
  const growthPct = Math.max(0, Number(scenario.metrics.monthlyGrowthRate) || 0) / 100;
  let breakEvenMonth = null;

  for (let m = 1; m <= months; m++) {
    const stepped = {
      ...scenario,
      metrics: {
        ...scenario.metrics,
        totalUsers: Math.round(runningUsers),
      },
    };
    const calc = calculateEconomics(stepped);
    runningCash += calc.profitability.profit;
    if (breakEvenMonth === null && calc.profitability.profit >= 0) {
      breakEvenMonth = m;
    }
    rows.push({
      month: m,
      totalUsers: calc.users.total,
      freeUsers: calc.users.free,
      paidUsers: calc.users.paid,
      mrr: calc.revenue.mrr,
      nonSubRev: calc.revenue.adRevenue + calc.revenue.sponsorship,
      totalBurn: calc.costs.total + calc.revenue.fees,
      netProfit: calc.profitability.profit,
      cashBalance: runningCash,
    });
    runningUsers *= 1 + growthPct;
  }

  return { rows, breakEvenMonth, endCash: runningCash };
};

export const applyFragility = (scenario, modifiers) => {
  const cloned = JSON.parse(JSON.stringify(scenario));

  // 1. Churn Modifier
  cloned.metrics.monthlyChurn = Math.max(0, cloned.metrics.monthlyChurn + (modifiers.churnDelta || 0));

  // 2. Conversion Modifier (relative % drop or absolute delta)
  if (cloned.revenueModel.plans && cloned.revenueModel.plans.length > 0) {
    cloned.revenueModel.plans = cloned.revenueModel.plans.map((plan) => ({
      ...plan,
      conversionRate: Math.max(0, plan.conversionRate + (modifiers.convDelta || 0)),
      paidUserCost: plan.paidUserCost !== undefined ? plan.paidUserCost * (1 + (modifiers.costDelta || 0) / 100) : undefined,
    }));
  } else {
    cloned.metrics.conversionRate = Math.max(0, cloned.metrics.conversionRate + (modifiers.convDelta || 0));
  }

  // 3. Cost Multiplier
  const costMultiplier = 1 + (modifiers.costDelta || 0) / 100;
  cloned.costs.freeUserCost *= costMultiplier;
  cloned.costs.paidUserCost *= costMultiplier;
  cloned.costs.infrastructureCost *= costMultiplier;
  cloned.costs.fixedMonthlyCosts *= costMultiplier;

  return cloned;
};
