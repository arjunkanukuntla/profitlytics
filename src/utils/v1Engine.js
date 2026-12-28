// Pure deterministic calculation engine for Profitlytics V1.
// Zero side effects so both the React UI and verification tests share the same math.

export function getCadenceMultiplier(freeCadence, freeModel, trialDays) {
  if (freeCadence === 'one_time') return 1;
  if (freeModel === 'trial') {
    const days = Math.max(1, Number(trialDays) || 14);
    if (freeCadence === 'daily') return days;
    if (freeCadence === 'weekly') return days / 7;
    return days / 30;
  }
  if (freeCadence === 'daily') return 30;
  if (freeCadence === 'weekly') return 4.3333;
  return 1; // monthly
}

export function effectiveMonthlyPlanPrice(plan) {
  const basePrice = Math.max(0, Number(plan.price) || 0);
  const annualShare = Math.min(100, Math.max(0, Number(plan.annualSharePct) || 0)) / 100;
  const annualDiscount = Math.min(90, Math.max(0, Number(plan.annualDiscountPct) || 0)) / 100;
  return basePrice * (1 - annualShare + annualShare * (1 - annualDiscount));
}

export function planPreTaxPrice(effectivePrice, taxMode, taxRatePct) {
  const tax = Math.max(0, Number(taxRatePct) || 0) / 100;
  if (taxMode === 'inclusive' && tax > 0) {
    return effectivePrice / (1 + tax);
  }
  return effectivePrice;
}

export function effectiveFreePoolCount(totalUsers, totalPaidUsers, { isBaselineCostsForAll, freeModel, freeCadence, newSignupsPct, activeFreePct }) {
  const basePool = isBaselineCostsForAll
    ? Math.max(0, totalUsers)
    : Math.max(0, totalUsers - totalPaidUsers);

  const isCohortScoped = freeModel === 'trial' || freeCadence === 'one_time';
  const cohortPool = isCohortScoped
    ? Math.max(0, totalUsers) * (Math.min(100, Math.max(0, Number(newSignupsPct) || 0)) / 100)
    : basePool;

  const activeFraction = Math.min(100, Math.max(0, Number(activeFreePct) || 0)) / 100;
  return {
    basePool,
    cohortPool,
    billableActiveFreeUsers: cohortPool * activeFraction,
    isCohortScoped,
    activeFraction,
  };
}

export function calculateV1(state, overrides = {}) {
  const totalUsers = Math.max(0, Number(overrides.totalUsers ?? state.totalUsers) || 0);
  const unitCost = Math.max(0, Number(overrides.unitCost ?? state.unitCost) || 0);
  const freeUsage = Math.max(0, Number(state.freeUsage) || 0);
  const freeCadence = state.freeCadence || 'monthly';
  const freeModel = state.freeModel || 'freemium';
  const activeFreePct = state.activeFreePct ?? 100;
  const newSignupsPct = state.newSignupsPct ?? 20;
  const trialDays = state.trialDays ?? 14;
  const isBaselineCostsForAll = Boolean(state.isBaselineCostsForAll);
  const commissionRate = Math.max(0, Number(state.commissionRate) || 0);
  const flatFeePerTxn = Math.max(0, Number(state.flatFeePerTxn) || 0);
  const taxMode = state.taxMode || 'exclusive';
  const taxRatePct = Math.max(0, Number(state.taxRatePct) || 0);
  const mode = state.mode || 'paid';
  const targetProfit = Math.max(0, Number(state.targetProfit) || 0);
  const churnRate = Math.max(0, Number(overrides.churnRate ?? state.churnRate) || 0);
  const cac = Math.max(0, Number(state.cac) || 0);
  const adModel = state.adModel || { enabled: false };

  const marketing = Math.max(0, Number(overrides.marketing ?? state.expenses?.marketing) || 0);
  const other = Math.max(0, Number(overrides.other ?? state.expenses?.other) || 0);
  const fixedExpenses = marketing + other;

  const priceFactor = overrides.priceFactor ?? 1;
  const convFactor = overrides.convFactor ?? 1;

  const unitsPerFreeUser = freeUsage * getCadenceMultiplier(freeCadence, freeModel, trialDays);
  const freeCostPerActiveUser = unitsPerFreeUser * unitCost;

  // Ad revenue helper (applies to non-paying active users).
  const computeAdRevenue = (nonPayingUsers) => {
    if (!adModel.enabled) {
      return { adRevenue: 0, sponsorshipRevenue: 0, totalNonSubRevenue: 0, adEligibleUsers: 0, impressions: 0 };
    }
    const activeNonPaying = nonPayingUsers * (Math.min(100, Math.max(0, Number(activeFreePct) || 0)) / 100);
    const adEligibleUsers = activeNonPaying * (Math.min(100, Math.max(0, Number(adModel.adEligiblePct) || 0)) / 100);
    const impressionsPerUser = Math.max(0, Number(adModel.impressionsPerUser) || 0);
    const fillRate = Math.min(100, Math.max(0, Number(adModel.fillRatePct) || 0)) / 100;
    const impressions = adEligibleUsers * impressionsPerUser * fillRate;
    const rpm = Math.max(0, Number(adModel.rpm) || 0);
    const adRevenue = (impressions / 1000) * rpm;
    const sponsorshipRevenue = Math.max(0, Number(adModel.sponsorshipMonthly) || 0);
    return {
      adRevenue,
      sponsorshipRevenue,
      totalNonSubRevenue: adRevenue + sponsorshipRevenue,
      adEligibleUsers,
      impressions,
    };
  };

  if (mode === 'total') {
    const freeInfo = effectiveFreePoolCount(totalUsers, 0, {
      isBaselineCostsForAll: true,
      freeModel,
      freeCadence,
      newSignupsPct,
      activeFreePct,
    });
    const freeCost = freeInfo.billableActiveFreeUsers * freeCostPerActiveUser;
    const ads = computeAdRevenue(totalUsers);
    const totalCost = freeCost + fixedExpenses;
    const totalGrossInflow = ads.totalNonSubRevenue;
    const profit = totalGrossInflow - totalCost;
    return {
      revenue: 0,
      collectedGross: 0,
      taxCollected: 0,
      adRevenue: ads.adRevenue,
      sponsorshipRevenue: ads.sponsorshipRevenue,
      totalInflow: totalGrossInflow,
      netRevenue: ads.totalNonSubRevenue,
      commission: 0,
      flatFees: 0,
      totalFees: 0,
      paidUsageCost: 0,
      freeCost,
      serverCost: freeCost,
      opCost: freeCost,
      expenses: fixedExpenses,
      totalCost,
      profit,
      margin: totalGrossInflow > 0 ? (profit / totalGrossInflow) * 100 : 0,
      freeUsers: totalUsers,
      freeUsersToCharge: Math.round(freeInfo.billableActiveFreeUsers),
      totalPaidUsers: 0,
      totalConversionPct: 0,
      planBreakdowns: [],
      unitsPerFreeUser,
      freeCostPerActiveUser,
      freeTierNetMargin: ads.adRevenue - freeCost,
      adCoveragePct: freeCost > 0 ? (ads.adRevenue / freeCost) * 100 : ads.adRevenue > 0 ? 100 : 0,
      totalConvWarning: false,
      ltv: 0,
      ltvRevenue: 0,
      ltvCacRatio: 0,
      paybackPeriod: Infinity,
      upfrontAnnualCash: 0,
      breakEven: null,
      targetGoal: null,
      ads,
    };
  }

  const plans = Array.isArray(state.plans) ? state.plans : [];
  let totalGrossBilled = 0; // Customer-facing billed amount (includes tax if taxMode === 'inclusive')
  let totalRevenue = 0; // Pre-tax recognized subscription revenue
  let totalTax = 0;
  let totalPctCommission = 0;
  let totalFlatFees = 0;
  let totalPaidUsageCost = 0;
  let totalPaidUsersCount = 0;
  let upfrontAnnualCash = 0;
  let totalConvRateSum = 0;

  const planBreakdowns = [];

  for (const plan of plans) {
    const convPct = Math.max(0, (Number(plan.conversionRate) || 0) * convFactor);
    totalConvRateSum += convPct;
    const paidUsers = Math.round(totalUsers * (convPct / 100));
    const effectivePrice = effectiveMonthlyPlanPrice(plan) * priceFactor;
    const preTaxPrice = planPreTaxPrice(effectivePrice, taxMode, taxRatePct);
    const grossBilled = paidUsers * effectivePrice;
    const pRev = paidUsers * preTaxPrice;
    const pTax = taxMode === 'inclusive' ? grossBilled - pRev : 0;

    // Platform fees typically apply on the gross charge processed.
    const annualShare = Math.min(100, Math.max(0, Number(plan.annualSharePct) || 0)) / 100;
    const txnsPerMonth = paidUsers * (1 - annualShare + annualShare / 12);
    const pPctComm = grossBilled * (commissionRate / 100);
    const pFlatFee = txnsPerMonth * flatFeePerTxn;
    const pTotalFees = pPctComm + pFlatFee;

    const pUsageCost = paidUsers * Math.max(0, Number(plan.usage) || 0) * unitCost;
    const unitMargin = preTaxPrice - pTotalFees / (paidUsers || 1) - Math.max(0, Number(plan.usage) || 0) * unitCost;

    // Annual upfront cash collected on average monthly cohort (annualShare paid as 12x upfront).
    const annualPrice = Math.max(0, Number(plan.price) || 0) * priceFactor * (1 - Math.min(90, Math.max(0, Number(plan.annualDiscountPct) || 0)) / 100) * 12;
    upfrontAnnualCash += paidUsers * annualShare * annualPrice;

    planBreakdowns.push({
      id: plan.id,
      name: plan.name,
      users: paidUsers,
      conversionRate: convPct,
      effectiveMonthlyPrice: preTaxPrice,
      revenue: pRev,
      tax: pTax,
      fees: pTotalFees,
      usageCost: pUsageCost,
      cost: pUsageCost + pTotalFees,
      profit: pRev - pUsageCost - pTotalFees,
      unitMargin: paidUsers > 0 ? unitMargin : preTaxPrice * (1 - commissionRate / 100) - Math.max(0, Number(plan.usage) || 0) * unitCost,
      unitMarginPct: preTaxPrice > 0 ? ((paidUsers > 0 ? unitMargin : preTaxPrice * (1 - commissionRate / 100) - Math.max(0, Number(plan.usage) || 0) * unitCost) / preTaxPrice) * 100 : 0,
    });

    totalGrossBilled += grossBilled;
    totalRevenue += pRev;
    totalTax += pTax;
    totalPctCommission += pPctComm;
    totalFlatFees += pFlatFee;
    totalPaidUsageCost += pUsageCost;
    totalPaidUsersCount += paidUsers;
  }

  const nonPayingUsers = Math.max(0, totalUsers - totalPaidUsersCount);
  const freeInfo = effectiveFreePoolCount(totalUsers, totalPaidUsersCount, {
    isBaselineCostsForAll,
    freeModel,
    freeCadence,
    newSignupsPct,
    activeFreePct,
  });

  const freeCost = freeInfo.billableActiveFreeUsers * freeCostPerActiveUser;
  const ads = computeAdRevenue(nonPayingUsers);
  const totalFees = totalPctCommission + totalFlatFees;
  const netRevenue = totalRevenue - totalFees; // pre-tax net subscription revenue
  const totalInflow = totalRevenue + ads.totalNonSubRevenue;
  const serverCost = totalPaidUsageCost + freeCost;
  const opCost = serverCost + totalFees;
  const totalCost = opCost + fixedExpenses;
  const profit = totalInflow - totalCost;
  const margin = totalInflow > 0 ? (profit / totalInflow) * 100 : 0;

  // Weighted per-user unit economics (margin-adjusted LTV + revenue LTV for comparison).
  const activeMixTotal = plans.reduce((s, p) => s + Math.max(0, (Number(p.conversionRate) || 0) * convFactor), 0);
  let weightedPrice = 0;
  let weightedUnitMargin = 0;
  let weightedFreeSaved = 0;

  const isCohortScoped = freeModel === 'trial' || freeCadence === 'one_time';
  const activeFraction = freeInfo.activeFraction;
  const freeUnitCostPerUser = isCohortScoped ? 0 : activeFraction * freeCostPerActiveUser;
  const adRevPerNonPayingUser =
    adModel.enabled
      ? activeFraction *
        (Math.min(100, Math.max(0, Number(adModel.adEligiblePct) || 0)) / 100) *
        (Math.max(0, Number(adModel.impressionsPerUser) || 0) / 1000) *
        (Math.min(100, Math.max(0, Number(adModel.fillRatePct) || 0)) / 100) *
        Math.max(0, Number(adModel.rpm) || 0)
      : 0;

  for (const plan of plans) {
    const convPct = Math.max(0, (Number(plan.conversionRate) || 0) * convFactor);
    const weight = activeMixTotal > 0 ? convPct / activeMixTotal : 1 / Math.max(1, plans.length);
    const effPrice = effectiveMonthlyPlanPrice(plan) * priceFactor;
    const preTax = planPreTaxPrice(effPrice, taxMode, taxRatePct);
    const annualShare = Math.min(100, Math.max(0, Number(plan.annualSharePct) || 0)) / 100;
    const feePerPaidUser = effPrice * (commissionRate / 100) + flatFeePerTxn * (1 - annualShare + annualShare / 12);
    const usageCostPerUser = Math.max(0, Number(plan.usage) || 0) * unitCost;
    const contrib = preTax - feePerPaidUser - usageCostPerUser;

    weightedPrice += weight * preTax;
    weightedUnitMargin += weight * contrib;
    // Converting removes the user from the free pool (for non-cohort Independent model) and removes their ad impression revenue.
    const freeCostDelta = isBaselineCostsForAll ? 0 : freeUnitCostPerUser;
    weightedFreeSaved += weight * (freeCostDelta - adRevPerNonPayingUser);
  }

  const netContribPerConvertedUser = weightedUnitMargin + weightedFreeSaved;

  // Fixed burn that does not vary with paid conversion.
  const baseFreeBurn = isCohortScoped
    ? freeInfo.cohortPool * activeFraction * freeCostPerActiveUser
    : totalUsers * freeUnitCostPerUser;
  const fixedToRecover =
    fixedExpenses +
    baseFreeBurn -
    (adModel.enabled ? totalUsers * adRevPerNonPayingUser + Math.max(0, Number(adModel.sponsorshipMonthly) || 0) : 0);

  const solveTarget = (targetAmt) => {
    if (totalUsers === 0) return null;
    if (netContribPerConvertedUser <= 0) return { unreachable: true, targetProfit: targetAmt };
    const numerator = fixedToRecover + targetAmt;
    if (numerator <= 0) {
      return { users: 0, conversion: 0, alreadyMet: true, targetProfit: targetAmt };
    }
    const reqUsers = numerator / netContribPerConvertedUser;
    const reqConv = (reqUsers / totalUsers) * 100;
    return {
      users: Math.ceil(reqUsers),
      conversion: reqConv,
      unreachable: reqConv > 100,
      targetProfit: targetAmt,
    };
  };

  const ltv = churnRate > 0 ? weightedUnitMargin / (churnRate / 100) : weightedUnitMargin > 0 ? Infinity : 0;
  const ltvRevenue = churnRate > 0 ? weightedPrice / (churnRate / 100) : weightedPrice > 0 ? Infinity : 0;
  const ltvCacRatio = cac > 0 ? (ltv === Infinity ? Infinity : ltv / cac) : 0;
  const paybackPeriod = weightedUnitMargin > 0 && cac > 0 ? cac / weightedUnitMargin : Infinity;

  return {
    revenue: totalRevenue,
    collectedGross: totalGrossBilled,
    taxCollected: totalTax,
    adRevenue: ads.adRevenue,
    sponsorshipRevenue: ads.sponsorshipRevenue,
    totalInflow,
    netRevenue,
    commission: totalPctCommission,
    flatFees: totalFlatFees,
    totalFees,
    paidUsageCost: totalPaidUsageCost,
    freeCost,
    serverCost,
    opCost,
    expenses: fixedExpenses,
    totalCost,
    profit,
    margin,
    freeUsers: nonPayingUsers,
    freeUsersToCharge: Math.round(freeInfo.billableActiveFreeUsers),
    totalPaidUsers: totalPaidUsersCount,
    totalConversionPct: totalUsers > 0 ? (totalPaidUsersCount / totalUsers) * 100 : 0,
    totalConvRateSum,
    totalConvWarning: totalConvRateSum > 100,
    planBreakdowns,
    unitsPerFreeUser,
    freeCostPerActiveUser,
    freeTierNetMargin: ads.adRevenue - freeCost,
    adCoveragePct: freeCost > 0 ? (ads.adRevenue / freeCost) * 100 : ads.adRevenue > 0 ? 100 : 0,
    ltv,
    ltvRevenue,
    ltvCacRatio,
    paybackPeriod,
    upfrontAnnualCash,
    weightedPrice,
    weightedUnitMargin,
    breakEven: solveTarget(0),
    targetGoal: targetProfit > 0 ? solveTarget(targetProfit) : null,
    ads,
  };
}
