import React, { useState, useMemo, useEffect, useRef, Suspense, lazy } from 'react';
import { ProfitlyticsLogo } from './components/ProfitlyticsLogo.jsx';
import {
  BarChart3,
  Calculator,
  Plus,
  Trash2,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Share2,
  Download,
  Upload,
  RotateCcw,
  Check,
  AlertTriangle,
  Target,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  Lightbulb,
  DollarSign,
  CheckCircle2,
  Undo2,
} from 'lucide-react';
import {
  CURRENCIES,
  FEE_PRESETS,
  UNIT_EXAMPLES,
  V1_QUICK_PRESETS,
  DEFAULT_V1_STATE,
  getCurrencyByCode,
  convertCurrency,
  formatMoney,
  formatCompactMoney,
} from './utils/currencies.js';
import { calculateV1 } from './utils/v1Engine.js';
import { buildV1Recommendations } from './utils/recommendations.js';
import {
  encodeStateToHash,
  decodeStateFromSearch,
  downloadFile,
  buildV1Csv,
} from './utils/shareState.js';

const AdvancedApp = lazy(() => import('./AdvancedApp.jsx'));
const V1BreakdownChart = lazy(() => import('./components/V1BreakdownChart.jsx'));

const STORAGE_KEY = 'profitlytics_data';

function pickAlternateCurrency(baseCode, currentTarget) {
  if (currentTarget && currentTarget !== baseCode) return currentTarget;
  return baseCode === 'USD' ? 'INR' : 'USD';
}

function mergeSavedV1(raw) {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_V1_STATE);
  const base = structuredClone(DEFAULT_V1_STATE);

  // Support legacy saved currency object ({ code: 'INR' }) or new currencyCode string.
  if (typeof raw.currencyCode === 'string') base.currencyCode = raw.currencyCode;
  else if (raw.currency?.code) base.currencyCode = raw.currency.code;
  if (typeof raw.targetCurrencyCode === 'string') base.targetCurrencyCode = raw.targetCurrencyCode;

  if (raw.mode === 'total' || raw.mode === 'paid') base.mode = raw.mode;
  if (raw.totalUsers !== undefined) base.totalUsers = Math.max(0, Number(raw.totalUsers) || 0);
  if (raw.unitType && UNIT_EXAMPLES.some((u) => u.id === raw.unitType)) base.unitType = raw.unitType;
  if (raw.unitCost !== undefined) base.unitCost = Math.max(0, Number(raw.unitCost) || 0);
  if (raw.isBaselineCostsForAll !== undefined) base.isBaselineCostsForAll = Boolean(raw.isBaselineCostsForAll);
  if (raw.freeUsage !== undefined) base.freeUsage = Math.max(0, Number(raw.freeUsage) || 0);
  if (raw.freeCadence) base.freeCadence = raw.freeCadence;
  if (raw.freeModel) base.freeModel = raw.freeModel;
  if (raw.activeFreePct !== undefined) base.activeFreePct = Math.min(100, Math.max(0, Number(raw.activeFreePct) || 0));
  if (raw.newSignupsPct !== undefined) base.newSignupsPct = Math.min(100, Math.max(0, Number(raw.newSignupsPct) || 0));
  if (raw.trialDays !== undefined) base.trialDays = Math.max(1, Number(raw.trialDays) || 14);
  if (raw.commissionName) base.commissionName = raw.commissionName;
  if (raw.commissionRate !== undefined) base.commissionRate = Math.max(0, Number(raw.commissionRate) || 0);
  if (raw.flatFeePerTxn !== undefined) base.flatFeePerTxn = Math.max(0, Number(raw.flatFeePerTxn) || 0);
  if (raw.isCustomCommission !== undefined) base.isCustomCommission = Boolean(raw.isCustomCommission);
  if (raw.taxMode === 'inclusive' || raw.taxMode === 'exclusive') base.taxMode = raw.taxMode;
  if (raw.taxRatePct !== undefined) base.taxRatePct = Math.max(0, Number(raw.taxRatePct) || 0);
  if (raw.targetProfit !== undefined) base.targetProfit = Math.max(0, Number(raw.targetProfit) || 0);
  if (raw.churnRate !== undefined) base.churnRate = Math.max(0, Number(raw.churnRate) || 0);
  if (raw.cac !== undefined) base.cac = Math.max(0, Number(raw.cac) || 0);

  if (raw.expenses && typeof raw.expenses === 'object') {
    if (raw.expenses.marketing !== undefined) base.expenses.marketing = Math.max(0, Number(raw.expenses.marketing) || 0);
    if (raw.expenses.other !== undefined) base.expenses.other = Math.max(0, Number(raw.expenses.other) || 0);
  }

  if (raw.adModel && typeof raw.adModel === 'object') {
    base.adModel = {
      enabled: Boolean(raw.adModel.enabled),
      adEligiblePct: raw.adModel.adEligiblePct !== undefined ? Math.min(100, Math.max(0, Number(raw.adModel.adEligiblePct) || 0)) : 100,
      impressionsPerUser: raw.adModel.impressionsPerUser !== undefined ? Math.max(0, Number(raw.adModel.impressionsPerUser) || 0) : 20,
      rpm: raw.adModel.rpm !== undefined ? Math.max(0, Number(raw.adModel.rpm) || 0) : 0,
      fillRatePct: raw.adModel.fillRatePct !== undefined ? Math.min(100, Math.max(0, Number(raw.adModel.fillRatePct) || 0)) : 85,
      sponsorshipMonthly: raw.adModel.sponsorshipMonthly !== undefined ? Math.max(0, Number(raw.adModel.sponsorshipMonthly) || 0) : 0,
    };
  }

  if (Array.isArray(raw.plans) && raw.plans.length > 0) {
    base.plans = raw.plans.map((p, idx) => ({
      id: p.id ?? idx + 1,
      name: typeof p.name === 'string' && p.name.trim() ? p.name : `Tier ${idx + 1}`,
      price: Math.max(0, Number(p.price) || 0),
      conversionRate: Math.max(0, Number(p.conversionRate) || 0),
      usage: Math.max(0, Number(p.usage) || 0),
      paidUsers: Math.round(base.totalUsers * ((Math.max(0, Number(p.conversionRate) || 0)) / 100)),
      annualSharePct: Math.min(100, Math.max(0, Number(p.annualSharePct) || 0)),
      annualDiscountPct: Math.min(90, Math.max(0, Number(p.annualDiscountPct) || 0)),
    }));
  }

  return base;
}

const Accordion = ({ id, title, badge, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="calc-section">
      <button
        type="button"
        className="calc-section-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="calc-section-title">
          {title}
          {badge && <span className="calc-section-badge">{badge}</span>}
        </span>
        {open ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
      </button>
      {open && (
        <div id={id} className="calc-section-body">
          {children}
        </div>
      )}
    </div>
  );
};

const ProfitGauge = ({ margin }) => {
  const normalizedMargin = Math.min(Math.max(margin, -100), 100);
  const rotation = (normalizedMargin / 100) * 90;
  const pctFill = (normalizedMargin + 100) / 200;
  const strokeColor = margin >= 15 ? '#10b981' : margin >= 0 ? '#f59e0b' : '#ef4444';

  return (
    <div className="gauge-wrap">
      <svg width="200" height="106" viewBox="0 0 200 106" aria-hidden="true">
        <path d="M20,96 A80,80 0 0,1 180,96" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="12" strokeLinecap="round" />
        <path
          d="M20,96 A80,80 0 0,1 180,96"
          fill="none"
          stroke={strokeColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray="251.2"
          strokeDashoffset={251.2 * (1 - pctFill)}
        />
        <line
          x1="100"
          y1="96"
          x2={100 + 66 * Math.cos(((rotation - 90) * Math.PI) / 180)}
          y2={96 + 66 * Math.sin(((rotation - 90) * Math.PI) / 180)}
          stroke="#f8fafc"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="100" cy="96" r="5" fill="#f8fafc" />
      </svg>
      <div className="gauge-readout">
        <div className="gauge-value tabular-nums" style={{ color: strokeColor }}>
          {margin.toFixed(1)}%
        </div>
        <div className="stat-label">Net Margin</div>
      </div>
    </div>
  );
};

const ConversionFunnel = ({ total, free, paid }) => {
  const paidPercent = total > 0 ? ((paid / total) * 100).toFixed(1) : '0.0';
  return (
    <div className="funnel-mini">
      <div className="funnel-step funnel-step-total">
        <span>Total Audience</span>
        <strong className="tabular-nums">{Math.round(total).toLocaleString()}</strong>
      </div>
      <div className="funnel-step funnel-step-free">
        <span>Non-Paying Pool</span>
        <strong className="tabular-nums">{Math.round(free).toLocaleString()}</strong>
      </div>
      <div className="funnel-step funnel-step-paid">
        <span>Paid Customers</span>
        <strong className="tabular-nums">
          {Math.round(paid).toLocaleString()} ({paidPercent}%)
        </strong>
      </div>
    </div>
  );
};

const App = () => {
  const [state, setState] = useState(() => {
    if (typeof window === 'undefined') return structuredClone(DEFAULT_V1_STATE);
    const fromUrl = decodeStateFromSearch(window.location.search);
    if (fromUrl) return mergeSavedV1(fromUrl);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return mergeSavedV1(JSON.parse(saved));
    } catch {
      // Fall back to defaults on corrupt storage.
    }
    return structuredClone(DEFAULT_V1_STATE);
  });

  const [isSimulatorMode, setIsSimulatorMode] = useState(false);
  const [isAdvancedMetricsOpen, setIsAdvancedMetricsOpen] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(true);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [importError, setImportError] = useState('');
  const [expandedAnnualId, setExpandedAnnualId] = useState(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [activePresetId, setActivePresetId] = useState('');
  const [presetUndo, setPresetUndo] = useState(null);
  const fileInputRef = useRef(null);
  const exportMenuRef = useRef(null);
  const noticeTimerRef = useRef(null);
  const undoTimerRef = useRef(null);

  useEffect(() => () => {
    clearTimeout(noticeTimerRef.current);
    clearTimeout(undoTimerRef.current);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setExportMenuOpen(false);
    };
    const onDocClick = (e) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target)) {
        setExportMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDocClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDocClick);
    };
  }, []);

  // Scenario Workshop Sliders
  const [simPriceChange, setSimPriceChange] = useState(0);
  const [simConvChange, setSimConvChange] = useState(0);
  const [simChurnChange, setSimChurnChange] = useState(0);
  const [simGrowth, setSimGrowth] = useState(0);
  const [simInfraScale, setSimInfraScale] = useState(0);
  const [simCostReduction, setSimCostReduction] = useState(0);

  const [isV2Mode, setIsV2Mode] = useState(() => {
    return typeof window !== 'undefined' && (window.location.hash === '#v2' || window.location.search.includes('v2=true'));
  });

  useEffect(() => {
    const handleHash = () => {
      setIsV2Mode(window.location.hash === '#v2' || window.location.search.includes('v2=true'));
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Persist every field including intentional 0 values (keep legacy currency object for V2 compat).
  useEffect(() => {
    try {
      const cur = getCurrencyByCode(state.currencyCode);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, currency: cur }));
    } catch {
      // Ignore storage errors in private browsing.
    }
  }, [state]);

  const showNotice = (msg, durationMs = 2600) => {
    clearTimeout(noticeTimerRef.current);
    setToastMsg(msg);
    noticeTimerRef.current = setTimeout(() => setToastMsg((prev) => (prev === msg ? '' : prev)), durationMs);
  };

  const currency = getCurrencyByCode(state.currencyCode);
  const targetCurrency = getCurrencyByCode(state.targetCurrencyCode);
  const unitMeta = UNIT_EXAMPLES.find((u) => u.id === state.unitType) || UNIT_EXAMPLES[0];

  const applyQuickPreset = (preset) => {
    const prevSnapshot = { state: structuredClone(state), activePresetId };
    const nextMerged = mergeSavedV1({ ...structuredClone(DEFAULT_V1_STATE), ...preset.state });
    nextMerged.targetCurrencyCode = pickAlternateCurrency(nextMerged.currencyCode, nextMerged.targetCurrencyCode);
    setState(nextMerged);
    setActivePresetId(preset.id);
    setPresetUndo(prevSnapshot);
    clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => setPresetUndo(null), 10000);
    showNotice(`Loaded ${preset.label} example`, 10000);
  };

  const handleUndoPreset = () => {
    if (!presetUndo) return;
    clearTimeout(undoTimerRef.current);
    setState(presetUndo.state);
    setActivePresetId(presetUndo.activePresetId);
    setPresetUndo(null);
    showNotice('Restored previous model');
  };

  const handleCurrencyChange = (nextCode) => {
    setState((prev) => ({
      ...prev,
      currencyCode: nextCode,
      targetCurrencyCode: pickAlternateCurrency(nextCode, prev.targetCurrencyCode),
    }));
  };

  const updateField = (field, value) => {
    setState((prev) => ({ ...prev, [field]: value }));
  };

  const updateExpense = (field, value) => {
    setState((prev) => ({ ...prev, expenses: { ...prev.expenses, [field]: Math.max(0, Number(value) || 0) } }));
  };

  const updateAd = (field, value) => {
    setState((prev) => ({ ...prev, adModel: { ...prev.adModel, [field]: value } }));
  };

  const handleTotalUsersChange = (val) => {
    const total = Math.max(0, parseFloat(val) || 0);
    setState((prev) => ({
      ...prev,
      totalUsers: total,
      plans: prev.plans.map((plan) => ({
        ...plan,
        paidUsers: Math.round(total * ((Number(plan.conversionRate) || 0) / 100)),
      })),
    }));
  };

  const handlePlanChange = (id, field, value) => {
    setState((prev) => ({
      ...prev,
      plans: prev.plans.map((plan) => {
        if (plan.id !== id) return plan;
        if (field === 'name') return { ...plan, name: value };
        const num = Math.max(0, parseFloat(value) || 0);
        const updated = { ...plan, [field]: num };
        if (field === 'conversionRate') {
          updated.paidUsers = Math.round(prev.totalUsers * (num / 100));
        } else if (field === 'paidUsers') {
          updated.conversionRate = prev.totalUsers > 0 ? (num / prev.totalUsers) * 100 : 0;
        }
        return updated;
      }),
    }));
  };

  const addPlan = () => {
    setState((prev) => {
      const nextId = prev.plans.length > 0 ? Math.max(...prev.plans.map((p) => Number(p.id) || 0)) + 1 : 1;
      return {
        ...prev,
        plans: [
          ...prev.plans,
          {
            id: nextId,
            name: `Tier ${nextId}`,
            price: currency.code === 'INR' ? 499 : 49,
            conversionRate: 1,
            usage: 50,
            paidUsers: Math.round(prev.totalUsers * 0.01),
            annualSharePct: 0,
            annualDiscountPct: 20,
          },
        ],
      };
    });
  };

  const removePlan = (id) => {
    setState((prev) => {
      if (prev.plans.length <= 1) return prev;
      return { ...prev, plans: prev.plans.filter((p) => p.id !== id) };
    });
  };

  const handlePresetChange = (val) => {
    if (val === 'custom') {
      setState((prev) => ({ ...prev, isCustomCommission: true, commissionName: 'Custom' }));
      return;
    }
    const preset = FEE_PRESETS.find((p) => p.id === val);
    if (!preset) return;
    setState((prev) => ({
      ...prev,
      isCustomCommission: false,
      commissionRate: preset.rate,
      commissionName: preset.label.split(' (')[0],
      flatFeePerTxn: preset.useCurrencyFlatFee ? currency.defaultFlatFee : 0,
    }));
  };

  const handleShareLink = async () => {
    const encoded = encodeStateToHash(state);
    if (!encoded) return showNotice('Could not encode link');
    const url = `${window.location.origin}/?m=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      showNotice('Shareable link copied to clipboard');
    } catch {
      window.history.replaceState({}, '', `/?m=${encoded}`);
      showNotice('Link placed in browser address bar');
    }
  };

  const handleExportCsv = () => {
    const csv = buildV1Csv(state, financials, currency.code);
    downloadFile(`profitlytics-${currency.code.toLowerCase()}-model.csv`, csv, 'text/csv;charset=utf-8;');
    showNotice('CSV summary downloaded');
  };

  const handleExportJson = () => {
    downloadFile(`profitlytics-model.json`, JSON.stringify(state, null, 2), 'application/json');
    showNotice('JSON backup downloaded');
  };

  const handleImportJson = (e) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        setState(mergeSavedV1(parsed));
        showNotice('Model imported from JSON');
      } catch {
        setImportError('Invalid JSON file. Use a file exported from Profitlytics.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    const fresh = structuredClone(DEFAULT_V1_STATE);
    setState(fresh);
    setActivePresetId('');
    setPresetUndo(null);
    clearTimeout(undoTimerRef.current);
    setSimPriceChange(0);
    setSimConvChange(0);
    setSimChurnChange(0);
    setSimGrowth(0);
    setSimInfraScale(0);
    setSimCostReduction(0);
    setImportError('');
    try {
      localStorage.removeItem(STORAGE_KEY);
      if (window.location.search.includes('m=')) {
        window.history.replaceState({}, '', window.location.pathname + window.location.hash);
      }
    } catch {
      // Ignore storage errors.
    }
    showNotice('Reset to default model');
  };

  const closeV2 = () => {
    setIsV2Mode(false);
    if (window.location.hash === '#v2') {
      window.history.pushState('', document.title, window.location.pathname + window.location.search);
    }
  };

  const openV2 = () => {
    setIsV2Mode(true);
    window.location.hash = 'v2';
  };

  const financials = useMemo(() => calculateV1(state), [state]);

  const projectedFinancials = useMemo(() => {
    const pTotalUsers = Math.round(state.totalUsers * (1 + simGrowth / 100));
    const pUnitCost = state.unitCost * (1 - simCostReduction / 100);
    const growthSteps = simGrowth / 10;
    const infraFactor = Math.max(0, 1 + growthSteps * (simInfraScale / 100));
    const pOther = state.expenses.other * infraFactor;
    const pMarketing = state.expenses.marketing * (1 + simGrowth / 100);
    const pChurn = Math.max(0.1, state.churnRate * (1 + simChurnChange / 100));

    const calc = calculateV1(state, {
      totalUsers: pTotalUsers,
      unitCost: pUnitCost,
      priceFactor: 1 + simPriceChange / 100,
      convFactor: 1 + simConvChange / 100,
      marketing: pMarketing,
      other: pOther,
      churnRate: pChurn,
    });

    const simInsights = [];
    if (calc.totalCost > 0 && calc.freeCost > calc.totalCost * 0.5 && !state.adModel.enabled) {
      simInsights.push({
        type: 'warning',
        label: 'Free Tier Burn',
        text: 'Free users account for over 50% of total burn. Test lowering free allowance, reducing Active Free %, or enabling ad revenue.',
      });
    }
    if (calc.profit < financials.profit && simGrowth > 0) {
      simInsights.push({
        type: 'risk',
        label: 'Scaling Risk',
        text: 'Getting more users makes your monthly loss bigger right now. Lower per-user costs or raise prices before growing.',
      });
    }
    if (calc.totalConversionPct < 2 && state.mode === 'paid') {
      simInsights.push({
        type: 'opt',
        label: 'Conversion Lever',
        text: 'Under 2% of users are paying. Convincing a few more free users to upgrade usually boosts profit faster than chasing more signups.',
      });
    }
    if (calc.profit > financials.profit && simPriceChange > 0) {
      simInsights.push({
        type: 'opportunity',
        label: 'Pricing Margin',
        text: 'This price increase brings in more profit even with the conversion drop you set.',
      });
    }

    return {
      ...calc,
      deltaProfit: calc.profit - financials.profit,
      deltaMargin: calc.margin - financials.margin,
      totalUsers: pTotalUsers,
      insights: simInsights,
    };
  }, [state, simGrowth, simCostReduction, simInfraScale, simPriceChange, simConvChange, simChurnChange, financials.profit, financials.margin]);

  const recommendationReport = useMemo(
    () => buildV1Recommendations(state, financials, currency),
    [state, financials, currency]
  );

  const activeHiddenNotes = useMemo(() => {
    const notes = [];
    if (state.mode === 'paid' && state.taxMode === 'inclusive' && state.taxRatePct > 0) {
      notes.push(`${state.taxRatePct}% GST/tax incl. (gross rev shown excl. tax)`);
    } else if (state.mode === 'paid' && state.taxRatePct > 0) {
      notes.push(`${state.taxRatePct}% tax excl.`);
    }
    if (state.activeFreePct < 100) {
      notes.push(`${state.activeFreePct}% free users active`);
    }
    if (state.freeModel === 'trial') {
      notes.push(`${state.trialDays}d trial (${state.newSignupsPct}% new/mo)`);
    } else if (state.freeCadence !== 'monthly') {
      notes.push(`Free quota: ${state.freeCadence === 'one_time' ? `once on signup (${state.newSignupsPct}% new/mo)` : state.freeCadence}`);
    }
    if (state.mode === 'paid' && state.flatFeePerTxn > 0) {
      notes.push(`+${currency.symbol}${state.flatFeePerTxn} flat fee/payment`);
    }
    if (state.adModel?.enabled) {
      notes.push('Ads/sponsors ON');
    }
    if (state.mode === 'paid' && state.targetProfit > 0) {
      notes.push(`Goal: ${formatMoney(state.targetProfit, currency.symbol)}/mo`);
    }
    return notes;
  }, [state, currency.symbol]);

  const selectedPresetId = useMemo(() => {
    if (state.isCustomCommission) return 'custom';
    const hit = FEE_PRESETS.find((p) => p.rate !== null && p.rate === state.commissionRate && p.label.toLowerCase().includes(state.commissionName.toLowerCase().split(' ')[0]));
    return hit ? hit.id : 'custom';
  }, [state.isCustomCommission, state.commissionRate, state.commissionName]);

  const chartData = useMemo(() => {
    let entries;
    if (state.mode === 'total') {
      entries = [
        { label: 'Ad/Sponsor Rev', val: financials.totalInflow, color: '#38bdf8', keepZero: false },
        { label: 'Free User Cost', val: financials.freeCost, color: '#ef4444', keepZero: false },
        { label: 'Fixed Costs', val: financials.expenses, color: '#f59e0b', keepZero: false },
        { label: 'Net Result', val: financials.profit, color: financials.profit >= 0 ? '#10b981' : '#ef4444', keepZero: true },
      ];
    } else {
      entries = [
        { label: 'Gross Rev', val: financials.revenue, color: '#6366f1', keepZero: true },
        { label: 'Ads/Sponsor', val: financials.adRevenue + financials.sponsorshipRevenue, color: '#38bdf8', keepZero: false },
        { label: 'Fees', val: financials.totalFees, color: '#f59e0b', keepZero: false },
        { label: 'Paid Cost', val: financials.paidUsageCost, color: '#fb7185', keepZero: false },
        { label: 'Free Cost', val: financials.freeCost, color: '#ef4444', keepZero: false },
        { label: 'Fixed Costs', val: financials.expenses, color: '#eab308', keepZero: false },
        { label: 'Net Profit', val: financials.profit, color: financials.profit >= 0 ? '#10b981' : '#ef4444', keepZero: true },
      ];
    }
    const visible = entries.filter((e) => e.keepZero || Math.abs(e.val) > 0.001);
    return {
      labels: visible.map((e) => e.label),
      datasets: [{
        label: `Monthly (${currency.code})`,
        data: visible.map((e) => e.val),
        backgroundColor: visible.map((e) => e.color),
        borderRadius: 6,
      }],
    };
  }, [state.mode, financials, currency.code]);

  const verdictSummary = useMemo(() => {
    if (state.mode === 'total') {
      return {
        tone: financials.profit >= 0 ? 'pos' : 'neutral',
        headline: financials.profit >= 0
          ? `Pre-revenue check: non-subscription income covers your ${formatMoney(financials.totalCost, currency.symbol)}/mo cost.`
          : `Pre-revenue check: serving ${state.totalUsers.toLocaleString()} users costs ${formatMoney(financials.totalCost, currency.symbol)}/mo with no paid plans yet.`,
        detail: financials.freeCost > 0
          ? `Free ${unitMeta.plural} make up ${formatMoney(financials.freeCost, currency.symbol)}/mo of that bill.`
          : 'Add your expected cost per user or fixed monthly bills to estimate runway.',
      };
    }
    const costs = [
      { label: 'free users', val: financials.freeCost },
      { label: 'payment fees', val: financials.totalFees },
      { label: 'paid user usage', val: financials.paidUsageCost },
      { label: 'fixed bills', val: financials.expenses },
    ].sort((a, b) => b.val - a.val);
    const biggest = costs[0]?.val > 0 ? costs[0] : null;
    const isProfit = financials.profit > 0;
    const isThin = isProfit && financials.margin < 15;
    const isBreakEven = financials.profit === 0;
    const diffUsers = financials.breakEven && !financials.breakEven.unreachable && !financials.breakEven.alreadyMet
      ? Math.max(0, financials.breakEven.users - financials.totalPaidUsers)
      : 0;

    return {
      tone: isThin ? 'neutral' : isProfit ? 'pos' : isBreakEven ? 'neutral' : 'neg',
      kind: isThin ? 'thin' : isProfit ? 'profit' : isBreakEven ? 'breakeven' : 'loss',
      headline: isProfit
        ? `You bring in ${formatMoney(financials.totalInflow, currency.symbol)}/mo and spend ${formatMoney(financials.totalCost, currency.symbol)}/mo, keeping ${formatMoney(financials.profit, currency.symbol)}/mo.`
        : isBreakEven
          ? `You bring in ${formatMoney(financials.totalInflow, currency.symbol)}/mo and spend ${formatMoney(financials.totalCost, currency.symbol)}/mo, breaking even at ${currency.symbol}0/mo.`
          : `You bring in ${formatMoney(financials.totalInflow, currency.symbol)}/mo and spend ${formatMoney(financials.totalCost, currency.symbol)}/mo, losing ${formatMoney(Math.abs(financials.profit), currency.symbol)}/mo.`,
      detail: isProfit
        ? biggest
          ? `Biggest expense: ${biggest.label} (${formatMoney(biggest.val, currency.symbol)}/mo).`
          : 'All modeled costs are covered.'
        : isBreakEven
          ? 'Revenue matches total modeled costs. One extra paid user or lower cost tips this profitable.'
          : financials.breakEven?.unreachable
            ? 'Your price does not cover per-user cost and fees yet, so adding more users increases the loss.'
            : `${biggest ? `Biggest cost: ${biggest.label} (${formatMoney(biggest.val, currency.symbol)}/mo). ` : ''}Convert ${diffUsers.toLocaleString()} more ${diffUsers === 1 ? 'user' : 'users'} (${financials.breakEven.users.toLocaleString()} total, ${financials.breakEven.conversion.toFixed(1)}% of your audience) to break even.`,
    };
  }, [state.mode, state.totalUsers, financials, currency.symbol, unitMeta.plural]);

  if (isV2Mode) {
    return (
      <Suspense
        fallback={
          <div className="card" style={{ width: '100%', maxWidth: '1380px', padding: '2.5rem', textAlign: 'center' }}>
            <p className="field-hint">Loading V2 Studio...</p>
          </div>
        }
      >
        <AdvancedApp
          onBack={closeV2}
          v1Data={{ ...state, currency, financials }}
        />
      </Suspense>
    );
  }

  return (
    <div className={`dashboard ${isSimulatorMode ? 'simulator-active' : ''}`}>
      <aside className="card inputs-sidebar" aria-label="Calculator inputs">
        <div className="sidebar-top-row">
          <div className="sidebar-brand-group">
            <ProfitlyticsLogo size={24} title="" />
            <span className="sidebar-brand-title">Model Inputs</span>
          </div>
          <button type="button" className="reset-link-btn" onClick={handleReset} title="Reset all inputs to defaults">
            <RotateCcw size={13} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mode-toggle" role="group" aria-label="Calculation mode">
          <button
            type="button"
            className={`mode-btn ${state.mode === 'total' ? 'active' : ''}`}
            aria-pressed={state.mode === 'total'}
            onClick={() => updateField('mode', 'total')}
          >
            Pre-revenue
          </button>
          <button
            type="button"
            className={`mode-btn ${state.mode === 'paid' ? 'active' : ''}`}
            aria-pressed={state.mode === 'paid'}
            onClick={() => updateField('mode', 'paid')}
          >
            With paid plans
          </button>
        </div>
        <p className="field-hint" style={{ marginTop: '-0.85rem', marginBottom: '0.65rem' }}>
          {state.mode === 'total'
            ? 'Estimate total monthly operating and fixed burn before launching paid plans.'
            : 'Model subscription revenue, fees, user costs, break-even, and net profit separately.'}
        </p>

        {/* Section 1: Basics & Users (kept ultra-simple for first-time builders) */}
        <Accordion id="sec-audience" title="1. Basics & Users" defaultOpen={true}>
          <div className="input-grid-2">
            <div className="input-group">
              <label htmlFor="v1-currency">Currency</label>
              <select
                id="v1-currency"
                value={state.currencyCode}
                onChange={(e) => handleCurrencyChange(e.target.value)}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label htmlFor="v1-unit-type">What is 1 unit?</label>
              <select
                id="v1-unit-type"
                value={state.unitType || 'unit'}
                onChange={(e) => updateField('unitType', e.target.value)}
              >
                {UNIT_EXAMPLES.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="field-hint">{unitMeta.hint}.</p>

          <div className="input-grid-2">
            <div className="input-group">
              <label htmlFor="v1-total-users">Total Users</label>
              <input
                id="v1-total-users"
                type="number"
                min="0"
                value={state.totalUsers}
                onChange={(e) => handleTotalUsersChange(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label htmlFor="v1-unit-cost">{state.unitType === 'unit' ? `Cost per unit (${currency.symbol})` : `Cost per ${unitMeta.singular} (${currency.symbol})`}</label>
              <input
                id="v1-unit-cost"
                type="number"
                min="0"
                step="0.01"
                value={state.unitCost}
                onChange={(e) => updateField('unitCost', Math.max(0, parseFloat(e.target.value) || 0))}
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="v1-free-usage-basic">
              {state.unitType === 'user'
                ? 'Free usage multiplier per user (usually 1)'
                : `Free ${unitMeta.plural} per user (${state.freeCadence === 'one_time' ? 'on signup' : state.freeCadence})`}
            </label>
            <input
              id="v1-free-usage-basic"
              type="number"
              min="0"
              step="0.5"
              value={state.freeUsage}
              onChange={(e) => updateField('freeUsage', Math.max(0, parseFloat(e.target.value) || 0))}
            />
          </div>

          {state.mode === 'paid' && (
            <div className="input-group">
              <span className="field-label-text">How do free users count?</span>
              <div className="mode-toggle compact" role="group" aria-label="User cost model">
                <button
                  type="button"
                  className={`mode-btn ${!state.isBaselineCostsForAll ? 'active' : ''}`}
                  aria-pressed={!state.isBaselineCostsForAll}
                  onClick={() => updateField('isBaselineCostsForAll', false)}
                >
                  Separate
                </button>
                <button
                  type="button"
                  className={`mode-btn ${state.isBaselineCostsForAll ? 'active' : ''}`}
                  aria-pressed={state.isBaselineCostsForAll}
                  onClick={() => updateField('isBaselineCostsForAll', true)}
                >
                  Base + Paid
                </button>
              </div>
              <p className="field-hint">
                {state.isBaselineCostsForAll
                  ? 'Everyone uses the free quota first (even people who later pay). Paid plan usage gets added on top.'
                  : 'Only free users use the free quota. Once someone pays, you only count their paid plan usage.'}
              </p>
            </div>
          )}
        </Accordion>

        {/* Section 2: Your Price & Paying Users */}
        {state.mode === 'paid' && (
          <Accordion id="sec-tiers" title="2. Price & Paying Users" badge={`${state.plans.length}`} defaultOpen={true}>
            {financials.totalConvWarning && (
              <div className="inline-warning" role="alert">
                <AlertTriangle size={14} aria-hidden="true" />
                <span>Combined tier conversion is {financials.totalConvRateSum.toFixed(1)}% (over 100%). Check your mix.</span>
              </div>
            )}

            <div className="tiers-stack">
              {state.plans.map((plan) => {
                const isAnnualOpen = expandedAnnualId === plan.id;
                return (
                  <div key={plan.id} className="tier-row">
                    <div className="tier-row-head">
                      <label htmlFor={`plan-name-${plan.id}`} className="sr-only">Tier name</label>
                      <input
                        id={`plan-name-${plan.id}`}
                        type="text"
                        className="tier-name-input"
                        value={plan.name}
                        onChange={(e) => handlePlanChange(plan.id, 'name', e.target.value)}
                      />
                      <button
                        type="button"
                        className="icon-danger-btn"
                        aria-label={`Remove ${plan.name}`}
                        disabled={state.plans.length <= 1}
                        onClick={() => removePlan(plan.id)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="input-grid-2">
                      <div>
                        <label htmlFor={`plan-price-${plan.id}`}>Price ({currency.symbol}/mo)</label>
                        <input
                          id={`plan-price-${plan.id}`}
                          type="number"
                          min="0"
                          value={plan.price}
                          onChange={(e) => handlePlanChange(plan.id, 'price', e.target.value)}
                        />
                      </div>
                      <div>
                        <label htmlFor={`plan-usage-${plan.id}`}>
                          {state.unitType === 'user' ? 'Usage multiplier' : `${unitMeta.plural} / mo`}
                        </label>
                        <input
                          id={`plan-usage-${plan.id}`}
                          type="number"
                          min="0"
                          value={plan.usage}
                          onChange={(e) => handlePlanChange(plan.id, 'usage', e.target.value)}
                        />
                      </div>
                      <div>
                        <label htmlFor={`plan-conv-${plan.id}`}>Conv %</label>
                        <input
                          id={`plan-conv-${plan.id}`}
                          type="number"
                          min="0"
                          step="0.1"
                          value={plan.conversionRate}
                          onChange={(e) => handlePlanChange(plan.id, 'conversionRate', e.target.value)}
                        />
                      </div>
                      <div>
                        <label htmlFor={`plan-users-${plan.id}`}>Users</label>
                        <input
                          id={`plan-users-${plan.id}`}
                          type="number"
                          min="0"
                          value={plan.paidUsers}
                          onChange={(e) => handlePlanChange(plan.id, 'paidUsers', e.target.value)}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      className="tier-annual-toggle"
                      aria-expanded={isAnnualOpen}
                      onClick={() => setExpandedAnnualId(isAnnualOpen ? null : plan.id)}
                    >
                      {isAnnualOpen ? 'Hide annual billing mix' : `Annual billing mix (${plan.annualSharePct || 0}%)`}
                    </button>

                    {isAnnualOpen && (
                      <div className="input-grid-2 tier-annual-grid">
                        <div>
                          <label htmlFor={`plan-ann-share-${plan.id}`}>Annual share %</label>
                          <input
                            id={`plan-ann-share-${plan.id}`}
                            type="number"
                            min="0"
                            max="100"
                            value={plan.annualSharePct || 0}
                            onChange={(e) => handlePlanChange(plan.id, 'annualSharePct', Math.min(100, parseFloat(e.target.value) || 0))}
                          />
                        </div>
                        <div>
                          <label htmlFor={`plan-ann-disc-${plan.id}`}>Annual disc. %</label>
                          <input
                            id={`plan-ann-disc-${plan.id}`}
                            type="number"
                            min="0"
                            max="90"
                            value={plan.annualDiscountPct ?? 20}
                            onChange={(e) => handlePlanChange(plan.id, 'annualDiscountPct', Math.min(90, parseFloat(e.target.value) || 0))}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button type="button" className="add-tier-btn" onClick={addPlan}>
              <Plus size={14} aria-hidden="true" />
              <span>Add subscription tier</span>
            </button>
          </Accordion>
        )}

        {/* Section 3: Monthly Bills & Store Fee (always visible for beginners) */}
        <Accordion id="sec-expenses" title="3. Monthly Bills & Store Fee" defaultOpen={true}>
          {state.mode === 'paid' && (
            <div className="input-group">
              <label htmlFor="v1-fee-preset">Payment / App Store Fee</label>
              <select id="v1-fee-preset" value={selectedPresetId} onChange={(e) => handlePresetChange(e.target.value)}>
                {FEE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              {state.isCustomCommission && (
                <div style={{ marginTop: '0.5rem' }}>
                  <label htmlFor="v1-comm-pct">Custom fee (%)</label>
                  <input
                    id="v1-comm-pct"
                    type="number"
                    min="0"
                    step="0.1"
                    value={state.commissionRate}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        isCustomCommission: true,
                        commissionName: 'Custom',
                        commissionRate: Math.max(0, parseFloat(e.target.value) || 0),
                      }))
                    }
                  />
                </div>
              )}
            </div>
          )}

          <div className="input-grid-2">
            <div className="input-group">
              <label htmlFor="v1-mkt">Marketing / Ads ({currency.symbol}/mo)</label>
              <input
                id="v1-mkt"
                type="number"
                min="0"
                value={state.expenses.marketing}
                onChange={(e) => updateExpense('marketing', e.target.value)}
              />
            </div>
            <div className="input-group">
              <label htmlFor="v1-fixed">Servers &amp; Tools ({currency.symbol})</label>
              <input
                id="v1-fixed"
                type="number"
                min="0"
                value={state.expenses.other}
                onChange={(e) => updateExpense('other', e.target.value)}
              />
            </div>
          </div>
        </Accordion>

        {/* Single calm toggle for power options so first-time builders aren't overwhelmed */}
        <button
          type="button"
          className={`more-options-toggle ${showMoreOptions ? 'open' : ''}`}
          aria-expanded={showMoreOptions}
          onClick={() => setShowMoreOptions((v) => !v)}
        >
          <span>{showMoreOptions ? 'Hide extra options' : '+ More options (trials, tax, ads, what-if)'}</span>
          {!showMoreOptions && activeHiddenNotes.length > 0 && (
            <span className="calc-section-badge">{activeHiddenNotes.length} active</span>
          )}
        </button>

        {showMoreOptions && (
          <>
            <Accordion id="sec-free" title="Free Tier & Trial Rules" badge={state.freeCadence === 'one_time' ? 'One-time' : state.freeModel === 'trial' ? `${state.trialDays}d trial` : state.freeCadence} defaultOpen={state.activeFreePct < 100 || state.freeModel === 'trial' || state.freeCadence !== 'monthly'}>
              <div className="input-group">
                <span className="field-label-text">Access Structure</span>
                <div className="mode-toggle compact" role="group" aria-label="Free tier access model">
                  <button
                    type="button"
                    className={`mode-btn ${state.freeModel === 'freemium' ? 'active' : ''}`}
                    aria-pressed={state.freeModel === 'freemium'}
                    onClick={() => updateField('freeModel', 'freemium')}
                  >
                    Freemium
                  </button>
                  <button
                    type="button"
                    className={`mode-btn ${state.freeModel === 'trial' ? 'active' : ''}`}
                    aria-pressed={state.freeModel === 'trial'}
                    onClick={() => updateField('freeModel', 'trial')}
                  >
                    Free Trial
                  </button>
                </div>
              </div>

              <div className="input-grid-2">
                <div className="input-group">
                  <label htmlFor="v1-free-cadence">Resets</label>
                  <select
                    id="v1-free-cadence"
                    value={state.freeCadence}
                    onChange={(e) => updateField('freeCadence', e.target.value)}
                  >
                    <option value="monthly">Every month</option>
                    <option value="weekly">Every week (x4.33)</option>
                    <option value="daily">Every day (x30)</option>
                    <option value="one_time">Once on signup</option>
                  </select>
                </div>
                <div className="input-group">
                  <label htmlFor="v1-active-free">Active free users (%)</label>
                  <input
                    id="v1-active-free"
                    type="number"
                    min="0"
                    max="100"
                    value={state.activeFreePct}
                    onChange={(e) => updateField('activeFreePct', Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
                  />
                </div>
              </div>

              {(state.freeModel === 'trial' || state.freeCadence === 'one_time') && (
                <div className="input-grid-2">
                  <div className="input-group">
                    <label htmlFor="v1-new-signups">New signups / mo (%)</label>
                    <input
                      id="v1-new-signups"
                      type="number"
                      min="0"
                      max="100"
                      value={state.newSignupsPct}
                      onChange={(e) => updateField('newSignupsPct', Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
                    />
                  </div>
                  {state.freeModel === 'trial' && state.freeCadence !== 'one_time' && (
                    <div className="input-group">
                      <label htmlFor="v1-trial-days">Trial Length (days)</label>
                      <input
                        id="v1-trial-days"
                        type="number"
                        min="1"
                        max="90"
                        value={state.trialDays}
                        onChange={(e) => updateField('trialDays', Math.max(1, parseInt(e.target.value, 10) || 14))}
                      />
                    </div>
                  )}
                </div>
              )}

              <p className="field-hint tabular-nums">
                Counting {financials.freeUsersToCharge.toLocaleString()} active free users = {formatMoney(financials.freeCost, currency.symbol, 2)}/mo. Lower Active Free % if idle signups cost nothing.
              </p>
            </Accordion>

            {state.mode === 'paid' && (
              <Accordion id="sec-fees" title="Tax / GST, Flat Fee & Goal" defaultOpen={state.taxRatePct > 0 || state.flatFeePerTxn > 0 || state.targetProfit > 0}>
                <div className="input-grid-2">
                  <div className="input-group">
                    <label htmlFor="v1-comm-pct-adv">Fee (%)</label>
                    <input
                      id="v1-comm-pct-adv"
                      type="number"
                      min="0"
                      step="0.1"
                      value={state.commissionRate}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          isCustomCommission: true,
                          commissionName: 'Custom',
                          commissionRate: Math.max(0, parseFloat(e.target.value) || 0),
                        }))
                      }
                    />
                  </div>
                  <div className="input-group">
                    <label htmlFor="v1-flat-fee">Flat fee / payment ({currency.symbol})</label>
                    <input
                      id="v1-flat-fee"
                      type="number"
                      min="0"
                      step="0.05"
                      value={state.flatFeePerTxn}
                      onChange={(e) => updateField('flatFeePerTxn', Math.max(0, parseFloat(e.target.value) || 0))}
                    />
                  </div>
                </div>

                <div className="input-grid-2">
                  <div className="input-group">
                    <label htmlFor="v1-tax-mode">Price includes tax?</label>
                    <select id="v1-tax-mode" value={state.taxMode} onChange={(e) => updateField('taxMode', e.target.value)}>
                      <option value="exclusive">No (added on top)</option>
                      <option value="inclusive">Yes (GST/VAT inside)</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label htmlFor="v1-tax-rate">Tax Rate (%)</label>
                    <input
                      id="v1-tax-rate"
                      type="number"
                      min="0"
                      max="50"
                      step="0.5"
                      value={state.taxRatePct}
                      onChange={(e) => updateField('taxRatePct', Math.min(50, Math.max(0, parseFloat(e.target.value) || 0)))}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="v1-target-profit">Target Monthly Profit ({currency.symbol})</label>
                  <input
                    id="v1-target-profit"
                    type="number"
                    min="0"
                    value={state.targetProfit}
                    onChange={(e) => updateField('targetProfit', Math.max(0, parseFloat(e.target.value) || 0))}
                  />
                  <p className="field-hint">Shows how many paid users you need to earn this much per month.</p>
                </div>
              </Accordion>
            )}

            <Accordion id="sec-ads" title="Ad & Sponsorship Revenue" badge={state.adModel.enabled ? 'On' : 'Off'} defaultOpen={state.adModel.enabled}>
              <label className="switch-row" htmlFor="v1-ads-enabled">
                <span>Model ad revenue on free users</span>
                <input
                  id="v1-ads-enabled"
                  type="checkbox"
                  className="native-checkbox"
                  checked={state.adModel.enabled}
                  onChange={(e) => updateAd('enabled', e.target.checked)}
                />
              </label>

              {state.adModel.enabled && (
                <>
                  <div className="input-grid-2">
                    <div className="input-group">
                      <label htmlFor="v1-ad-elig">Ad-eligible free %</label>
                      <input
                        id="v1-ad-elig"
                        type="number"
                        min="0"
                        max="100"
                        value={state.adModel.adEligiblePct}
                        onChange={(e) => updateAd('adEligiblePct', Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
                      />
                    </div>
                    <div className="input-group">
                      <label htmlFor="v1-ad-imp">Views / user / mo</label>
                      <input
                        id="v1-ad-imp"
                        type="number"
                        min="0"
                        value={state.adModel.impressionsPerUser}
                        onChange={(e) => updateAd('impressionsPerUser', Math.max(0, parseFloat(e.target.value) || 0))}
                      />
                    </div>
                    <div className="input-group">
                      <label htmlFor="v1-ad-rpm">Earned per 1,000 views</label>
                      <input
                        id="v1-ad-rpm"
                        type="number"
                        min="0"
                        step="0.1"
                        value={state.adModel.rpm}
                        onChange={(e) => updateAd('rpm', Math.max(0, parseFloat(e.target.value) || 0))}
                      />
                    </div>
                    <div className="input-group">
                      <label htmlFor="v1-ad-fill">Ads filled (%)</label>
                      <input
                        id="v1-ad-fill"
                        type="number"
                        min="0"
                        max="100"
                        value={state.adModel.fillRatePct}
                        onChange={(e) => updateAd('fillRatePct', Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
                      />
                    </div>
                  </div>
                  <div className="input-group">
                    <label htmlFor="v1-ad-sponsor">Monthly Sponsorships ({currency.symbol})</label>
                    <input
                      id="v1-ad-sponsor"
                      type="number"
                      min="0"
                      value={state.adModel.sponsorshipMonthly}
                      onChange={(e) => updateAd('sponsorshipMonthly', Math.max(0, parseFloat(e.target.value) || 0))}
                    />
                  </div>
                  <p className="field-hint">Ad payouts vary by country and niche. Use your own rough estimate.</p>
                </>
              )}
            </Accordion>

            <Accordion id="sec-advanced" title="Churn, CAC & What-If Sliders">
              <div className="input-grid-2">
                <div className="input-group">
                  <label htmlFor="v1-churn">Monthly Cancel % (Churn)</label>
                  <input
                    id="v1-churn"
                    type="number"
                    min="0"
                    step="0.1"
                    value={state.churnRate}
                    onChange={(e) => updateField('churnRate', Math.max(0, parseFloat(e.target.value) || 0))}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="v1-cac">Cost to win 1 buyer ({currency.symbol})</label>
                  <input
                    id="v1-cac"
                    type="number"
                    min="0"
                    value={state.cac}
                    onChange={(e) => updateField('cac', Math.max(0, parseFloat(e.target.value) || 0))}
                  />
                </div>
              </div>
              <label className="switch-row" htmlFor="v1-adv-metrics">
                <span>Show LTV / CAC / Payback</span>
                <input
                  id="v1-adv-metrics"
                  type="checkbox"
                  className="native-checkbox"
                  checked={isAdvancedMetricsOpen}
                  onChange={(e) => setIsAdvancedMetricsOpen(e.target.checked)}
                />
              </label>
              <label className="switch-row" htmlFor="v1-sim-toggle">
                <span>Split-screen Scenario Workshop</span>
                <input
                  id="v1-sim-toggle"
                  type="checkbox"
                  className="native-checkbox"
                  checked={isSimulatorMode}
                  onChange={(e) => setIsSimulatorMode(e.target.checked)}
                />
              </label>
            </Accordion>
          </>
        )}

        {isSimulatorMode && (
          <div className="sim-panel-inline">
            <div className="sim-panel-head">
              <strong>Scenario Sliders</strong>
              <button
                type="button"
                className="reset-link-btn"
                onClick={() => {
                  setSimPriceChange(0);
                  setSimConvChange(0);
                  setSimChurnChange(0);
                  setSimGrowth(0);
                  setSimInfraScale(0);
                  setSimCostReduction(0);
                }}
              >
                Reset sliders
              </button>
            </div>
            <label htmlFor="sim-growth" className="control-label">
              <span>User Growth</span>
              <span className="tabular-nums">{simGrowth >= 0 ? `+${simGrowth}` : simGrowth}%</span>
            </label>
            <input id="sim-growth" type="range" className="sim-slider" min="-50" max="500" step="10" value={simGrowth} onChange={(e) => setSimGrowth(parseInt(e.target.value, 10))} />

            <label htmlFor="sim-price" className="control-label">
              <span>Price Shift</span>
              <span className="tabular-nums">{simPriceChange >= 0 ? `+${simPriceChange}` : simPriceChange}%</span>
            </label>
            <input id="sim-price" type="range" className="sim-slider" min="-50" max="100" step="5" value={simPriceChange} onChange={(e) => setSimPriceChange(parseInt(e.target.value, 10))} />

            <label htmlFor="sim-conv" className="control-label">
              <span>Conversion Shift</span>
              <span className="tabular-nums">{simConvChange >= 0 ? `+${simConvChange}` : simConvChange}%</span>
            </label>
            <input id="sim-conv" type="range" className="sim-slider" min="-50" max="50" step="1" value={simConvChange} onChange={(e) => setSimConvChange(parseInt(e.target.value, 10))} />

            <label htmlFor="sim-cost-red" className="control-label">
              <span>Unit Cost Reduction</span>
              <span className="tabular-nums">{simCostReduction}%</span>
            </label>
            <input id="sim-cost-red" type="range" className="sim-slider" min="0" max="80" step="5" value={simCostReduction} onChange={(e) => setSimCostReduction(parseInt(e.target.value, 10))} />

            <label htmlFor="sim-infra" className="control-label">
              <span>Infra Scaling Penalty / 10% growth</span>
              <span className="tabular-nums">{simInfraScale}%</span>
            </label>
            <input id="sim-infra" type="range" className="sim-slider" min="0" max="100" step="10" value={simInfraScale} onChange={(e) => setSimInfraScale(parseInt(e.target.value, 10))} />

            <label htmlFor="sim-churn" className="control-label">
              <span>Churn Shift</span>
              <span className="tabular-nums">{simChurnChange >= 0 ? `+${simChurnChange}` : simChurnChange}%</span>
            </label>
            <input id="sim-churn" type="range" className="sim-slider" min="-50" max="100" step="5" value={simChurnChange} onChange={(e) => setSimChurnChange(parseInt(e.target.value, 10))} />
          </div>
        )}

        <div className="sidebar-footer-cta">
          <button type="button" id="v2-studio-btn" className="sidebar-v2-btn" onClick={openV2}>
            <TrendingUp size={15} aria-hidden="true" />
            <span>Open V2 Studio (12-Month Projections)</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        {/* Calm Example Presets + Decluttered Share/Export Toolbar */}
        <div className="calc-toolbar" role="toolbar" aria-label="Examples and model actions">
          <div className="quick-presets-bar">
            <span className="toolbar-hint">Try an example:</span>
            {V1_QUICK_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`preset-chip ${activePresetId === preset.id ? 'active' : ''}`}
                title={preset.desc}
                onClick={() => applyQuickPreset(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="calc-toolbar-btns">
            {toastMsg && (
              <span className="toolbar-notice" role="status">
                <Check size={14} aria-hidden="true" />
                <span>{toastMsg}</span>
                {presetUndo && (
                  <button type="button" className="toolbar-undo-btn" onClick={handleUndoPreset}>
                    <Undo2 size={12} aria-hidden="true" />
                    <span>Undo</span>
                  </button>
                )}
              </span>
            )}
            <button type="button" className="tool-chip-btn" onClick={handleShareLink}>
              <Share2 size={14} aria-hidden="true" />
              <span>Share</span>
            </button>
            <div className="export-menu-wrap" ref={exportMenuRef}>
              <button
                type="button"
                className="tool-chip-btn"
                aria-expanded={exportMenuOpen}
                aria-haspopup="menu"
                onClick={() => setExportMenuOpen((v) => !v)}
              >
                <Download size={14} aria-hidden="true" />
                <span>Export</span>
                <ChevronDown size={13} aria-hidden="true" />
              </button>
              {exportMenuOpen && (
                <div className="export-dropdown" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      handleExportCsv();
                      setExportMenuOpen(false);
                    }}
                  >
                    <Download size={13} aria-hidden="true" /> Download CSV table
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      handleExportJson();
                      setExportMenuOpen(false);
                    }}
                  >
                    <Download size={13} aria-hidden="true" /> Save backup (JSON)
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setExportMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                  >
                    <Upload size={13} aria-hidden="true" /> Load backup (JSON)
                  </button>
                </div>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept=".json,application/json" className="sr-only" onChange={handleImportJson} />
          </div>
        </div>
        {importError && <div className="toolbar-err" role="alert">{importError}</div>}

        {!isSimulatorMode ? (
          <>
            {activeHiddenNotes.length > 0 && (
              <div className="active-notes-bar" aria-label="Active extra assumptions">
                <span className="active-notes-label">Active extras:</span>
                {activeHiddenNotes.map((note) => (
                  <button
                    key={note}
                    type="button"
                    className="active-note-chip"
                    onClick={() => setShowMoreOptions(true)}
                    title="Click to view or edit in More options"
                  >
                    {note}
                  </button>
                ))}
              </div>
            )}

            {/* Top KPI Strip */}
            <div className="stats-grid tabular-nums">
              <div className="card stat-card stat-card-info">
                <span className="stat-label">{state.adModel.enabled ? 'GROSS REVENUE + ADS' : 'GROSS REVENUE'}</span>
                <span className={`stat-value ${financials.totalInflow > 0 ? 'text-accent' : ''}`}>{formatMoney(financials.totalInflow, currency.symbol)}</span>
                <span className="stat-sub">
                  {financials.taxCollected > 0
                    ? `Excl. ${formatMoney(financials.taxCollected, currency.symbol)} tax`
                    : state.adModel.enabled
                      ? `Subs + ${formatMoney(financials.adRevenue + financials.sponsorshipRevenue, currency.symbol)} ads`
                      : 'Before platform fees'}
                </span>
              </div>
              <div className="card stat-card">
                <span className="stat-label">NET REVENUE</span>
                <span className={`stat-value ${financials.netRevenue > 0 ? 'text-success' : ''}`}>{formatMoney(financials.netRevenue, currency.symbol)}</span>
                <span className={`stat-sub ${financials.totalFees > 0 ? 'text-warning' : ''}`}>After {formatMoney(financials.totalFees, currency.symbol)} fees</span>
              </div>
              <div className={`card stat-card ${financials.totalCost > financials.totalInflow && financials.totalCost > 0 ? 'stat-card-neg' : ''}`}>
                <span className="stat-label">TOTAL BURN (OP + FIX)</span>
                <span className={`stat-value ${financials.totalCost > 0 ? 'text-error' : ''}`}>{formatMoney(financials.totalCost, currency.symbol)}</span>
                <span className="stat-sub">
                  Ops {formatMoney(financials.freeCost + financials.paidUsageCost, currency.symbol)} · Fees {formatMoney(financials.totalFees, currency.symbol)} · Fix {formatMoney(financials.expenses, currency.symbol)}
                </span>
              </div>
              <div className={`card stat-card ${financials.profit > 0 ? 'stat-card-pos' : financials.profit < 0 ? 'stat-card-neg' : 'stat-card-warn'}`}>
                <span className="stat-label">NET PROFIT</span>
                <span className={`stat-value ${financials.profit > 0 ? 'text-success' : financials.profit < 0 ? 'text-error' : 'text-warning'}`}>
                  {financials.profit > 0 ? '+' : ''}
                  {formatMoney(financials.profit, currency.symbol)}
                </span>
                <span className="stat-sub">
                  {financials.upfrontAnnualCash > 0
                    ? `Annual cash: ${formatCompactMoney(financials.upfrontAnnualCash, currency.symbol)}`
                    : 'Revenue minus all costs'}
                </span>
              </div>
              <div className={`card stat-card ${financials.totalInflow === 0 && financials.totalCost > 0 ? 'stat-card-neg' : financials.margin > 15 ? 'stat-card-pos' : financials.margin >= 0 ? 'stat-card-warn' : 'stat-card-neg'}`}>
                <span className="stat-label">NET MARGIN (%)</span>
                <span className={`stat-value ${financials.totalInflow === 0 && financials.totalCost > 0 ? 'text-error' : financials.margin > 15 ? 'text-success' : financials.margin >= 0 ? 'text-warning' : 'text-error'}`}>
                  {financials.totalInflow === 0 ? 'No sales' : `${financials.margin.toFixed(2)}%`}
                </span>
                <span className="stat-sub">{financials.totalPaidUsers.toLocaleString()} paid ({financials.totalConversionPct.toFixed(1)}% conv.)</span>
              </div>
            </div>

            {/* Plain-English Verdict / Burndown Card right under KPIs */}
            <div className={`card verdict-card verdict-${verdictSummary.tone}`} role="status">
              <div className="verdict-head">
                <span className="verdict-title-row">
                  {verdictSummary.tone === 'pos' ? (
                    <TrendingUp size={17} className="text-success" aria-hidden="true" />
                  ) : verdictSummary.tone === 'neg' ? (
                    <DollarSign size={17} className="text-error" aria-hidden="true" />
                  ) : (
                    <AlertTriangle size={17} className="text-warning" aria-hidden="true" />
                  )}
                  <span>
                    {state.mode === 'total'
                      ? 'Pre-Revenue Cost Check'
                      : verdictSummary.kind === 'thin'
                        ? `Barely Profitable (${financials.margin.toFixed(1)}% Margin)`
                        : verdictSummary.tone === 'pos'
                          ? 'Profitable Strategy'
                          : verdictSummary.tone === 'neutral'
                            ? 'Break-Even Run Rate'
                            : 'Burndown Warning'}
                  </span>
                </span>
                <span className={`status-tag ${verdictSummary.tone === 'pos' ? 'pos' : verdictSummary.tone === 'neg' ? 'neg' : 'warn'}`}>
                  {state.mode === 'total'
                    ? 'Pre-Revenue'
                    : verdictSummary.kind === 'thin'
                      ? 'Thin margin'
                      : verdictSummary.tone === 'pos'
                        ? 'Profit'
                        : verdictSummary.tone === 'neutral'
                          ? 'Break-even'
                          : 'Loss'}
                </span>
              </div>
              <p className="verdict-headline">{verdictSummary.headline}</p>
              <p className="verdict-detail">{verdictSummary.detail}</p>
              <p className="verdict-detail tabular-nums" style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
                Breakdown: Revenue ({formatMoney(financials.totalInflow, currency.symbol)}) - Fees ({formatMoney(financials.totalFees, currency.symbol)}) - Usage Costs ({formatMoney(financials.freeCost + financials.paidUsageCost, currency.symbol)}) - Fixed Expenses ({formatMoney(financials.expenses, currency.symbol)}) = {financials.profit > 0 ? '+' : ''}{formatMoney(financials.profit, currency.symbol)}
              </p>
            </div>

            {/* Financial Breakdown Chart */}
            <div className="card chart-card">
              <div className="chart-header">
                <div className="chart-title">
                  <BarChart3 size={16} aria-hidden="true" />
                  <span>Monthly Financial Breakdown</span>
                </div>
                {state.mode === 'paid' && financials.breakEven && !financials.breakEven.unreachable && (
                  <span className="breakeven-pill tabular-nums">
                    <Target size={14} aria-hidden="true" />
                    {financials.breakEven.alreadyMet
                      ? 'Break-even: Covered by ads (0 paid needed)'
                      : `Break-even: ${financials.breakEven.conversion.toFixed(2)}% (${financials.breakEven.users.toLocaleString()} users)`}
                  </span>
                )}
              </div>
              <div className="chart-container">
                <Suspense fallback={<p className="field-hint" style={{ paddingTop: '2rem', textAlign: 'center' }}>Loading chart...</p>}>
                  <V1BreakdownChart data={chartData} currencySymbol={currency.symbol} />
                </Suspense>
              </div>
            </div>

            {/* Free-Tier Ad Offset Card (when enabled) */}
            {state.adModel.enabled && (
              <div className={`card free-ad-card ${financials.freeTierNetMargin >= 0 ? 'card-accent-pos' : 'card-accent-neg'}`}>
                <div className="chart-header">
                  <h2 className="panel-heading">Free-Tier Ad &amp; Sponsorship Offset</h2>
                  <span className={`status-tag ${financials.freeTierNetMargin >= 0 ? 'pos' : 'neg'}`}>
                    {financials.freeTierNetMargin >= 0 ? 'Ads cover free tier' : 'Net free subsidy'}
                  </span>
                </div>
                <div className="mini-kpi-row tabular-nums">
                  <div>
                    <span className="stat-label">Ad Revenue</span>
                    <div className="mini-kpi-val text-success">{formatMoney(financials.adRevenue, currency.symbol, 2)}</div>
                  </div>
                  <div>
                    <span className="stat-label">Sponsorships</span>
                    <div className={`mini-kpi-val ${financials.sponsorshipRevenue > 0 ? 'text-success' : ''}`}>{formatMoney(financials.sponsorshipRevenue, currency.symbol, 2)}</div>
                  </div>
                  <div>
                    <span className="stat-label">Free-Tier Cost</span>
                    <div className="mini-kpi-val text-error">-{formatMoney(financials.freeCost, currency.symbol, 2)}</div>
                  </div>
                  <div>
                    <span className="stat-label">Free Net Margin</span>
                    <div className={`mini-kpi-val ${financials.freeTierNetMargin >= 0 ? 'text-success' : 'text-error'}`}>
                      {formatMoney(financials.freeTierNetMargin, currency.symbol, 2)} ({financials.adCoveragePct.toFixed(0)}% covered)
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Break-Even & Target Profit Banner */}
            {state.mode === 'paid' && financials.breakEven && (
              <div
                className={`card goal-strip ${
                  financials.breakEven.unreachable
                    ? 'card-accent-neg'
                    : financials.breakEven.alreadyMet || financials.profit >= 0
                      ? 'card-accent-pos'
                      : 'card-accent-info'
                }`}
              >
                <div className="goal-block">
                  <div className="panel-heading-row">
                    <Target
                      size={16}
                      className={
                        financials.breakEven.unreachable
                          ? 'text-error'
                          : financials.breakEven.alreadyMet || financials.profit >= 0
                            ? 'text-success'
                            : 'accent-icon'
                      }
                      aria-hidden="true"
                    />
                    <h2 className="panel-heading">Break-Even Analysis</h2>
                    <span
                      className={`status-tag ${
                        financials.breakEven.unreachable
                          ? 'neg'
                          : financials.breakEven.alreadyMet || financials.profit >= 0
                            ? 'pos'
                            : 'warn'
                      }`}
                    >
                      {financials.breakEven.unreachable
                        ? 'Unreachable'
                        : financials.breakEven.alreadyMet || financials.profit >= 0
                          ? 'Reached'
                          : 'Below target'}
                    </span>
                  </div>
                  <p className="goal-text tabular-nums">
                    {financials.breakEven.unreachable
                      ? 'Cannot break even yet: fees and per-user costs eat up the whole price. Raise your price or lower costs first.'
                      : financials.breakEven.alreadyMet
                        ? 'Your ad or sponsor income already covers all your costs.'
                        : `You need ${financials.breakEven.users.toLocaleString()} paid users (${financials.breakEven.conversion.toFixed(2)}% of ${state.totalUsers.toLocaleString()}) to stop losing money.`}
                  </p>
                </div>
                {financials.targetGoal && (
                  <div className="goal-block goal-divider">
                    <div className="panel-heading-row">
                      <TrendingUp
                        size={16}
                        className={financials.targetGoal.unreachable ? 'text-error' : financials.profit >= state.targetProfit ? 'text-success' : 'accent-icon'}
                        aria-hidden="true"
                      />
                      <h2 className="panel-heading">Target: {formatMoney(state.targetProfit, currency.symbol)}/mo Profit</h2>
                      <span className={`status-tag ${financials.targetGoal.unreachable ? 'neg' : financials.profit >= state.targetProfit ? 'pos' : 'warn'}`}>
                        {financials.targetGoal.unreachable ? 'Unreachable' : financials.profit >= state.targetProfit ? 'Hit' : 'Goal'}
                      </span>
                    </div>
                    <p className="goal-text tabular-nums">
                      {financials.targetGoal.unreachable
                        ? 'Target exceeds 100% conversion of your current audience pool or has negative margin.'
                        : `Requires ${financials.targetGoal.users.toLocaleString()} paid users (${financials.targetGoal.conversion.toFixed(2)}% conversion) at the current tier mix.`}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Expandable Per-Tier Breakdown Cards + Final Totals */}
            {state.mode === 'paid' && (
              <div className="card">
                <button
                  type="button"
                  className="breakdown-toggle"
                  aria-expanded={showBreakdown}
                  onClick={() => setShowBreakdown((b) => !b)}
                >
                  <span className="chart-title">
                    <Calculator size={16} className="accent-icon" aria-hidden="true" />
                    <span>Revenue &amp; Cost Breakdown (Separately)</span>
                  </span>
                  {showBreakdown ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
                </button>
                {showBreakdown && (
                  <div className="breakdown-cards-list tabular-nums">
                    <div className={`breakdown-segment-card ${financials.freeTierNetMargin >= 0 ? 'seg-pos' : 'seg-neg'}`}>
                      <div className="breakdown-seg-name">
                        <strong>Free Users ({state.isBaselineCostsForAll ? 'Base pool' : 'Non-paying'})</strong>
                        <span>
                          {financials.freeUsersToCharge.toLocaleString()} counted ·{' '}
                          {state.unitType === 'user' && financials.unitsPerFreeUser === 1
                            ? 'fixed monthly cost/user'
                            : `${financials.unitsPerFreeUser.toFixed(1)} ${financials.unitsPerFreeUser === 1 ? unitMeta.singular : unitMeta.plural}/mo`}
                        </span>
                      </div>
                      <div className="breakdown-metric">
                        <span className="breakdown-metric-label">Revenue</span>
                        <span className={`breakdown-metric-val ${financials.adRevenue > 0 ? 'text-success' : ''}`}>
                          {formatMoney(financials.adRevenue, currency.symbol, 2)}
                        </span>
                      </div>
                      <div className="breakdown-metric">
                        <span className="breakdown-metric-label">Cost</span>
                        <span className={`breakdown-metric-val ${financials.freeCost > 0 ? 'text-error' : ''}`}>
                          {financials.freeCost > 0 ? formatMoney(financials.freeCost, currency.symbol, 2) : `${currency.symbol}0`}
                        </span>
                      </div>
                      <div className="breakdown-metric">
                        <span className="breakdown-metric-label">Profit</span>
                        <span className={`breakdown-metric-val ${financials.freeTierNetMargin >= 0 ? 'text-success' : 'text-error'}`}>
                          {financials.freeTierNetMargin > 0 ? '+' : ''}
                          {formatMoney(financials.freeTierNetMargin, currency.symbol, 2)}
                        </span>
                      </div>
                    </div>

                    {financials.planBreakdowns.map((p) => (
                      <div key={p.id} className={`breakdown-segment-card ${p.profit >= 0 ? 'seg-pos' : 'seg-neg'}`}>
                        <div className="breakdown-seg-name">
                          <strong>{p.name} ({p.conversionRate.toFixed(1)}%)</strong>
                          <span>{p.users.toLocaleString()} users active</span>
                        </div>
                        <div className="breakdown-metric">
                          <span className="breakdown-metric-label">Revenue</span>
                          <span className={`breakdown-metric-val ${p.revenue > 0 ? 'text-success' : ''}`}>
                            {formatMoney(p.revenue, currency.symbol, 2)}
                          </span>
                        </div>
                        <div className="breakdown-metric">
                          <span className="breakdown-metric-label">Cost (Op + Fee)</span>
                          <span className={`breakdown-metric-val ${p.usageCost + p.fees > 0 ? 'text-error' : ''}`}>
                            {formatMoney(p.usageCost + p.fees, currency.symbol, 2)}
                          </span>
                        </div>
                        <div className="breakdown-metric">
                          <span className="breakdown-metric-label">Profit ({p.unitMarginPct.toFixed(0)}%)</span>
                          <span className={`breakdown-metric-val ${p.profit >= 0 ? 'text-success' : 'text-error'}`}>
                            {p.profit > 0 ? '+' : ''}
                            {formatMoney(p.profit, currency.symbol, 2)}
                          </span>
                        </div>
                      </div>
                    ))}

                    <div className="breakdown-totals-card">
                      <div className="breakdown-seg-name">
                        <strong>FINAL TOTALS</strong>
                        <span>Combined monthly metrics</span>
                      </div>
                      <div className="breakdown-metric">
                        <span className="breakdown-metric-label">Tot. Revenue</span>
                        <span className={`breakdown-metric-val ${financials.totalInflow > 0 ? 'text-success' : ''}`}>
                          {formatMoney(financials.totalInflow, currency.symbol, 2)}
                        </span>
                      </div>
                      <div className="breakdown-metric">
                        <span className="breakdown-metric-label">Fees, Op &amp; Fixed</span>
                        <div className="breakdown-sub-lines">
                          <span className="text-warning">Fees: {formatMoney(financials.totalFees, currency.symbol, 2)}</span>
                          <span className="text-error">Ops: {formatMoney(financials.freeCost + financials.paidUsageCost, currency.symbol, 2)}</span>
                          {financials.expenses > 0 && (
                            <span className="text-error">Fixed: {formatMoney(financials.expenses, currency.symbol, 2)}</span>
                          )}
                        </div>
                      </div>
                      <div className="breakdown-metric">
                        <span className="breakdown-metric-label">Net Profit</span>
                        <span className={`breakdown-metric-val ${financials.profit > 0 ? 'text-success' : financials.profit < 0 ? 'text-error' : 'text-warning'}`}>
                          {financials.profit > 0 ? '+' : ''}
                          {formatMoney(financials.profit, currency.symbol, 2)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Unit Economics Strip (when toggled on) */}
            {isAdvancedMetricsOpen && state.mode === 'paid' && (
              <div className="stats-grid-3 tabular-nums">
                <div className={`card stat-card ${financials.ltv > 0 ? 'stat-card-pos' : ''}`}>
                  <span className="stat-label">LIFETIME VALUE (LTV)</span>
                  <span className={`stat-value ${financials.ltv > 0 ? 'text-success' : ''}`}>
                    {financials.ltv === Infinity ? 'Infinite' : formatMoney(financials.ltv, currency.symbol)}
                  </span>
                  <span className="stat-sub">
                    {financials.ltv === Infinity
                      ? 'Set churn > 0% for a finite LTV'
                      : `Profit-adjusted · Rev LTV: ${formatMoney(financials.ltvRevenue, currency.symbol)}`}
                  </span>
                </div>
                <div className={`card stat-card ${financials.ltvCacRatio >= 3 ? 'stat-card-pos' : financials.ltvCacRatio >= 1 ? 'stat-card-warn' : 'stat-card-neg'}`}>
                  <span className="stat-label">LTV / CAC RATIO</span>
                  <span className={`stat-value ${financials.ltvCacRatio >= 3 ? 'text-success' : financials.ltvCacRatio >= 1 ? 'text-warning' : 'text-error'}`}>
                    {financials.ltvCacRatio === Infinity ? 'Infinite' : `${financials.ltvCacRatio.toFixed(2)}x`}
                  </span>
                  <span className="stat-sub">CAC: {formatMoney(state.cac, currency.symbol)} · Healthy target: &gt; 3.0x</span>
                </div>
                <div className={`card stat-card ${financials.paybackPeriod === Infinity || financials.paybackPeriod > 18 ? 'stat-card-neg' : financials.paybackPeriod <= 12 ? 'stat-card-pos' : 'stat-card-warn'}`}>
                  <span className="stat-label">PAYBACK PERIOD</span>
                  <span className={`stat-value ${financials.paybackPeriod === Infinity || financials.paybackPeriod > 18 ? 'text-error' : financials.paybackPeriod <= 12 ? 'text-success' : 'text-warning'}`}>
                    {financials.paybackPeriod === Infinity ? 'Unreach.' : `${financials.paybackPeriod.toFixed(1)} mo`}
                  </span>
                  <span className="stat-sub">Months to recover CAC</span>
                </div>
              </div>
            )}

            {/* Honest Recommendations Card (handles loss, thin 0-15%, moderate, strong, pre-revenue, and 0 sales) */}
            <div className={`card recs-card ${recommendationReport.tone === 'pos' ? 'card-accent-pos' : recommendationReport.tone === 'neg' ? 'card-accent-neg' : recommendationReport.tone === 'info' ? 'card-accent-info' : ''}`}>
              <div className="panel-heading-row recs-head">
                {recommendationReport.tone === 'pos' ? (
                  <CheckCircle2 size={18} className="text-success" aria-hidden="true" />
                ) : recommendationReport.tone === 'neg' ? (
                  <AlertTriangle size={18} className="text-error" aria-hidden="true" />
                ) : (
                  <Lightbulb size={18} className={recommendationReport.tone === 'info' ? 'accent-icon' : 'text-warning'} aria-hidden="true" />
                )}
                <h2 className="panel-heading">{recommendationReport.heading}</h2>
                <span className={`status-tag ${recommendationReport.tone === 'pos' ? 'pos' : recommendationReport.tone === 'neg' ? 'neg' : 'warn'}`}>
                  {recommendationReport.badge}
                </span>
              </div>
              <p className="rec-body" style={{ marginBottom: recommendationReport.tips.length > 0 ? '0.85rem' : 0 }}>
                {recommendationReport.summary}
              </p>
              {recommendationReport.tips.length > 0 && (
                <div className="recs-list">
                  {recommendationReport.tips.map((rec, i) => (
                    <div key={i} className={`rec-item ${rec.priority === 'High' ? 'rec-high' : 'rec-medium'}`}>
                      <div>
                        <div className="rec-title">{rec.title}</div>
                        <p className="rec-body">{rec.text}</p>
                      </div>
                      <span className={`status-tag ${rec.priority === 'High' ? 'neg' : rec.priority === 'Low' ? 'pos' : 'warn'}`}>
                        {rec.priority} Priority
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Static Cross-Currency Converter */}
            <div className="card converter-card">
              <div className="chart-header">
                <div className="panel-heading-row">
                  <DollarSign size={18} className="text-success" aria-hidden="true" />
                  <h2 className="panel-heading">Quick Currency Conversion</h2>
                </div>
                <label htmlFor="v1-target-cur" className="sr-only">Target currency</label>
                <select
                  id="v1-target-cur"
                  className="converter-select"
                  value={state.targetCurrencyCode}
                  onChange={(e) => updateField('targetCurrencyCode', e.target.value)}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol})
                    </option>
                  ))}
                </select>
              </div>
              <div className="currency-grid tabular-nums">
                {(state.mode === 'total' && financials.totalInflow === 0
                  ? [
                      { label: 'Free User Cost', val: financials.freeCost, cls: 'text-error', isNet: false },
                      { label: 'Fixed Bills', val: financials.expenses, cls: 'text-error', isNet: false },
                      { label: 'Total Burn / mo', val: financials.totalCost, cls: 'text-error', isNet: true },
                    ]
                  : [
                      { label: state.adModel.enabled ? 'Gross Rev + Ads' : 'Gross Revenue', val: financials.totalInflow, cls: '', isNet: false },
                      { label: 'Commission / Fees', val: financials.totalFees, cls: 'text-error', isNet: false },
                      { label: 'Net Revenue (After Fees)', val: financials.netRevenue, cls: 'text-success', isNet: false },
                      { label: 'Total Cost (Op + Fix)', val: financials.totalCost, cls: 'text-error', isNet: false },
                      { label: 'Net Profit', val: financials.profit, cls: financials.profit >= 0 ? 'text-success' : 'text-error', isNet: true },
                    ]
                ).map((item) => (
                  <div
                    key={item.label}
                    className={`converter-cell ${item.isNet ? `converter-cell-net ${state.mode === 'total' ? 'neg' : financials.profit >= 0 ? 'pos' : 'neg'}` : ''}`}
                  >
                    <div className={`stat-label ${item.isNet ? (state.mode === 'total' ? 'text-error' : financials.profit >= 0 ? 'text-success' : 'text-error') : ''}`}>
                      {item.label}
                    </div>
                    <div className={`converter-val ${item.cls}`}>
                      {item.isNet && state.mode !== 'total' && financials.profit > 0 ? '+' : ''}
                      {formatMoney(convertCurrency(item.val, currency.code, targetCurrency.code), targetCurrency.symbol, 2)}
                    </div>
                  </div>
                ))}
              </div>
              <p className="field-hint converter-note">
                Converted from {currency.code} to {targetCurrency.code} using built-in sample rates (not live exchange rates).
              </p>
            </div>
          </>
        ) : (
          <div className="sim-split-grid">
            <div className="sim-column">
              <div className="comparative-header">Baseline (Current)</div>
              <div className={`card stat-card ${financials.profit > 0 ? 'stat-card-pos' : financials.profit < 0 ? 'stat-card-neg' : 'stat-card-warn'}`}>
                <span className="stat-label">Net Profit</span>
                <span className={`stat-value tabular-nums ${financials.profit > 0 ? 'text-success' : financials.profit < 0 ? 'text-error' : 'text-warning'}`}>
                  {financials.profit > 0 ? '+' : ''}
                  {formatMoney(financials.profit, currency.symbol)}
                </span>
              </div>
              <div className={`card stat-card ${financials.margin > 15 ? 'stat-card-pos' : financials.margin >= 0 ? 'stat-card-warn' : 'stat-card-neg'}`}>
                <span className="stat-label">Net Margin</span>
                <span className={`stat-value tabular-nums ${financials.margin > 15 ? 'text-success' : financials.margin >= 0 ? 'text-warning' : 'text-error'}`}>
                  {financials.margin.toFixed(1)}%
                </span>
              </div>
              <div className="card">
                <h2 className="stat-label">Conversion Funnel</h2>
                <ConversionFunnel total={state.totalUsers} free={financials.freeUsers} paid={financials.totalPaidUsers} />
              </div>
              <div className={`card ${financials.ltvCacRatio >= 3 ? 'card-accent-pos' : financials.ltvCacRatio >= 1 ? 'card-accent-warn' : 'card-accent-neg'}`}>
                <span className="stat-label">LTV / CAC Ratio</span>
                <div className={`sim-big-num tabular-nums ${financials.ltvCacRatio >= 3 ? 'text-success' : financials.ltvCacRatio >= 1 ? 'text-warning' : 'text-error'}`}>
                  {financials.ltvCacRatio === Infinity ? 'Infinite' : `${financials.ltvCacRatio.toFixed(2)}x`}
                </div>
                <p className="field-hint">
                  LTV: {financials.ltv === Infinity ? 'Infinite' : formatMoney(financials.ltv, currency.symbol)} · CAC: {formatMoney(state.cac, currency.symbol)} · Healthy target: &gt; 3.0x
                </p>
              </div>
            </div>

            <div className="sim-column">
              <div className="comparative-header accent">Simulated Scenario</div>
              <div className={`card stat-card ${projectedFinancials.deltaProfit > 0 ? 'stat-card-pos' : projectedFinancials.deltaProfit < 0 ? 'stat-card-neg' : 'stat-card-info'}`}>
                <span className="stat-label">Projected Profit</span>
                <span className={`stat-value tabular-nums ${projectedFinancials.profit > 0 ? 'text-success' : projectedFinancials.profit < 0 ? 'text-error' : 'text-warning'}`}>
                  {projectedFinancials.profit > 0 ? '+' : ''}
                  {formatMoney(projectedFinancials.profit, currency.symbol)}
                </span>
                <span className={`sim-delta tabular-nums ${projectedFinancials.deltaProfit > 0 ? 'text-success' : projectedFinancials.deltaProfit < 0 ? 'text-error' : 'text-secondary'}`}>
                  {projectedFinancials.deltaProfit > 0 ? (
                    <TrendingUp size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} aria-hidden="true" />
                  ) : projectedFinancials.deltaProfit < 0 ? (
                    <TrendingDown size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} aria-hidden="true" />
                  ) : null}
                  {projectedFinancials.deltaProfit >= 0 ? '+' : ''}
                  {formatMoney(projectedFinancials.deltaProfit, currency.symbol)} vs baseline
                </span>
              </div>
              <div className="card">
                <ProfitGauge margin={projectedFinancials.margin} />
              </div>
              <div className="card">
                <h2 className="stat-label">Simulated Funnel</h2>
                <ConversionFunnel total={projectedFinancials.totalUsers} free={projectedFinancials.freeUsers} paid={projectedFinancials.totalPaidUsers} />
              </div>
              <div className="card">
                <h2 className="stat-label">Scenario Observations</h2>
                <div className="sim-insights-stack">
                  {projectedFinancials.insights.length === 0 ? (
                    <p className="field-hint">Move the sliders on the left to test &quot;what if&quot; changes without changing your current numbers.</p>
                  ) : (
                    projectedFinancials.insights.map((ins, idx) => (
                      <div key={idx} className={`insight-alert ${ins.type}`}>
                        {ins.type === 'risk' && <AlertTriangle size={16} aria-hidden="true" />}
                        {ins.type === 'opportunity' && <TrendingUp size={16} aria-hidden="true" />}
                        {ins.type === 'warning' && <ShieldAlert size={16} aria-hidden="true" />}
                        {ins.type === 'opt' && <Target size={16} aria-hidden="true" />}
                        <div>
                          <strong>{ins.label}:</strong> {ins.text}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
