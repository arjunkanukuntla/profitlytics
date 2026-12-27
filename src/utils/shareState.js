// Safe client-side URL sharing, CSV export, and JSON backup helpers.
// Zero backend dependencies: state travels cleanly in the URL or downloaded file.

export function encodeStateToHash(state) {
  try {
    const json = JSON.stringify(state);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const b64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return b64;
  } catch {
    return null;
  }
}

export function decodeStateFromSearch(search) {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('m');
    if (!raw) return null;
    const padded = raw.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(raw.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function csvCell(val) {
  const s = String(val ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildV1Csv(state, financials, currencyCode) {
  const rows = [
    ['Profitlytics by Synliv - V1 Model Export', ''],
    ['Currency', currencyCode],
    ['Mode', state.mode === 'total' ? 'Cost Only (Pre-Revenue)' : 'Revenue & Tiers'],
    ['User Cost Model', state.isBaselineCostsForAll ? 'Included' : 'Independent'],
    ['Total Audience', state.totalUsers],
    ['Paid Users', financials.totalPaidUsers],
    ['Free / Non-paying Users', financials.freeUsers],
    ['Active Billable Free Users', financials.freeUsersToCharge],
    ['Free Tier Model / Cadence', `${state.freeModel} / ${state.freeCadence}`],
    ['Gross Pre-Tax Subscription Revenue', financials.revenue.toFixed(2)],
    ['Tax Collected (Inclusive)', financials.taxCollected.toFixed(2)],
    ['Ad Revenue', financials.adRevenue.toFixed(2)],
    ['Sponsorship Revenue', financials.sponsorshipRevenue.toFixed(2)],
    ['Total Inflow', financials.totalInflow.toFixed(2)],
    ['Percentage Commission', financials.commission.toFixed(2)],
    ['Flat Transaction Fees', financials.flatFees.toFixed(2)],
    ['Paid Tier Usage Cost', financials.paidUsageCost.toFixed(2)],
    ['Free Baseline Usage Cost', financials.freeCost.toFixed(2)],
    ['Fixed Expenses (Marketing + Servers/Tools)', financials.expenses.toFixed(2)],
    ['Total Cost', financials.totalCost.toFixed(2)],
    ['Net Profit', financials.profit.toFixed(2)],
    ['Net Margin (%)', financials.margin.toFixed(2)],
    ['Break-Even Conversion (%)', financials.breakEven?.unreachable ? 'Unreachable' : financials.breakEven?.conversion?.toFixed(2) ?? 'N/A'],
    ['Break-Even Paid Users', financials.breakEven?.unreachable ? 'Unreachable' : financials.breakEven?.users ?? 'N/A'],
    ['', ''],
    ['Tier Name', 'Users', 'Conv (%)', 'Eff. Monthly Price', 'Revenue', 'Fees', 'Usage Cost', 'Tier Profit', 'Unit Margin (%)'],
  ];

  for (const plan of financials.planBreakdowns || []) {
    rows.push([
      plan.name,
      plan.users,
      plan.conversionRate.toFixed(2),
      plan.effectiveMonthlyPrice.toFixed(2),
      plan.revenue.toFixed(2),
      plan.fees.toFixed(2),
      plan.usageCost.toFixed(2),
      plan.profit.toFixed(2),
      plan.unitMarginPct.toFixed(1),
    ]);
  }

  return rows.map((r) => r.map(csvCell).join(',')).join('\n');
}

export function buildProjectionCsv(projection, scenarioName, currencyCode) {
  const rows = [
    [`Profitlytics V2 Projection - ${scenarioName}`, currencyCode],
    ['Month', 'Total Users', 'Free Users', 'Paid Users', 'MRR', 'Ad + Sponsor Rev', 'Total Burn', 'Net Profit', 'Cash Balance'],
  ];
  for (const row of projection.rows) {
    rows.push([
      row.month,
      row.totalUsers,
      row.freeUsers,
      row.paidUsers,
      row.mrr.toFixed(2),
      row.nonSubRev.toFixed(2),
      row.totalBurn.toFixed(2),
      row.netProfit.toFixed(2),
      row.cashBalance.toFixed(2),
    ]);
  }
  return rows.map((r) => r.map(csvCell).join(',')).join('\n');
}
