import React, { useState, useMemo } from 'react';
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
  const [freeUsage, setFreeUsage] = useState(1);
  
  const [plans, setPlans] = useState([
    { id: 1, name: 'Subscription 1', price: 199, conversionRate: 2, usage: 20, paidUsers: 20 }
  ]);

  const [expenses, setExpenses] = useState({
    marketing: 0,
    other: 0
  });

  const [isBaselineCostsForAll, setIsBaselineCostsForAll] = useState(true);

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
      const totalCost = totalUsers * unitCost;
      const totalExpenses = expenses.marketing + expenses.other;
      return { 
        revenue: 0, 
        netRevenue: 0,
        opCost: totalCost, 
        expenses: totalExpenses,
        totalCost: totalCost + totalExpenses, 
        profit: -(totalCost + totalExpenses),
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

  const insights = useMemo(() => {
    if (mode === 'total' || financials.revenue === 0) return [];
    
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
        { name: 'Platform Fees', value: commission, advice: "Move away from 15-30% stores toward direct payment (Razorpay/Stripe 2%)." }
      ].sort((a, b) => b.value - a.value);

      const mainCulprit = costs[0];
      tips.push({
        type: 'error',
        priority: 'High',
        text: `RECOMMENDATION: Reduce ${mainCulprit.name}`,
        advice: `Your ${mainCulprit.name} (₹${mainCulprit.value.toLocaleString()}) is currently a major profit drain. ${mainCulprit.advice}`
      });
    }

    // 2. Pricing & Margin Analysis
    const avgPrice = plans.reduce((acc, p) => acc + p.price, 0) / (plans.length || 1);
    const avgUsageCost = (plans.reduce((acc, p) => acc + p.usage, 0) / (plans.length || 1)) * unitCost;
    const unitMarginValue = avgPrice * (1 - commissionRate / 100) - avgUsageCost;

    if (unitMarginValue < avgPrice * 0.25) {
      tips.push({
        type: 'warning',
        priority: 'Medium',
        text: "RECOMMENDATION: Increase Subscription Prices",
        advice: "Your current profit per paid user is too thin relative to their usage costs. Consider raising prices by 20-30%."
      });
    }

    // 3. Conversion Insight
    const totalPaidUsers = plans.reduce((acc, p) => acc + p.paidUsers, 0);
    const overallConv = (totalPaidUsers / totalUsers) * 100;
    if (overallConv < 1 && profit < 0) {
      tips.push({
        type: 'info',
        priority: 'Medium',
        text: "RECOMMENDATION: Improve Conversion Rate",
        advice: "Your conversion is below 1%. Focusing on landing page optimization could turn this loss into a profit without changing prices."
      });
    }

    // 4. Healthy Business Check
    if (profit > 0 && margin > 20) {
      tips.push({
        type: 'success',
        priority: 'Low',
        text: "Strategy Validated",
        advice: "Your unit economics are strong. Now is the time to scale your marketing spend (Fixed Expenses) to grow faster."
      });
    }

    return tips;
  }, [financials, commissionRate, freeUsage, unitCost, mode, plans, expenses, totalUsers]);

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
          <>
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
                      <input type="number" value={plan.price} onChange={(e) => handlePlanChange(plan.id, 'price', parseFloat(e.target.value) || 0)} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.7rem' }}>Units</label>
                      <input type="number" value={plan.usage} onChange={(e) => handlePlanChange(plan.id, 'usage', parseFloat(e.target.value) || 0)} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.7rem' }}>Conv %</label>
                      <input type="number" value={plan.conversionRate.toFixed(2)} onChange={(e) => handlePlanChange(plan.id, 'conversionRate', parseFloat(e.target.value) || 0)} step="0.1" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.7rem' }}>Count</label>
                      <input type="number" value={plan.paidUsers} onChange={(e) => handlePlanChange(plan.id, 'paidUsers', parseFloat(e.target.value) || 0)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="input-group">
              <label>Free Usage (units)</label>
              <input type="number" value={freeUsage} onChange={(e) => setFreeUsage(parseFloat(e.target.value) || 0)} />
            </div>

            <div style={{ borderTop: '1px solid var(--glass-border)', margin: '20px 0', paddingTop: '20px' }}>
              <label style={{ fontWeight: '700', color: 'white', marginBottom: '15px', display: 'block' }}>Fixed Expenses (Monthly)</label>
              <div className="input-group">
                <label><Zap size={14} /> Marketing / Ads (₹)</label>
                <input type="number" value={expenses.marketing} onChange={(e) => handleExpenseChange('marketing', e.target.value)} />
              </div>
              <div className="input-group">
                <label><Settings size={14} /> Servers & Tools (₹)</label>
                <input type="number" value={expenses.other} onChange={(e) => handleExpenseChange('other', e.target.value)} />
              </div>
            </div>

            <div className="input-group">
              <label>Platform Commission (%)</label>
              <select value={commissionRate} onChange={(e) => setCommissionRate(parseFloat(e.target.value) || 0)}>
                <option value="15">PlayStore (15%)</option>
                <option value="30">AppStore (30%)</option>
                <option value="2">Razorpay (2%)</option>
                <option value="0">None (0%)</option>
              </select>
            </div>
          </>
        )}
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

        {/* Strategic Recommendations */}
        {insights.length > 0 && (
          <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <Lightbulb size={24} className="text-warning" />
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>Strategic Recommendations</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {insights.map((insight, idx) => (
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
