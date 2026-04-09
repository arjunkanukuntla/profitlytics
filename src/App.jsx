import React, { useState, useMemo, useEffect } from 'react';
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
  Lightbulb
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const App = () => {
  const [mode, setMode] = useState('paid'); // 'total' or 'paid'
  const [unitCost, setUnitCost] = useState(2.5);
  const [totalUsers, setTotalUsers] = useState(1000);
  const [commissionRate, setCommissionRate] = useState(15);
  const [commissionName, setCommissionName] = useState('PlayStore');
  const [isCustomCommission, setIsCustomCommission] = useState(false);
  const [isEditingCustom, setIsEditingCustom] = useState(false);
  const [freeUsage, setFreeUsage] = useState(1);
  
  // Scenario Simulator States
  const [simPriceChange, setSimPriceChange] = useState(0);
  const [simConvChange, setSimConvChange] = useState(0);
  const [simChurnChange, setSimChurnChange] = useState(0);
  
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
  const [cac, setCac] = useState(100); // ₹100 to acquire one user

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
  }, [unitCost, totalUsers, commissionRate, commissionName, isCustomCommission, freeUsage, plans, expenses, churnRate, cac, isBaselineCostsForAll]);

  const updateAllPlansForTotalUsers = (newTotal) => {
    setPlans(prev => prev.map(plan => ({
      ...plan,
      paidUsers: Math.round(newTotal * (plan.conversionRate / 100))
    })));
  };

  const handleTotalUsersChange = (e) => {
    const val = parseFloat(e.target.value) || 0;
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
        const updatedPlan = { ...plan, [field]: value };
        // Sync logic for paidUsers and conversionRate within the plan
        if (field === 'conversionRate') {
          updatedPlan.paidUsers = Math.round(totalUsers * (parseFloat(value) / 100)) || 0;
        } else if (field === 'paidUsers') {
          updatedPlan.conversionRate = totalUsers > 0 ? (parseFloat(value) / totalUsers) * 100 : 0;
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
      const totalCost = (totalUsers * unitCost) + (totalUsers * freeUsage * unitCost) + totalExpenses;
      return { 
        revenue: 0, 
        netRevenue: 0,
        opCost: (totalUsers * unitCost) + (totalUsers * freeUsage * unitCost), 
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

    plans.forEach(plan => {
      totalRevenue += plan.paidUsers * plan.price;
      totalPaidUsageCost += plan.paidUsers * plan.usage * unitCost;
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
      totalPaidUsers: totalPaidUsersCount
    };
  }, [mode, unitCost, totalUsers, commissionRate, freeUsage, plans, expenses, isBaselineCostsForAll]);

  // Scenario / Projected Financials Engine
  const projectedFinancials = useMemo(() => {
    if (mode === 'total') return null;

    let totalRevenue = 0;
    let totalPaidUsageCost = 0;
    let totalPaidUsersCount = 0;

    plans.forEach(plan => {
      const pPrice = plan.price * (1 + simPriceChange / 100);
      const pConv = (plan.conversionRate / 100) * (1 + simConvChange / 100);
      const pPaidUsers = Math.round(totalUsers * pConv);
      
      totalRevenue += pPaidUsers * pPrice;
      totalPaidUsageCost += pPaidUsers * plan.usage * unitCost;
      totalPaidUsersCount += pPaidUsers;
    });

    const freeUsersToCharge = isBaselineCostsForAll ? totalUsers : Math.max(0, totalUsers - totalPaidUsersCount);
    const freeUsageCost = freeUsersToCharge * freeUsage * unitCost;
    const commission = totalRevenue * (commissionRate / 100);
    const totalExpenses = expenses.marketing + expenses.other;
    
    const operationalCost = totalPaidUsageCost + freeUsageCost + commission;
    const totalCost = operationalCost + totalExpenses;
    const profit = totalRevenue - totalCost;
    const margin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

    // Projected LTV & Unit Economics (Simple approx for comparison)
    const avgPrice = (plans.reduce((acc, p) => acc + p.price, 0) / (plans.length || 1)) * (1 + simPriceChange / 100);
    const avgUsageCost = (plans.reduce((acc, p) => acc + p.usage, 0) / (plans.length || 1)) * unitCost;
    const pCommissionRate = commissionRate / 100;
    const marginPerUser = avgPrice * (1 - pCommissionRate) - avgUsageCost;
    
    const pChurn = Math.max(0.1, (churnRate / 100) * (1 + simChurnChange / 100));
    const pLtv = marginPerUser / pChurn;

    return { 
      revenue: totalRevenue, 
      totalCost, 
      profit, 
      margin, 
      ltv: pLtv,
      deltaProfit: profit - financials.profit
    };
  }, [plans, simPriceChange, simConvChange, simChurnChange, totalUsers, unitCost, freeUsage, commissionRate, expenses, isBaselineCostsForAll, financials.profit, churnRate, mode]);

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

    if (unitMarginValue < avgPrice * 0.25) {
      tips.push({
        type: 'warning',
        priority: 'Medium',
        text: "RECOMMENDATION: Increase Subscription Prices",
        advice: "Your current profit per paid user is too thin relative to their usage costs. Consider raising prices by 20-30%."
      });
    }

    return { tips, ltv, ltvCacRatio, paybackPeriod };
  }, [financials, commissionRate, freeUsage, unitCost, mode, plans, expenses, totalUsers, churnRate, cac]);

  const sensitivityData = useMemo(() => {
    if (!isAdvancedMode) return null;
    
    const variations = [-20, -10, 0, 10, 20];
    const results = variations.map(v => {
      const vUnitCost = unitCost * (1 + v/100);
      const vConv = (plans[0]?.conversionRate || 0) * (1 + v/100);
      
      // Rough approximation for first plan impact
      const vPaidUsers = totalUsers * (vConv/100);
      const vRev = vPaidUsers * (plans[0]?.price || 0);
      const vCost = (vPaidUsers * (plans[0]?.usage || 0) * vUnitCost) + (totalUsers * freeUsage * vUnitCost);
      const vProfit = vRev - vCost - (financials.expenses + (vRev * commissionRate / 100));
      
      return { variation: v, profit: vProfit };
    });
    
    return results;
  }, [isAdvancedMode, unitCost, plans, totalUsers, freeUsage, financials.expenses, commissionRate]);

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
        label: 'Financials (₹)',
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
    <div className="dashboard">
      <aside className="card inputs-sidebar" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <Calculator className="text-secondary" size={24} />
          <h1>Profitlytics</h1>
        </div>

        <div className="mode-toggle">
          <button className={`mode-btn ${mode === 'total' ? 'active' : ''}`} onClick={() => setMode('total')}>Total Cost</button>
          <button className={`mode-btn ${mode === 'paid' ? 'active' : ''}`} onClick={() => setMode('paid')}>Free vs Paid</button>
        </div>

        <div className="input-group">
          <label><Users size={14} /> Total Users</label>
          <input type="number" value={totalUsers} onChange={handleTotalUsersChange} />
        </div>

        <div className="input-group">
          <label><TrendingUp size={14} /> Unit Cost (₹)</label>
          <input type="number" value={unitCost} onChange={(e) => setUnitCost(parseFloat(e.target.value) || 0)} step="0.1" />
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
                    <label style={{ fontSize: '0.7rem' }}>Price (₹)</label>
                    <input type="number" value={plan.price || ''} onChange={(e) => handlePlanChange(plan.id, 'price', parseFloat(e.target.value) || 0)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem' }}>Units</label>
                    <input type="number" value={plan.usage || ''} onChange={(e) => handlePlanChange(plan.id, 'usage', parseFloat(e.target.value) || 0)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem' }}>Conv %</label>
                    <input type="number" value={plan.conversionRate || ''} onChange={(e) => handlePlanChange(plan.id, 'conversionRate', parseFloat(e.target.value) || 0)} step="0.1" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem' }}>Count</label>
                    <input type="number" value={plan.paidUsers || ''} onChange={(e) => handlePlanChange(plan.id, 'paidUsers', parseInt(e.target.value) || 0)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="input-group">
          <label>Free Usage (units)</label>
          <input type="number" value={freeUsage || ''} onChange={(e) => setFreeUsage(parseFloat(e.target.value) || 0)} />
        </div>

        <div style={{ borderTop: '1px solid var(--glass-border)', margin: '20px 0', paddingTop: '20px' }}>
          <label style={{ fontWeight: '700', color: 'white', marginBottom: '15px', display: 'block' }}>Fixed Expenses (Monthly)</label>
          <div className="input-group">
            <label><Zap size={14} /> Marketing / Ads (₹)</label>
            <input type="number" value={expenses.marketing || ''} onChange={(e) => handleExpenseChange('marketing', parseFloat(e.target.value) || 0)} />
          </div>
          <div className="input-group">
            <label><Settings size={14} /> Servers & Tools (₹)</label>
            <input type="number" value={expenses.other || ''} onChange={(e) => handleExpenseChange('other', parseFloat(e.target.value) || 0)} />
          </div>
        </div>

        {mode === 'paid' && (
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
                  // Set readable name
                  if (rate === 15) setCommissionName('PlayStore');
                  if (rate === 30) setCommissionName('AppStore');
                  if (rate === 2) setCommissionName('Razorpay');
                  if (rate === 0) setCommissionName('None');
                }
              }}
            >
              <option value="15">PlayStore (15%)</option>
              <option value="30">AppStore (30%)</option>
              <option value="2">Razorpay (2%)</option>
              <option value="0">None (0%)</option>
              <option value="custom">Custom...</option>
            </select>
          </div>
        )}

        {isCustomCommission && mode === 'paid' && (
          <div style={{ marginTop: '10px', padding: '15px', background: 'rgba(99, 102, 241, 0.05)', borderRadius: '12px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
            {isEditingCustom ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="input-group" style={{ marginBottom: '8px' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '600' }}>Platform Name</label>
                  <input 
                    type="text" 
                    value={commissionName} 
                    placeholder="e.g. Stripe, Paddle"
                    onChange={(e) => setCommissionName(e.target.value)} 
                    style={{ background: 'rgba(0,0,0,0.2)' }}
                  />
                </div>
                <div className="input-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '600' }}>Commission Rate (%)</label>
                  <input 
                    type="number" 
                    value={commissionRate || ''} 
                    onChange={(e) => setCommissionRate(parseFloat(e.target.value) || 0)} 
                    style={{ background: 'rgba(0,0,0,0.2)' }}
                  />
                </div>
                <button 
                  onClick={() => setIsEditingCustom(false)}
                  className="mode-btn active" 
                  style={{ width: '100%', fontSize: '0.75rem', padding: '8px' }}
                >
                  Apply Custom Platform
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Current Platform</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: '700', color: 'white' }}>{commissionName} ({commissionRate}%)</div>
                </div>
                <button 
                  onClick={() => setIsEditingCustom(true)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-color)', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Edit
                </button>
              </div>
            )}
          </div>
        )}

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
                <input 
                  type="number" 
                  value={churnRate || ''} 
                  onChange={(e) => setChurnRate(parseFloat(e.target.value) || 0)} 
                  step="0.1" 
                />
              </div>
              <div className="input-group">
                <label>Marketing CAC (₹ / user)</label>
                <input 
                  type="number" 
                  value={cac || ''} 
                  onChange={(e) => setCac(parseFloat(e.target.value) || 0)} 
                />
              </div>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                These feed into the LTV and unit economics analysis on the dashboard.
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-stats">
        {/* Top Cards */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
          <div className="card stat-card">
            <span className="stat-label">GROSS REVENUE</span>
            <span className="stat-value">₹{financials.revenue.toLocaleString()}</span>
          </div>
          <div className="card stat-card">
            <span className="stat-label">NET REVENUE</span>
            <span className="stat-value text-secondary">₹{financials.netRevenue.toLocaleString()}</span>
          </div>
          <div className="card stat-card">
            <span className="stat-label">TOTAL BURN (OP + FIX)</span>
            <span className="stat-value">₹{financials.totalCost.toLocaleString()}</span>
          </div>
          <div className="card stat-card">
            <span className="stat-label">NET PROFIT</span>
            <span className={`stat-value ${
              financials.profit > 0 ? 'text-success' : 
              financials.profit < 0 ? 'text-error' : 
              'text-warning'
            }`}>
              ₹{financials.profit.toLocaleString()}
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

        {mode === 'paid' && breakEven && (
          <div className="card" style={{ borderLeft: '4px solid #6366f1', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div className="strategy-title" style={{ marginBottom: '4px' }}><Target size={18} color="#6366f1" /> Break-even Analysis</div>
              <div className="strategy-text">
                {breakEven.unreachable ? (
                  "Your current pricing/cost structure cannot reach break-even. Contribution margin is negative."
                ) : (
                  <>To cover all fixed expenses (₹{financials.expenses.toLocaleString()}) and operational costs, you need a total of <strong>{breakEven.users.toLocaleString()} users</strong> at your current conversion mix.</>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="card strategy-card" style={{ borderLeftColor: financials.profit >= 0 ? '#10b981' : '#ef4444' }}>
          <div className="strategy-title">
            <DollarSign size={20} color={financials.profit >= 0 ? '#10b981' : '#ef4444'} /> 
            {financials.profit >= 0 ? "Profitable Strategy" : "Burndown Warning"}
          </div>
          <div className="strategy-text">
            {financials.profit >= 0 
              ? `You are currently generating ₹${financials.profit.toLocaleString()} in net profit after all expenses.`
              : `Your current configuration results in a monthly loss of ₹${Math.abs(financials.profit).toLocaleString()}.`
            }
          </div>
          <div style={{ marginTop: '10px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Breakdown: Revenue (₹{financials.revenue.toLocaleString()}) - Op Costs (₹{financials.opCost.toLocaleString()}) - Fixed Expenses (₹{financials.expenses.toLocaleString()})
          </div>
        </div>

        {/* Advanced Section: Unit Economics & Sensitivity */}
        {isAdvancedMode && (
          <>
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              <div className="card stat-card" style={{ padding: '1rem', borderTop: '2px solid var(--accent-color)' }}>
                <span className="stat-label">LIFETIME VALUE (LTV)</span>
                <span className="stat-value text-success">₹{insights.ltv.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="card stat-card" style={{ padding: '1rem', borderTop: '2px solid var(--accent-color)' }}>
                <span className="stat-label">LTV / CAC RATIO</span>
                <span className={`stat-value ${insights.ltvCacRatio > 3 ? 'text-success' : 'text-warning'}`}>
                  {insights.ltvCacRatio.toFixed(2)}x
                </span>
              </div>
              <div className="card stat-card" style={{ padding: '1rem', borderTop: '2px solid var(--accent-color)' }}>
                <span className="stat-label">PAYBACK PERIOD</span>
                <span className="stat-value text-secondary">
                  {insights.paybackPeriod === Infinity ? '∞' : `${insights.paybackPeriod.toFixed(1)} mo`}
                </span>
              </div>
            </div>

            {/* Scenario Simulator Card */}
            <div className="card" style={{ background: 'linear-gradient(145deg, rgba(99, 102, 241, 0.05), rgba(16, 185, 129, 0.02))', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <TrendingUp size={20} color="#6366f1" />
                  <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'white' }}>Scenario Simulator</h3>
                </div>
                <button 
                  onClick={() => { setSimPriceChange(0); setSimConvChange(0); setSimChurnChange(0); }}
                  style={{ background: 'rgba(255,255,255,0.05)', border: 'none', padding: '4px 12px', borderRadius: '4px', color: 'var(--text-secondary)', fontSize: '0.75rem', cursor: 'pointer' }}
                >
                  Reset
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <label style={{ fontSize: '0.75rem' }}>Price Hike / Discount</label>
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', color: simPriceChange >= 0 ? '#10b981' : '#ef4444' }}>
                        {simPriceChange > 0 ? '+' : ''}{simPriceChange}%
                      </span>
                    </div>
                    <input 
                      type="range" min="-50" max="100" step="5" 
                      value={simPriceChange} 
                      onChange={(e) => setSimPriceChange(parseInt(e.target.value))}
                      style={{ width: '100%', height: '4px', accentColor: '#6366f1' }}
                    />
                  </div>
                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <label style={{ fontSize: '0.75rem' }}>Conversion Shift</label>
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', color: simConvChange >= 0 ? '#10b981' : '#ef4444' }}>
                        {simConvChange > 0 ? '+' : ''}{simConvChange}%
                      </span>
                    </div>
                    <input 
                      type="range" min="-50" max="50" step="5" 
                      value={simConvChange} 
                      onChange={(e) => setSimConvChange(parseInt(e.target.value))}
                      style={{ width: '100%', height: '4px', accentColor: '#10b981' }}
                    />
                  </div>
                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <label style={{ fontSize: '0.75rem' }}>Churn Rate Shift</label>
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', color: simChurnChange <= 0 ? '#10b981' : '#ef4444' }}>
                        {simChurnChange > 0 ? '+' : ''}{simChurnChange}%
                      </span>
                    </div>
                    <input 
                      type="range" min="-50" max="100" step="5" 
                      value={simChurnChange} 
                      onChange={(e) => setSimChurnChange(parseInt(e.target.value))}
                      style={{ width: '100%', height: '4px', accentColor: '#f59e0b' }}
                    />
                  </div>
                </div>

                <div className="card" style={{ background: 'rgba(0,0,0,0.2)', padding: '15px' }}>
                  <h4 style={{ margin: '0 0 10px 0', fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Projected Impact</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span color="var(--text-secondary)">Net Profit</span>
                      <span style={{ color: projectedFinancials?.profit >= financials.profit ? '#10b981' : '#ef4444', fontWeight: '800' }}>
                        ₹{Math.round(projectedFinancials?.profit || 0).toLocaleString()}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span color="var(--text-secondary)">Monthly Revenue</span>
                      <span style={{ color: 'white', fontWeight: '600' }}>
                        ₹{Math.round(projectedFinancials?.revenue || 0).toLocaleString()}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span color="var(--text-secondary)">Customer LTV</span>
                      <span style={{ color: projectedFinancials?.ltv >= insights.ltv ? '#10b981' : '#ef4444', fontWeight: '600' }}>
                        ₹{Math.round(projectedFinancials?.ltv || 0).toLocaleString()}
                      </span>
                    </div>
                    <div style={{ borderTop: '1px solid var(--glass-border)', marginTop: '5px', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Profit Delta</span>
                      <span style={{ fontSize: '1rem', fontWeight: '900', color: (projectedFinancials?.deltaProfit || 0) >= 0 ? '#10b981' : '#ef4444' }}>
                        {(projectedFinancials?.deltaProfit || 0) >= 0 ? '+' : ''}
                        ₹{Math.round(projectedFinancials?.deltaProfit || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                *Calculations based on weighted average of all subscription plans. Profit Delta represents changes from your "Current" baseline.
              </p>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                <TrendingUp size={16} color="var(--accent-color)" />
                <h3 style={{ margin: 0, fontSize: '0.9rem', color: 'white' }}>Sensitivity Analysis (What-If)</h3>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)' }}>
                    <th style={{ padding: '8px', color: 'var(--text-secondary)' }}>Variation (%)</th>
                    <th style={{ padding: '8px', color: 'var(--text-secondary)' }}>Estimated Profit / Loss (₹)</th>
                    <th style={{ padding: '8px', color: 'var(--text-secondary)' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sensitivityData && sensitivityData.map((row, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <td style={{ padding: '8px', color: 'white', fontWeight: '600' }}>{row.variation > 0 ? `+${row.variation}` : row.variation}%</td>
                      <td style={{ padding: '8px' }}>₹{Math.round(row.profit).toLocaleString()}</td>
                      <td style={{ padding: '8px' }}>
                        <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: row.profit >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: row.profit >= 0 ? '#10b981' : '#ef4444' }}>
                          {row.profit >= 0 ? 'Profitable' : 'Loss'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ marginTop: '1rem', fontSize: '0.7rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                *This simulates varying Conversion and Unit Costs simultaneously.
              </p>
            </div>
          </>
        )}

        {/* Strategic Recommendations */}
        {insights.tips.length > 0 && (
          <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <Lightbulb size={24} className="text-warning" />
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>Strategic Recommendations</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {insights.tips.map((insight, idx) => (
                <div key={idx} style={{ padding: '15px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '0.65rem', fontWeight: '600', padding: '3px 10px', borderRadius: '20px', background: insight.priority === 'High' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.05)', color: insight.priority === 'High' ? '#ef4444' : '#94a3b8', border: '1px solid currentColor' }}>
                    {insight.priority} Priority
                  </div>
                  <div style={{ fontWeight: '800', color: 'white', fontSize: '1rem', width: '90%', marginBottom: '6px' }}>{insight.text}</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    {insight.advice}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
