import { formatMoney } from './currencies.js';

// Builds plain-English, number-backed recommendations for Profitlytics V1.
// Always handles loss, razor-thin profit (0-15%), moderate profit (15-30%),
// healthy profit (30%+), pre-revenue burn, zero sales, and broken assumptions.
export function buildV1Recommendations(state, financials, currency) {
  const sym = currency?.symbol || '₹';
  const mode = state.mode || 'paid';
  const tips = [];

  // Pre-revenue mode: no paid plans yet, focus on burn & launch target.
  if (mode === 'total') {
    if (financials.totalCost <= 0 && financials.totalInflow <= 0) {
      return {
        tone: 'info',
        heading: 'Add your expected costs',
        badge: 'Start here',
        summary: 'Enter what 1 user costs you (servers, AI calls, APIs) and any monthly bills to see how much cash you will spend before launch.',
        tips: [],
      };
    }

    const burn = Math.max(0, financials.totalCost - financials.totalInflow);
    if (burn > 0) {
      if (financials.freeCost > financials.totalCost * 0.5) {
        const halfSave = financials.freeCost * 0.5;
        tips.push({
          priority: 'High',
          title: `Free users make up ${Math.round((financials.freeCost / financials.totalCost) * 100)}% of your monthly bill`,
          text: `Cutting free usage in half saves ${formatMoney(halfSave, sym)}/mo. Switching to a one-time signup trial can cut ongoing free costs even further.`,
        });
      }
      const samplePrice = currency?.code === 'INR' ? 199 : currency?.code === 'JPY' ? 500 : currency?.code === 'CNY' ? 29 : 9;
      const neededPaid = Math.ceil(burn / (samplePrice * 0.85));
      const pct = state.totalUsers > 0 ? (neededPaid / state.totalUsers) * 100 : 0;
      tips.push({
        priority: 'Medium',
        title: `Quick launch goal: about ${neededPaid.toLocaleString()} paying users`,
        text: `If you launched a ${formatMoney(samplePrice, sym)}/mo plan (assuming ~15% fees/cost margin), you would need about ${neededPaid.toLocaleString()} paid users${state.totalUsers > 0 ? ` (${pct.toFixed(1)}% of your audience)` : ''} to cover ${formatMoney(burn, sym)}/mo.`,
      });
    }

    return {
      tone: burn === 0 ? 'pos' : 'warn',
      heading: burn === 0 ? 'Costs Covered Before Paid Plans' : 'Pre-Revenue Action Plan',
      badge: burn === 0 ? 'Covered' : 'Spending',
      summary: burn === 0
        ? 'Your ads or sponsors already cover your current monthly costs.'
        : `You are spending ${formatMoney(burn, sym)}/mo with no paid plans yet. Here is how to keep costs safe before launch.`,
      tips,
    };
  }

  // Flag broken conversion > 100% first.
  if (financials.totalConvWarning) {
    tips.push({
      priority: 'High',
      title: `Total conversion is ${financials.totalConvRateSum.toFixed(1)}% (over 100%)`,
      text: 'Your paid plan percentages add up to more than all your users. Lower them so the total stays at or below 100%.',
    });
  }

  // Zero revenue in paid mode.
  if (financials.totalInflow <= 0) {
    if (financials.totalCost > 0) {
      tips.push({
        priority: 'High',
        title: 'You have costs, but zero money coming in',
        text: financials.breakEven?.unreachable
          ? 'Right now fees and per-user costs are higher than your plan price. Raise your price or lower user costs first.'
          : financials.breakEven
            ? `Get at least ${financials.breakEven.users.toLocaleString()} paying users (${financials.breakEven.conversion.toFixed(1)}%) to cover ${formatMoney(financials.totalCost, sym)}/mo.`
            : 'Add a price and conversion % so you can see how many paying users you need.',
      });
    }
    return {
      tone: financials.totalCost > 0 ? 'neg' : 'info',
      heading: financials.totalCost > 0 ? 'No Revenue Yet' : 'Add Your Numbers',
      badge: financials.totalCost > 0 ? 'No sales' : 'Start here',
      summary: financials.totalCost > 0
        ? `Spending ${formatMoney(financials.totalCost, sym)}/mo with ${sym}0 coming in.`
        : 'Enter your users, costs, and plan price on the left to get instant profit checks and advice.',
      tips,
    };
  }

  // Build concrete calculated cost/lever helpers.
  const culprits = [
    {
      key: 'free',
      name: 'Free Users',
      value: financials.freeCost,
      share: financials.totalCost > 0 ? (financials.freeCost / financials.totalCost) * 100 : 0,
      advice: `Cutting free usage in half saves ${formatMoney(financials.freeCost * 0.5, sym)}/mo${
        financials.profit < 0 && financials.profit + financials.freeCost * 0.5 >= 0
          ? ` and makes you profitable (+${formatMoney(financials.profit + financials.freeCost * 0.5, sym)}/mo)`
          : ''
      }.`,
    },
    {
      key: 'fixed',
      name: 'Monthly Bills (Marketing & Servers)',
      value: financials.expenses,
      share: financials.totalCost > 0 ? (financials.expenses / financials.totalCost) * 100 : 0,
      advice: `Trimming 25% off your fixed bills saves ${formatMoney(financials.expenses * 0.25, sym)}/mo.`,
    },
    {
      key: 'fees',
      name: 'App Store / Payment Fees',
      value: financials.totalFees,
      share: financials.totalCost > 0 ? (financials.totalFees / financials.totalCost) * 100 : 0,
      advice:
        state.commissionRate > 5
          ? `Switching from ${state.commissionRate}% (${state.commissionName}) to ~2.9% web billing would save about ${formatMoney(
              Math.max(0, financials.revenue * ((state.commissionRate - 2.9) / 100)),
              sym
            )}/mo.`
          : 'Check whether flat fees per payment are hurting small-priced plans.',
    },
    {
      key: 'paid',
      name: 'Paid User Costs',
      value: financials.paidUsageCost,
      share: financials.totalCost > 0 ? (financials.paidUsageCost / financials.totalCost) * 100 : 0,
      advice: `Reducing paid cost per user by 20% saves ${formatMoney(financials.paidUsageCost * 0.2, sym)}/mo.`,
    },
  ].sort((a, b) => b.value - a.value);

  const topCost = culprits[0];
  const isLoss = financials.profit < 0;
  const isBreakEven = financials.profit === 0;
  const isThin = financials.profit > 0 && financials.margin < 15;
  const isModerate = financials.profit > 0 && financials.margin >= 15 && financials.margin < 30;
  const feePctOfRev = financials.revenue > 0 ? (financials.totalFees / financials.revenue) * 100 : 0;

  // Losing money or exact break-even: show top cost + concrete escape levers.
  if (isLoss || isBreakEven) {
    if (topCost.value > 0) {
      tips.push({
        priority: 'High',
        title: `Biggest cost: ${topCost.name} (${Math.round(topCost.share)}% of spending)`,
        text: `${topCost.name} takes ${formatMoney(topCost.value, sym)}/mo. ${topCost.advice}`,
      });
    }

    if (financials.breakEven?.unreachable) {
      tips.push({
        priority: 'High',
        title: 'Your price does not cover each paying user',
        text: 'Fees plus per-user cost eat up the entire plan price. Raising your price or capping usage per user fixes this first.',
      });
    } else if (financials.breakEven && !financials.breakEven.alreadyMet) {
      const moreNeeded = Math.max(0, financials.breakEven.users - financials.totalPaidUsers);
      if (moreNeeded > 0) {
        tips.push({
          priority: 'High',
          title: `Need ${moreNeeded.toLocaleString()} more paying ${moreNeeded === 1 ? 'user' : 'users'} to stop losing money`,
          text: `Moving from ${financials.totalPaidUsers.toLocaleString()} to ${financials.breakEven.users.toLocaleString()} paid users (${financials.breakEven.conversion.toFixed(1)}% of your audience) reaches ${sym}0 profit.`,
        });
      }
    }

    // Price bump check (+20%).
    if (financials.revenue > 0 && isLoss) {
      const extraRev = financials.revenue * 0.2 * (1 - state.commissionRate / 100);
      tips.push({
        priority: 'Medium',
        title: `A +20% price bump adds about ${formatMoney(extraRev, sym)}/mo`,
        text: `If the same users keep paying, raising prices 20% ${
          financials.profit + extraRev >= 0
            ? `turns this loss into +${formatMoney(financials.profit + extraRev, sym)}/mo profit.`
            : `cuts your monthly loss down to ${formatMoney(Math.abs(financials.profit + extraRev), sym)}/mo.`
        }`,
      });
    }
  } else if (isThin) {
    // Razor-thin profit (fixes user's ₹101 profit on ₹14,000 rev & Mobile App 1.66% bug!).
    const lostIfTwoCancel =
      financials.weightedUnitMargin > 0
        ? Math.ceil(financials.profit / financials.weightedUnitMargin)
        : 1;
    tips.push({
      priority: 'High',
      title: `Almost no safety cushion (${financials.margin.toFixed(1)}% profit left)`,
      text: `You only keep ${formatMoney(financials.profit, sym)}/mo out of ${formatMoney(financials.totalInflow, sym)}. Just ${lostIfTwoCancel.toLocaleString()} ${lostIfTwoCancel === 1 ? 'user cancelling' : 'users cancelling'} or a small server spike wipes out your entire profit.`,
    });

    if (topCost.value > 0) {
      tips.push({
        priority: 'Medium',
        title: `Main squeeze: ${topCost.name} (${formatMoney(topCost.value, sym)}/mo)`,
        text: `${topCost.name} eats ${Math.round((topCost.value / financials.totalInflow) * 100)}% of your income. ${topCost.advice}`,
      });
    }

    if (financials.revenue > 0) {
      const extraRev = financials.revenue * 0.15 * (1 - state.commissionRate / 100);
      tips.push({
        priority: 'Medium',
        title: `Raise price 15% to add ~${formatMoney(extraRev, sym)}/mo cushion`,
        text: `With the same buyers, a 15% higher price boosts monthly profit from ${formatMoney(financials.profit, sym)} to ~${formatMoney(financials.profit + extraRev, sym)}/mo.`,
      });
    }
  }

  // Cross-cutting warnings that matter even when profitable!
  const losingPlans = financials.planBreakdowns.filter((p) => p.effectiveMonthlyPrice > 0 && p.unitMargin < 0);
  if (losingPlans.length > 0) {
    tips.push({
      priority: 'High',
      title: `Losing money on every user: ${losingPlans.map((p) => p.name).join(', ')}`,
      text: 'Fees and per-user costs are bigger than the price of this plan, so every new buyer costs you money.',
    });
  } else {
    const thinPlans = financials.planBreakdowns.filter((p) => p.effectiveMonthlyPrice > 0 && p.unitMarginPct < 25);
    if (thinPlans.length > 0) {
      tips.push({
        priority: 'Medium',
        title: `Low profit per buyer (<25%): ${thinPlans.map((p) => p.name).join(', ')}`,
        text: 'After fees and user costs, these plans keep less than 25% of the price. Consider raising price or capping usage.',
      });
    }
  }

  if (financials.freeCost > 0 && financials.totalCost > 0 && financials.freeCost >= financials.totalCost * 0.4 && !isLoss && !isThin) {
    tips.push({
      priority: 'Medium',
      title: `Free users take ${Math.round((financials.freeCost / financials.totalCost) * 100)}% of all spending`,
      text: `You are profitable, but free users still cost ${formatMoney(financials.freeCost, sym)}/mo. Cutting free limits in half saves ${formatMoney(financials.freeCost * 0.5, sym)}/mo.`,
    });
  }

  if (feePctOfRev >= 15 && state.commissionRate >= 15 && !isLoss && !isThin) {
    const webSaving = Math.max(0, financials.revenue * ((state.commissionRate - 2.9) / 100));
    tips.push({
      priority: 'Medium',
      title: `${state.commissionName} fees take ${feePctOfRev.toFixed(0)}% of your sales`,
      text: `You pay ${formatMoney(financials.totalFees, sym)}/mo in fees. Moving web signups to ~2.9% card billing could keep an extra ~${formatMoney(webSaving, sym)}/mo.`,
    });
  }

  // Moderate profit tip if no other tips surfaced.
  if (isModerate && tips.length === 0) {
    tips.push({
      priority: 'Low',
      title: 'Good start: aim for 30%+ cushion',
      text: `You keep ${financials.margin.toFixed(1)}% (${formatMoney(financials.profit, sym)}/mo). Growing conversion or lowering ${topCost.name.toLowerCase()} (${formatMoney(topCost.value, sym)}/mo) gives you room for surprises.`,
    });
  }

  // Deduplicate by title and cap at 4 crisp tips so newbies never get a wall of text.
  const uniqueTips = [];
  const seen = new Set();
  for (const t of tips) {
    if (!seen.has(t.title)) {
      seen.add(t.title);
      uniqueTips.push(t);
    }
    if (uniqueTips.length >= 4) break;
  }

  if (financials.totalConvWarning) {
    return {
      tone: 'warn',
      heading: `Fix Your Numbers First (${financials.totalConvRateSum.toFixed(1)}% Conversion)`,
      badge: 'Check inputs',
      summary: 'Your paid plan percentages add up to more than 100% of your users, so these profit totals are not realistic yet.',
      tips: uniqueTips,
    };
  }

  if (isLoss || isBreakEven) {
    return {
      tone: 'neg',
      heading: isBreakEven ? 'Breaking Even (No Profit Cushion)' : 'Action Plan to Stop Losing Money',
      badge: isBreakEven ? 'Break-even' : 'Needs fixes',
      summary: isBreakEven
        ? 'You make $0 profit right now. Any small surprise puts you in loss.'
            .replace('$0', `${sym}0`)
        : `Here are the biggest numbers pulling your profit down and quick ways to fix them.`,
      tips: uniqueTips,
    };
  }

  if (isThin) {
    return {
      tone: 'warn',
      heading: `Barely Profitable (${financials.margin.toFixed(1)}% Margin)`,
      badge: 'Thin margin',
      summary: `Making ${formatMoney(financials.profit, sym)}/mo on ${formatMoney(financials.totalInflow, sym)}/mo leaves almost no room for cancellations or extra bills.`,
      tips: uniqueTips,
    };
  }

  if (uniqueTips.length > 0 && isModerate) {
    return {
      tone: 'warn',
      heading: `Profitable, With Things to Watch (${financials.margin.toFixed(1)}% Margin)`,
      badge: 'Okay',
      summary: `You keep ${formatMoney(financials.profit, sym)}/mo, which covers your costs. A few tweaks can give you a safer cushion.`,
      tips: uniqueTips,
    };
  }

  if (uniqueTips.length > 0) {
    return {
      tone: 'pos',
      heading: `Strong Profit (${financials.margin.toFixed(1)}% Margin): Worth Watching`,
      badge: 'Strong',
      summary: `You keep ${formatMoney(financials.profit, sym)}/mo. Here is one or two things to keep an eye on as you grow.`,
      tips: uniqueTips,
    };
  }

  return {
    tone: 'pos',
    heading: `Healthy Profit (${financials.margin.toFixed(1)}% Margin)`,
    badge: 'Healthy',
    summary: `You keep ${formatMoney(financials.profit, sym)}/mo out of ${formatMoney(financials.totalInflow, sym)}/mo, with solid margin on every paid plan and room to handle surprises.`,
    tips: [],
  };
}
