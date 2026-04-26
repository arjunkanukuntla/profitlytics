import React, { useState, useMemo, useEffect } from 'react';
import AdvancedApp from './AdvancedApp.jsx';
import { 
  BarChart3, 
  TrendingUp, 
  Calculator, 
  Users, 
  CreditCard,
  Target,
  Plus,
  Trash2,
  Settings,
  DollarSign,
  Zap,
  Lightbulb,
  AlertTriangle,
  ShieldAlert,
  ArrowLeft,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

const ProfitGauge = ({ margin }) => {
  const normalizedMargin = Math.min(Math.max(margin, -100), 100);
  const rotation = (normalizedMargin / 100) * 90; // -90 to 90 degrees
  
  return (
    <div style={{ position: 'relative', width: '100%', height: '120px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <svg width="200" height="100" viewBox="0 0 200 100">
        <path d="M20,100 A80,80 0 0,1 180,100" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="12" strokeLinecap="round" />
        <path d="M20,100 A80,80 0 0,1 180,100" fill="none" 
          stroke={margin >= 0 ? '#10b981' : '#ef4444'} 
          strokeWidth="12" 
          strokeLinecap="round"
          strokeDasharray="251.2"
          strokeDashoffset={251.2 * (1 - (Math.abs(rotation + 90) / 180))}
        />
        <line x1="100" y1="100" x2={100 + 70 * Math.cos((rotation - 90) * Math.PI / 180)} y2={100 + 70 * Math.sin((rotation - 90) * Math.PI / 180)} 
          stroke="white" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="100" r="5" fill="white" />
      </svg>
      <div style={{ marginTop: '-20px', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', fontWeight: '900', color: margin >= 0 ? '#10b981' : '#ef4444' }}>{margin.toFixed(1)}%</div>
        <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Net Margin</div>
      </div>
    </div>
  );
};

const ConversionFunnel = ({ total, free, paid }) => {
  const paidPercent = total > 0 ? (paid / total * 100).toFixed(1) : 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px 0' }}>
      <div style={{ height: '40px', background: 'rgba(99, 102, 241, 0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', padding: '0 15px', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
        <div style={{ flex: 1, fontSize: '0.75rem', fontWeight: '600' }}>TOTAL AUDIENCE</div>
        <div style={{ fontWeight: '800' }}>{Math.round(total).toLocaleString()}</div>
      </div>
      <div style={{ alignSelf: 'center', borderLeft: '1px dashed var(--glass-border)', height: '10px' }}></div>
      <div style={{ height: '40px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', display: 'flex', alignItems: 'center', padding: '0 15px', width: '90%', marginLeft: '5%', border: '1px solid var(--glass-border)' }}>
        <div style={{ flex: 1, fontSize: '0.75rem' }}>FREE USERS</div>
        <div style={{ fontWeight: '700' }}>{Math.round(free).toLocaleString()}</div>
      </div>
      <div style={{ alignSelf: 'center', borderLeft: '1px dashed var(--glass-border)', height: '10px' }}></div>
      <div style={{ height: '40px', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', padding: '0 15px', width: '80%', marginLeft: '10%', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
        <div style={{ flex: 1, fontSize: '0.75rem', fontWeight: '600' }}>PAID CUSTOMERS</div>
        <div style={{ fontWeight: '800' }}>{Math.round(paid).toLocaleString()} ({paidPercent}%)</div>
      </div>
    </div>
  );
};

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupees' },
  { code: 'USD', symbol: '$', label: 'US Dollars' },
  { code: 'EUR', symbol: '€', label: 'Euros' },
  { code: 'GBP', symbol: '£', label: 'British Pounds' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollars' },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollars' },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen' },
  { code: 'CNY', symbol: '¥', label: 'Chinese Yuan' },
  { code: 'SGD', symbol: 'S$', label: 'Singapore Dollars' },
  { code: 'AED', symbol: 'د.إ', label: 'UAE Dirham' }
];


const EXCHANGE_RATES = {
  USD: 1,
  INR: 94.25,
  EUR: 0.95,
  GBP: 0.82,
  AUD: 1.60,
  CAD: 1.45,
  JPY: 160.0,
  CNY: 7.5,
  SGD: 1.40,
  AED: 3.67
};

const App = () => {
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [targetCurrency, setTargetCurrency] = useState(CURRENCIES.find(c => c.code === "USD") || CURRENCIES[0]);

  const [mode, setMode] = useState('paid'); // 'total' or 'paid'
  const [unitCost, setUnitCost] = useState(2.5);
  const [totalUsers, setTotalUsers] = useState(1000);
  const [commissionRate, setCommissionRate] = useState(15);
  const [commissionName, setCommissionName] = useState('PlayStore');
  const [isCustomCommission, setIsCustomCommission] = useState(false);
  const [isEditingCustom, setIsEditingCustom] = useState(false);
  const [freeUsage, setFreeUsage] = useState(1);
  const [showBreakdown, setShowBreakdown] = useState(false);
  
  // Scenario Simulator States
  const [isSimulatorMode, setIsSimulatorMode] = useState(false);
  const [simPriceChange, setSimPriceChange] = useState(0);
  const [simConvChange, setSimConvChange] = useState(0);
  const [simChurnChange, setSimChurnChange] = useState(0);
  const [simGrowth, setSimGrowth] = useState(0);
  const [simInfraScale, setSimInfraScale] = useState(0);
  const [simCostReduction, setSimCostReduction] = useState(0);
  
  const [plans, setPlans] = useState([
    { id: 1, name: 'Subscription 1', price: 199, conversionRate: 2, usage: 20, paidUsers: 20 }
  ]);

  const [expenses, setExpenses] = useState({
    marketing: 0,
    other: 0
  });

  const [isBaselineCostsForAll, setIsBaselineCostsForAll] = useState(true);
  const [isAdvancedMode, setIsAdvancedMode] = useState(false);
  const [churnRate, setChurnRate] = useState(5); // 5% monthly churn
  const [cac, setCac] = useState(100); // 100 to acquire one user

  // Persistence Logic
  useEffect(() => {
    const saved = localStorage.getItem('profitlytics_data');
    if (saved) {
      const data = JSON.parse(saved);
      if (data.unitCost) setUnitCost(data.unitCost);
      if (data.totalUsers) setTotalUsers(data.totalUsers);
      if (data.commissionRate) setCommissionRate(data.commissionRate);
      if (data.commissionName) setCommissionName(data.commissionName);
      if (data.isCustomCommission !== undefined) setIsCustomCommission(data.isCustomCommission);
      if (data.freeUsage) setFreeUsage(data.freeUsage);
      if (data.plans) setPlans(data.plans);
      if (data.expenses) setExpenses(data.expenses);
      if (data.churnRate) setChurnRate(data.churnRate);
      if (data.cac) setCac(data.cac);
      if (data.isBaselineCostsForAll !== undefined) setIsBaselineCostsForAll(data.isBaselineCostsForAll);
    }
  }, []);

  useEffect(() => {
    const data = {
      unitCost, totalUsers, commissionRate, commissionName, isCustomCommission, 
      freeUsage, plans, expenses, churnRate, cac, isBaselineCostsForAll
    };
    localStorage.setItem('profitlytics_data', JSON.stringify(data));
  }, [unitCost, totalUsers, commissionRate, commissionName, isCustomCommission, freeUsage, plans, expenses, churnRate, cac, isBaselineCostsForAll, currency]);

  const updateAllPlansForTotalUsers = (newTotal) => {
    setPlans(prev => prev.map(plan => ({
      ...plan,
      paidUsers: Math.round(newTotal * (plan.conversionRate / 100))
    })));
  };

  const handleTotalUsersChange = (e) => {
    const val = Math.max(0, parseFloat(e.target.value) || 0);
    setTotalUsers(val);
    // SCALE ALL PLANS based on their conversion rate
    setPlans(prev => prev.map(plan => ({
      ...plan,
      paidUsers: Math.round(val * (plan.conversionRate / 100))
    })));
  };

  const handlePlanChange = (id, field, value) => {
    setPlans(prev => prev.map(plan => {
      if (plan.id === id) {
        // HACK/FIX: Force all numeric plan updates to be non-negative
        const numericFields = ['price', 'usage', 'conversionRate', 'paidUsers'];
        const sanitizedValue = numericFields.includes(field) ? Math.max(0, parseFloat(value) || 0) : value;
        
        const updatedPlan = { ...plan, [field]: sanitizedValue };
        
        // Sync logic for paidUsers and conversionRate within the plan
        if (field === 'conversionRate') {
          updatedPlan.paidUsers = Math.round(totalUsers * (parseFloat(sanitizedValue) / 100)) || 0;
        } else if (field === 'paidUsers') {
          updatedPlan.conversionRate = totalUsers > 0 ? (parseFloat(sanitizedValue) / totalUsers) * 100 : 0;
        }
        return updatedPlan;
      }
      return plan;
    }));
  };

  const addPlan = () => {
    const newId = plans.length > 0 ? Math.max(...plans.map(p => p.id)) + 1 : 1;
    setPlans([...plans, { 
      id: newId, 
      name: `Subscription ${newId}`, 
      price: 499, 
      conversionRate: 1, 
      usage: 50, 
      paidUsers: Math.round(totalUsers * 0.01) 
    }]);
  };

  const removePlan = (id) => {
    if (plans.length > 1) {
      setPlans(plans.filter(p => p.id !== id));
    }
  };

  const handleExpenseChange = (field, value) => {
    setExpenses(prev => ({ ...prev, [field]: parseFloat(value) || 0 }));
  };

  const financials = useMemo(() => {
    if (mode === 'total') {
      const totalExpenses = expenses.marketing + expenses.other;
      const opCost = totalUsers * freeUsage * unitCost;
      const totalCost = opCost + totalExpenses;
      return { 
        revenue: 0, 
        netRevenue: 0,
        opCost: opCost, 
        expenses: totalExpenses,
        totalCost, 
        profit: -totalCost,
        margin: 0,
        commission: 0,
        freeUsers: totalUsers,
        totalPaidUsers: 0
      };
    }

    let totalRevenue = 0;
    let totalPaidUsageCost = 0;
    let totalPaidUsersCount = 0;
    const planBreakdowns = [];

    plans.forEach(plan => {
      const pRev = plan.paidUsers * plan.price;
      const pUsageCost = plan.paidUsers * plan.usage * unitCost;
      const pComm = pRev * (commissionRate / 100);
      
      planBreakdowns.push({
        id: plan.id,
        name: plan.name,
        users: plan.paidUsers,
        revenue: pRev,
        cost: pUsageCost + pComm,
        profit: pRev - (pUsageCost + pComm)
      });

      totalRevenue += pRev;
      totalPaidUsageCost += pUsageCost;
      totalPaidUsersCount += plan.paidUsers;
    });

    const freeUsersToCharge = isBaselineCostsForAll ? totalUsers : Math.max(0, totalUsers - totalPaidUsersCount);
    const freeUsageCost = freeUsersToCharge * freeUsage * unitCost;
    const commission = totalRevenue * (commissionRate / 100);
    const totalExpenses = expenses.marketing + expenses.other;
    
    const operationalCost = totalPaidUsageCost + freeUsageCost + commission;
    const totalCost = operationalCost + totalExpenses;
    const profit = totalRevenue - totalCost;
    const margin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;
    const netRevenue = totalRevenue - commission;

    return { 
      revenue: totalRevenue, 
      netRevenue,
      opCost: operationalCost, 
      expenses: totalExpenses,
      totalCost, 
      profit,
      margin,
      commission,
      freeUsers: Math.max(0, totalUsers - totalPaidUsersCount),
      totalPaidUsers: totalPaidUsersCount,
      planBreakdowns,
      freeCost: freeUsageCost,
      freeUsersToCharge,
      serverCost: totalPaidUsageCost + freeUsageCost
    };
  }, [mode, unitCost, totalUsers, commissionRate, freeUsage, plans, expenses, isBaselineCostsForAll]);

  // Advanced Scenario / Projected Financials Engine
  const projectedFinancials = useMemo(() => {
    // Basic scenario variables
    const pTotalUsers = totalUsers * (1 + simGrowth / 100);
    const pUnitCost = unitCost * (1 - simCostReduction / 100);
    
    let totalRevenue = 0;
    let totalPaidUsageCost = 0;
    let totalPaidUsersCount = 0;

    plans.forEach(plan => {
      const pPrice = plan.price * (1 + simPriceChange / 100);
      const pConv = (plan.conversionRate / 100) * (1 + simConvChange / 100);
      const pPaidUsers = Math.round(pTotalUsers * pConv);
      
      totalRevenue += pPaidUsers * pPrice;
      totalPaidUsageCost += pPaidUsers * plan.usage * pUnitCost;
      totalPaidUsersCount += pPaidUsers;
    });

    const freeUsersToCharge = isBaselineCostsForAll ? pTotalUsers : Math.max(0, pTotalUsers - totalPaidUsersCount);
    const freeUsageCost = freeUsersToCharge * freeUsage * pUnitCost;
    const commission = totalRevenue * (commissionRate / 100);
    
    // Scaling Infrastructure: Every 10% growth increases infra cost by simInfraScale%
    const growthSteps = simGrowth / 10;
    const infraScalingFactor = 1 + (growthSteps * (simInfraScale / 100));
    const pInfraExpenses = expenses.other * infraScalingFactor;
    const pMarketingExpenses = expenses.marketing * (1 + simGrowth / 100); // Assume marketing scales with user base
    const pTotalExpenses = pInfraExpenses + pMarketingExpenses;
    
    const operationalCost = totalPaidUsageCost + freeUsageCost + commission;
    const totalCost = operationalCost + pTotalExpenses;
    const profit = totalRevenue - totalCost;
    const margin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

    // Projected LTV & Unit Economics
    const avgPrice = (plans.reduce((acc, p) => acc + p.price, 0) / (plans.length || 1)) * (1 + simPriceChange / 100);
    const avgUsageCost = (plans.reduce((acc, p) => acc + p.usage, 0) / (plans.length || 1)) * pUnitCost;
    const marginPerUser = avgPrice * (1 - commissionRate/100) - avgUsageCost;
    const pChurn = Math.max(0.1, (churnRate / 100) * (1 + simChurnChange / 100));
    const pLtv = marginPerUser / pChurn;

    // Rule-based Solver Insights
    const simInsights = [];
    if (freeUsageCost > (totalCost * 0.5)) {
      simInsights.push({ 
        type: 'warning', 
        label: 'Free Tier Burn', 
        text: 'Your free users are costing you >50% of your total burn. Consider reducing usage limits or adding a baseline fee.' 
      });
    }
    if (profit < financials.profit && simGrowth > 0) {
      simInsights.push({ 
        type: 'risk', 
        label: 'Scaling Risk', 
        text: 'Scaling the user base is actually increasing your losses. Your unit economics need optimization before growth.' 
      });
    }
    const totalConv = (totalPaidUsersCount / pTotalUsers) * 100;
    if (totalConv < 2) {
      simInsights.push({ 
        type: 'opt', 
        label: 'Low Conversion', 
        text: 'Average conversion is below 2%. Even a small lift here will drastically move your profit needle.' 
      });
    }
    if (profit > financials.profit && simPriceChange > 0) {
      simInsights.push({ 
        type: 'opportunity', 
        label: 'Pricing Power', 
        text: 'Your current simulation suggests significant margin expansion from this price hike despite conversion risks.' 
      });
    }

    return { 
      revenue: totalRevenue, 
      totalCost, 
      profit, 
      margin, 
      ltv: pLtv,
      deltaProfit: profit - financials.profit,
      deltaMargin: margin - financials.margin,
      freeUsers: pTotalUsers - totalPaidUsersCount,
      paidUsers: totalPaidUsersCount,
      totalUsers: pTotalUsers,
      freeCost: freeUsageCost,
      paidCost: totalPaidUsageCost,
      insights: simInsights
    };
  }, [plans, simPriceChange, simConvChange, simChurnChange, simGrowth, simInfraScale, simCostReduction, totalUsers, unitCost, freeUsage, commissionRate, expenses, isBaselineCostsForAll, financials.profit, financials.margin, churnRate]);

  const insights = useMemo(() => {
    if (mode === 'total' || financials.revenue === 0) return { tips: [], ltv: 0, ltvCacRatio: 0, paybackPeriod: 0 };
    
    const tips = [];
    const { revenue, profit, freeUsers, commission, margin } = financials;
    const fixedCosts = expenses.marketing + expenses.other;
    const freeTierCost = freeUsers * freeUsage * unitCost;

    // 1. Profitability Analysis
    if (profit < 0) {
      // Find the biggest culprit
      const costs = [
        { name: 'Free Tier', value: freeTierCost, advice: "Limit free usage units or reduce the unit cost (server optimization)." },
        { name: 'Fixed Expenses', value: fixedCosts, advice: "Trim marketing spend or use more cost-effective tools/servers." },
        { name: 'Platform Fees', value: commission, advice: `Move away from ${commissionName} (${commissionRate}%) toward lower rate gateways.` }
      ].sort((a, b) => b.value - a.value);

      const mainCulprit = costs[0];
      tips.push({
        type: 'error',
        priority: 'High',
        text: `RECOMMENDATION: Reduce ${mainCulprit.name === 'Platform Fees' ? `${commissionName} Costs` : mainCulprit.name}`,
        advice: `Your ${mainCulprit.name} (₹${mainCulprit.value.toLocaleString()}) are currently a major profit drain. ${mainCulprit.advice}`
      });
    }

    // 2. Pricing & Margin Analysis
    const avgPrice = plans.reduce((acc, p) => acc + p.price, 0) / (plans.length || 1);
    const avgUsageCost = (plans.reduce((acc, p) => acc + p.usage, 0) / (plans.length || 1)) * unitCost;
    const unitMarginValue = avgPrice * (1 - commissionRate / 100) - avgUsageCost;

    // SaaS Unit Economics (Advanced)
    const ltv = churnRate > 0 ? (unitMarginValue / (churnRate / 100)) : 0;
    const ltvCacRatio = cac > 0 ? ltv / cac : 0;
    const paybackPeriod = unitMarginValue > 0 ? cac / unitMarginValue : Infinity;

    const weakPlans = plans.filter(p => {
      const pRev = p.price;
      const pMargin = pRev * (1 - commissionRate / 100) - (p.usage * unitCost);
      return pMargin < pRev * 0.25;
    });

    if (weakPlans.length > 0) {
      if (weakPlans.length === plans.length) {
        tips.push({
          type: 'warning',
          priority: 'Medium',
          text: "RECOMMENDATION: Increase Subscription Prices Overall",
          advice: "Your profit per paid user across all plans is too thin (< 25%). Consider raising prices globally by 20-30%."
        });
      } else {
        const weakNames = weakPlans.map(p => p.name).join(', ');
        tips.push({
          type: 'warning',
          priority: 'Medium',
          text: `RECOMMENDATION: Fix Margin for ${weakNames}`,
          advice: `The profit margin for ${weakNames} is too thin (< 25%). Consider raising the price or reducing usage limits for these specific plans to improve unit economics.`
        });
      }
    }

    return { tips, ltv, ltvCacRatio, paybackPeriod };
  }, [financials, commissionRate, freeUsage, unitCost, mode, plans, expenses, totalUsers, churnRate, cac]);

  const sensitivityData = useMemo(() => {
    if (!isAdvancedMode) return null;
    
    const variations = [-20, -10, 0, 10, 20];
    const results = variations.map(v => {
      const vUnitCost = unitCost * (1 + v/100);
      
      let vTotalRev = 0;
      let vTotalCost = 0;
      
      // Scale all plans for sensitivity check
      plans.forEach(plan => {
        const vConv = (plan.conversionRate || 0) * (1 + v/100);
        const vPaidUsers = totalUsers * (vConv/100);
        vTotalRev += vPaidUsers * plan.price;
        vTotalCost += vPaidUsers * plan.usage * vUnitCost;
      });

      const freeUsersToCharge = isBaselineCostsForAll ? totalUsers : Math.max(0, totalUsers - (totalUsers * (plans.reduce((s, p) => s + (p.conversionRate || 0), 0) * (1 + v/100) / 100)));
      vTotalCost += freeUsersToCharge * freeUsage * vUnitCost;
      
      const vProfit = vTotalRev - vTotalCost - (financials.expenses + (vTotalRev * commissionRate / 100));
      
      return { variation: v, profit: vProfit };
    });
    
    return results;
  }, [isAdvancedMode, unitCost, plans, totalUsers, freeUsage, financials.expenses, commissionRate, isBaselineCostsForAll]);

  const breakEven = useMemo(() => {
    if (mode === 'total' || totalUsers === 0) return null;

    let totalContributionMargin = 0;
    let currentTotalConversion = 0;

    plans.forEach(plan => {
      const planConv = plan.conversionRate / 100;
      currentTotalConversion += planConv;
      
      const revenuePerConvertedUser = plan.price * (1 - commissionRate / 100);
      const costPerConvertedUser = plan.usage * unitCost;
      
      // If NOT baseline for all, we "save" the free usage cost when a user converts
      // If it IS baseline for all, converting doesn't remove the baseline cost
      const freeCostSaved = isBaselineCostsForAll ? 0 : (freeUsage * unitCost);
      totalContributionMargin += planConv * (revenuePerConvertedUser - costPerConvertedUser + freeCostSaved);
    });

    const fixedBurn = financials.expenses + (totalUsers * freeUsage * unitCost);
    // Baseline costs that never change regardless of conversion
    const absoluteFixedBurn = financials.expenses + (isBaselineCostsForAll ? (totalUsers * freeUsage * unitCost) : 0);
    // Variable component that depends on total users (if independent model)
    const baseFreeCostIfIndependent = isBaselineCostsForAll ? 0 : (totalUsers * freeUsage * unitCost);

    if (totalContributionMargin <= 0) return { unreachable: true };

    const totalPaidUsers = plans.reduce((sum, p) => sum + p.paidUsers, 0);
    const avgContributionPerPaidUser = totalPaidUsers > 0 ? (totalContributionMargin / (totalPaidUsers / totalUsers)) : (totalContributionMargin / (currentTotalConversion || 1));
    
    // Profit = (TotalUsers * Conv * AvgContribution) - AbsoluteFixedBurn - BaseFreeCostIfIndependent = 0
    // (T * C * AvgContrib) = AbsoluteFixedBurn + BaseFreeCostIfIndependent
    const targetNumerator = absoluteFixedBurn + baseFreeCostIfIndependent;
    const requiredTotalConversion = targetNumerator / (totalUsers * (avgContributionPerPaidUser || 1));

    return {
      users: Math.ceil(targetNumerator / (avgContributionPerPaidUser || 1)),
      conversion: (requiredTotalConversion * 100).toFixed(2)
    };
  }, [mode, plans, expenses, unitCost, totalUsers, freeUsage, commissionRate, financials.expenses, isBaselineCostsForAll]);

  const chartData = {
    labels: mode === 'total' ? ['Op Costs', 'Fixed Expenses'] : ['Revenue', 'Comm + Op Cost', 'Fixed Expenses', 'Net Profit'],
    datasets: [
      {
        label: `Financials (${currency.symbol})`,
        data: mode === 'total' 
          ? [financials.opCost, financials.expenses] 
          : [financials.revenue, financials.opCost, financials.expenses, financials.profit],
        backgroundColor: mode === 'total' 
          ? ['#ef4444', '#f59e0b'] 
          : ['#6366f1', '#ef4444', '#f59e0b', financials.profit >= 0 ? '#10b981' : '#ef4444'],
        borderRadius: 8,
      },
    ],
  };

  return (
    {isAdvancedMode ? (
      <AdvancedApp onBack={() => setIsAdvancedMode(false)} />
    ) : (
      <div className={`dashboard ${isSimulatorMode ? 'simulator-active' : ''}`}>
        <aside className="card inputs-sidebar" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Calculator className="text-secondary" size={24} />
            <h1 style={{ margin: 0, fontSize: '1.2rem' }}>Profitlytics</h1>
          </div>

        <div style={{ marginBottom: '20px', padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px', display: 'block', fontWeight: '600' }}>Currency Selector</label>
          <select 
            value={currency.code}
            onChange={(e) => setCurrency(CURRENCIES.find(c => c.code === e.target.value) || CURRENCIES[0])}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', outline: 'none', cursor: 'pointer' }}
          >
            {CURRENCIES.map(c => (
              <option key={c.code} value={c.code} style={{ background: '#1e1e2d', color: 'white' }}>{c.label} ({c.symbol})</option>
            ))}
          </select>
        </div>

        {!isSimulatorMode ? (
          <>
            <div className="mode-toggle">
              <button className={`mode-btn ${mode === 'total' ? 'active' : ''}`} onClick={() => setMode('total')}>Total Cost</button>
              <button className={`mode-btn ${mode === 'paid' ? 'active' : ''}`} onClick={() => setMode('paid')}>Separately</button>
            </div>

            <div className="input-group">
              <label><Users size={14} /> Total Users</label>
              <input type="number" min="0" value={totalUsers} onChange={handleTotalUsersChange} />
            </div>

            <div className="input-group">
              <label><TrendingUp size={14} /> Unit Cost ({currency.symbol})</label>
              <input type="number" min="0" value={unitCost} onChange={(e) => setUnitCost(Math.max(0, parseFloat(e.target.value) || 0))} step="0.1" />
            </div>

            {mode === 'paid' && (
              <div style={{ borderTop: '1px solid var(--glass-border)', margin: '20px 0', paddingTop: '20px' }}>
                <label style={{ fontWeight: '700', color: 'white', marginBottom: '10px', display: 'block' }}>User Cost Model</label>
                <div className="mode-toggle" style={{ marginBottom: '10px' }}>
                  <button 
                    className={`mode-btn ${!isBaselineCostsForAll ? 'active' : ''}`} 
                    onClick={() => setIsBaselineCostsForAll(false)}
                    style={{ fontSize: '0.7rem' }}
                  >
                    Independent
                  </button>
                  <button 
                    className={`mode-btn ${isBaselineCostsForAll ? 'active' : ''}`} 
                    onClick={() => setIsBaselineCostsForAll(true)}
                    style={{ fontSize: '0.7rem' }}
                  >
                    Included
                  </button>
                </div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', lineHeight: '1.4', fontStyle: 'italic', marginBottom: '20px' }}>
                  {isBaselineCostsForAll 
                    ? "Every paid user starts as a free user. Base usage is counted for the entire audience."
                    : "Paid users are removed from the free pool. Costs are independent."
                  }
                </p>
              </div>
            )}

            {mode === 'paid' && (
              <div style={{ borderTop: '1px solid var(--glass-border)', margin: '20px 0', paddingTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <label style={{ margin: 0, fontWeight: '700', color: 'white' }}>Subscription Tiers</label>
                  <button onClick={addPlan} className="mode-btn" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
                    <Plus size={12} /> Add Plan
                  </button>
                </div>
                
                {plans.map((plan) => (
                  <div key={plan.id} className="card" style={{ marginBottom: '15px', padding: '12px', background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                      <input 
                        style={{ background: 'transparent', border: 'none', borderBottom: '1px solid var(--glass-border)', padding: '2px', fontSize: '0.9rem', width: '100%', fontWeight: '600' }}
                        value={plan.name}
                        onChange={(e) => handlePlanChange(plan.id, 'name', e.target.value)}
                      />
                      <button onClick={() => removePlan(plan.id)} style={{ background: 'transparent', border: 'none', color: 'var(--error-color)', cursor: 'pointer' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <div>
                        <label style={{ fontSize: '0.7rem' }}>Price ({currency.symbol})</label>
                        <input type="number" min="0" value={plan.price || ''} onChange={(e) => handlePlanChange(plan.id, 'price', e.target.value)} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.7rem' }}>Units</label>
                        <input type="number" min="0" value={plan.usage || ''} onChange={(e) => handlePlanChange(plan.id, 'usage', e.target.value)} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.7rem' }}>Conv %</label>
                        <input type="number" min="0" value={plan.conversionRate || ''} onChange={(e) => handlePlanChange(plan.id, 'conversionRate', e.target.value)} step="0.1" />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.7rem' }}>Count</label>
                        <input type="number" min="0" value={plan.paidUsers || ''} onChange={(e) => handlePlanChange(plan.id, 'paidUsers', e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="input-group">
              <label>Free Usage (units)</label>
              <input type="number" min="0" value={freeUsage || ''} onChange={(e) => setFreeUsage(Math.max(0, parseFloat(e.target.value) || 0))} />
            </div>

            <div style={{ borderTop: '1px solid var(--glass-border)', margin: '20px 0', paddingTop: '20px' }}>
              <label style={{ fontWeight: '700', color: 'white', marginBottom: '15px', display: 'block' }}>Fixed Expenses (Monthly)</label>
              <div className="input-group">
                <label><Zap size={14} /> Marketing / Ads ({currency.symbol})</label>
                <input type="number" min="0" value={expenses.marketing || ''} onChange={(e) => handleExpenseChange('marketing', parseFloat(e.target.value) || 0)} />
              </div>
              <div className="input-group">
                <label><Settings size={14} /> Servers & Tools ({currency.symbol})</label>
                <input type="number" min="0" value={expenses.other || ''} onChange={(e) => handleExpenseChange('other', parseFloat(e.target.value) || 0)} />
              </div>
            </div>

            <div className="input-group">
              <label>Platform Commission (%)</label>
              <select 
                value={isCustomCommission ? 'custom' : commissionRate} 
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'custom') {
                    setIsCustomCommission(true);
                    setIsEditingCustom(true);
                  } else {
                    setIsCustomCommission(false);
                    setIsEditingCustom(false);
                    const rate = parseFloat(val);
                    setCommissionRate(rate);
                    if (rate === 15) setCommissionName('PlayStore');
                    if (rate === 30) setCommissionName('AppStore');
                    if (rate === 2.9) setCommissionName('Stripe');
                    if (rate === 2) setCommissionName('Razorpay');
                    if (rate === 0) setCommissionName('None');
                  }
                }}
              >
                <option value="15">PlayStore (15%)</option>
                <option value="30">AppStore (30%)</option>
                <option value="2.9">Stripe (2.9%)</option>
                <option value="2">Razorpay (2%)</option>
                <option value="0">None (0%)</option>
                <option value="custom">Custom...</option>
              </select>
            </div>

            {/* Advanced Toggle */}
            <div style={{ borderTop: '1px solid var(--glass-border)', margin: '20px 0', padding: '20px 0' }}>
              <div 
                onClick={() => setIsAdvancedMode(!isAdvancedMode)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', opacity: isAdvancedMode ? 1 : 0.6 }}
              >
                <label style={{ margin: 0, fontWeight: '700', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <Settings size={14} className={isAdvancedMode ? 'text-success' : ''} />
                  Advanced Analysis
                </label>
                <div style={{ width: '32px', height: '18px', background: isAdvancedMode ? 'var(--success-color)' : 'rgba(255,255,255,0.1)', borderRadius: '10px', position: 'relative', transition: 'var(--transition)' }}>
                  <div style={{ width: '14px', height: '14px', background: 'white', borderRadius: '50%', position: 'absolute', top: '2px', left: isAdvancedMode ? '16px' : '2px', transition: 'var(--transition)' }}></div>
                </div>
              </div>

              {isAdvancedMode && (
                <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div className="input-group">
                    <label>Monthly Churn Rate (%)</label>
                    <input type="number" min="0" value={churnRate || ''} onChange={(e) => setChurnRate(Math.max(0, parseFloat(e.target.value) || 0))} step="0.1" />
                  </div>
                  <div className="input-group">
                    <label>Marketing CAC ({currency.symbol} / user)</label>
                    <input type="number" min="0" value={cac || ''} onChange={(e) => setCac(Math.max(0, parseFloat(e.target.value) || 0))} />
                  </div>
                </div>
              )}
            </div>

            {/* Scenario Workshop Toggle */}
            <div style={{ borderTop: '1px solid var(--glass-border)', padding: '20px 0' }}>
              <div 
                onClick={() => setIsSimulatorMode(!isSimulatorMode)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', opacity: isSimulatorMode ? 1 : 0.6 }}
              >
                <label style={{ margin: 0, fontWeight: '700', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <Calculator size={14} className={isSimulatorMode ? 'text-secondary' : ''} />
                  Scenario Workshop
                </label>
                <div style={{ width: '32px', height: '18px', background: isSimulatorMode ? 'var(--accent-color)' : 'rgba(255,255,255,0.1)', borderRadius: '10px', position: 'relative', transition: 'var(--transition)' }}>
                  <div style={{ width: '14px', height: '14px', background: 'white', borderRadius: '50%', position: 'absolute', top: '2px', left: isSimulatorMode ? '16px' : '2px', transition: 'var(--transition)' }}></div>
                </div>
              </div>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '8px', fontStyle: 'italic', lineHeight: '1.4' }}>
                Enable split-screen predictive modeling to test business changes.
              </p>
            </div>
          </>
        ) : (
          <div className="simulator-controls" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <button 
              onClick={() => setIsSimulatorMode(false)}
              className="mode-btn"
              style={{ padding: '8px 12px', fontSize: '0.8rem', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px' }}
            >
              <ArrowLeft size={14} /> Back to Dashboard
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <label style={{ fontWeight: '800', color: 'white', margin: 0 }}>Simulation Controls</label>
              <button 
                onClick={() => { setSimPriceChange(0); setSimConvChange(0); setSimChurnChange(0); setSimGrowth(0); setSimInfraScale(0); setSimCostReduction(0); }}
                style={{ background: 'transparent', border: 'none', color: 'var(--accent-color)', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
              >
                RESET ALL
              </button>
            </div>

            <div className="input-group">
              <div className="control-label">
                <span>User Growth</span>
                <span style={{ color: simGrowth >= 0 ? 'var(--success-color)' : 'var(--error-color)' }}>{simGrowth > 0 ? '+' : ''}{simGrowth}%</span>
              </div>
              <input type="range" className="sim-slider" min="-50" max="500" step="10" value={simGrowth} onChange={(e) => setSimGrowth(parseInt(e.target.value))} />
            </div>

            <div className="input-group">
              <div className="control-label">
                <span>Price Shift</span>
                <span style={{ color: simPriceChange >= 0 ? 'var(--success-color)' : 'var(--error-color)' }}>{simPriceChange > 0 ? '+' : ''}{simPriceChange}%</span>
              </div>
              <input type="range" className="sim-slider" min="-50" max="100" step="5" value={simPriceChange} onChange={(e) => setSimPriceChange(parseInt(e.target.value))} />
            </div>

            <div className="input-group">
              <div className="control-label">
                <span>Conversion Shift</span>
                <span style={{ color: simConvChange >= 0 ? 'var(--success-color)' : 'var(--error-color)' }}>{simConvChange > 0 ? '+' : ''}{simConvChange}%</span>
              </div>
              <input type="range" className="sim-slider" min="-50" max="50" step="1" value={simConvChange} onChange={(e) => setSimConvChange(parseInt(e.target.value))} />
            </div>

            <div className="input-group">
              <div className="control-label">
                <span>Cost Reduction (Scale)</span>
                <span style={{ color: 'var(--success-color)' }}>{simCostReduction}%</span>
              </div>
              <input type="range" className="sim-slider" min="0" max="80" step="5" value={simCostReduction} onChange={(e) => setSimCostReduction(parseInt(e.target.value))} />
            </div>

            <div className="input-group">
              <div className="control-label">
                <span>Infra Scaling Penalty</span>
                <span style={{ color: 'var(--warning-color)' }}>{simInfraScale}%</span>
              </div>
              <input type="range" className="sim-slider" min="0" max="100" step="10" value={simInfraScale} onChange={(e) => setSimInfraScale(parseInt(e.target.value))} />
              <p style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', marginTop: '-15px' }}>Extra infra cost per 10% user growth</p>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="main-content" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {isAdvancedMode ? (
          <AdvancedApp financials={financials} insights={insights} />
        ) : (
          !isSimulatorMode ? (
            <>
              {/* Top Cards */}
              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
                <div className="card stat-card">
                  <span className="stat-label">GROSS REVENUE</span>
                  <span className="stat-value">{currency.symbol}{financials.revenue.toLocaleString()}</span>
                </div>
                <div className="card stat-card">
                  <span className="stat-label">NET REVENUE</span>
                  <span className="stat-value text-secondary">{currency.symbol}{financials.netRevenue.toLocaleString()}</span>
                </div>
                <div className="card stat-card">
                  <span className="stat-label">TOTAL BURN (OP + FIX)</span>
                  <span className="stat-value">{currency.symbol}{financials.totalCost.toLocaleString()}</span>
                </div>
                <div className="card stat-card">
                  <span className="stat-label">NET PROFIT</span>
                  <span className={`stat-value ${
                    financials.profit > 0 ? 'text-success' : 
                    financials.profit < 0 ? 'text-error' : 
                    'text-warning'
                  }`}>
                    {currency.symbol}{financials.profit.toLocaleString()}
                  </span>
                </div>
                <div className="card stat-card">
                  <span className="stat-label">NET MARGIN (%)</span>
                  <span className={`stat-value ${
                    financials.margin > 15 ? 'text-success' : 
                    financials.margin >= 0 ? 'text-warning' : 
                    'text-error'
                  }`}>
                    {financials.margin.toFixed(2)}%
                  </span>
                </div>
              </div>

              <div className="card chart-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div className="stat-label"><BarChart3 size={16} /> Financial Breakdown</div>
                  {mode === 'paid' && breakEven && !breakEven.unreachable && (
                    <div className="strategy-title" style={{ margin: 0, fontSize: '0.8rem', color: '#6366f1' }}>
                      <Target size={14} /> Break-even: {breakEven.conversion}% total conversion
                    </div>
                  )}
                </div>
                <div className="chart-container">
                  <Bar data={chartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                </div>
              </div>
            </>
          ) : (
            <div style={{ display: 'contents' }}>
              {/* Comparative Views */}
            </div>
          )
        )}
      </main>
    </div>
  );
};

export default App;
