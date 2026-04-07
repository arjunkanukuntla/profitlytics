import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  AlertCircle, 
  Calculator, 
  Users, 
  CreditCard,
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
  const [inputs, setInputs] = useState({
    totalUsers: 1000,
    unitCost: 2.5,
    paidPrice: 199,
    conversionRate: 2,
    paidUsers: 20, // Added paidUsers to state
    paidUsage: 20,
    freeUsage: 1,
    commissionRate: 2
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const val = parseFloat(value) || 0;
    
    setInputs(prev => {
      const newInputs = { ...prev, [name]: val };
      
      // Auto-sync logic for Conversion Rate and Paid Users
      if (name === 'conversionRate') {
        newInputs.paidUsers = Math.round(prev.totalUsers * (val / 100));
      } else if (name === 'paidUsers') {
        newInputs.conversionRate = prev.totalUsers > 0 ? (val / prev.totalUsers) * 100 : 0;
      } else if (name === 'totalUsers') {
        // Recalculate paid users based on conversion rate if total users change
        newInputs.paidUsers = Math.round(val * (prev.conversionRate / 100));
      }
      
      return newInputs;
    });
  };

  const financials = useMemo(() => {
    const { 
      totalUsers, unitCost, paidPrice, 
      paidUsers, paidUsage, freeUsage, 
      commissionRate 
    } = inputs;

    if (mode === 'total') {
      const totalCost = totalUsers * unitCost;
      return {
        revenue: 0,
        commission: 0,
        totalCost,
        profit: -totalCost,
        paidCost: 0,
        freeCost: totalCost
      };
    } else {
      const freeUsers = totalUsers - paidUsers;

      const revenue = paidUsers * paidPrice;
      const commission = revenue * (commissionRate / 100);
      const paidCost = paidUsers * paidUsage * unitCost;
      const freeCost = freeUsers * freeUsage * unitCost;
      const totalCost = paidCost + freeCost;
      const profit = revenue - commission - totalCost;

      return {
        revenue,
        commission,
        totalCost,
        profit,
        paidCost,
        freeCost
      };
    }
  }, [inputs, mode]);

  const chartData = {
    labels: mode === 'total' ? ['Total Cost'] : ['Revenue', 'Commission', 'Operation Costs', 'Net Profit'],
    datasets: [
      {
        label: 'Financials (₹)',
        data: mode === 'total' 
          ? [financials.totalCost] 
          : [financials.revenue, financials.commission, financials.totalCost, financials.profit],
        backgroundColor: mode === 'total' 
          ? ['#ef4444'] 
          : ['#6366f1', '#f59e0b', '#ef4444', financials.profit >= 0 ? '#10b981' : '#ef4444'],
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleFont: { family: 'Outfit' },
        bodyFont: { family: 'Outfit' },
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255, 255, 255, 0.1)' },
        ticks: { color: '#94a3b8', font: { family: 'Outfit' } }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8', font: { family: 'Outfit' } }
      }
    }
  };

  const getStrategy = () => {
    const { profit, revenue, totalCost } = financials;
    const { paidPrice, freeUsage, unitCost } = inputs;
    const profitMargin = revenue > 0 ? (profit / revenue) * 100 : -100;

    if (mode === 'total') {
      return {
        title: "Monetization Required",
        text: "You are currently in cost-only mode. Scaling without a revenue model will lead to high burn.",
        detail: "Switch to 'Free vs Paid' to model your subscription strategy.",
        color: "#f59e0b"
      };
    }

    if (profit < 0) {
      if (paidPrice < (totalCost / (revenue / paidPrice || 1))) {
        return {
          title: "Pricing Underflow",
          text: "Your paid plan price is too low to cover operational costs per user.",
          detail: "Increase Paid Plan Price or reduce usage quota.",
          color: "#ef4444"
        };
      }
      if (freeUsage * unitCost > 5) {
        return {
          title: "High Free Burn",
          text: "Free user usage is eating up your entire revenue pool.",
          detail: "Reduce Free Usage quota immediately.",
          color: "#ef4444"
        };
      }
      return {
        title: "Negative Growth",
        text: "The current model is not sustainable at this conversion rate.",
        detail: "Optimize conversion or reduce unit acquisition costs.",
        color: "#ef4444"
      };
    }

    if (profitMargin < 15) {
      return {
        title: "Thin Margins",
        text: "You are profitable, but platform commissions are taking a large chunk.",
        detail: "Consider switching to lower commission payment gateways (like Razorpay 2%).",
        color: "#f59e0b"
      };
    }

    return {
      title: "Scale Ready",
      text: "Your unit economics are healthy with strong margins.",
      detail: "Action: Focus on aggressive user acquisition and scaling.",
      color: "#10b981"
    };
  };

  const strategy = getStrategy();

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="card inputs-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <Calculator className="text-secondary" size={24} />
          <h1>Revenue Engine</h1>
        </div>

        <div className="mode-toggle">
          <button 
            className={`mode-btn ${mode === 'total' ? 'active' : ''}`}
            onClick={() => setMode('total')}
          >
            Total Cost
          </button>
          <button 
            className={`mode-btn ${mode === 'paid' ? 'active' : ''}`}
            onClick={() => setMode('paid')}
          >
            Free vs Paid
          </button>
        </div>

        <div className="input-group">
          <label><Users size={14} style={{ marginRight: '5px' }} /> Total Users</label>
          <input 
            type="number" 
            name="totalUsers" 
            value={inputs.totalUsers} 
            onChange={handleInputChange} 
          />
        </div>

        <div className="input-group">
          <label><TrendingUp size={14} style={{ marginRight: '5px' }} /> Unit Cost (₹)</label>
          <input 
            type="number" 
            name="unitCost" 
            value={inputs.unitCost} 
            onChange={handleInputChange} 
            step="0.1"
          />
        </div>

        {mode === 'paid' && (
          <>
            <div className="input-group">
              <label><CreditCard size={14} style={{ marginRight: '5px' }} /> Paid Plan Price (₹)</label>
              <input 
                type="number" 
                name="paidPrice" 
                value={inputs.paidPrice} 
                onChange={handleInputChange} 
              />
            </div>
            <div className="input-group">
              <label>Conversion Rate (%)</label>
              <input 
                type="number" 
                name="conversionRate" 
                value={inputs.conversionRate.toFixed(2)} 
                onChange={handleInputChange} 
                step="0.1"
              />
            </div>
            <div className="input-group">
              <label>Paid Users (Count)</label>
              <input 
                type="number" 
                name="paidUsers" 
                value={inputs.paidUsers} 
                onChange={handleInputChange} 
              />
            </div>
            <div className="input-group">
              <label>Paid Usage (units)</label>
              <input 
                type="number" 
                name="paidUsage" 
                value={inputs.paidUsage} 
                onChange={handleInputChange} 
              />
            </div>
            <div className="input-group">
              <label>Free Usage (units)</label>
              <input 
                type="number" 
                name="freeUsage" 
                value={inputs.freeUsage} 
                onChange={handleInputChange} 
              />
            </div>
            <div className="input-group">
              <label>Platform Commission</label>
              <select 
                name="commissionRate" 
                value={inputs.commissionRate} 
                onChange={handleInputChange}
              >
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
      <main className="main-content">
        <div className="stats-grid">
          <div className="card stat-card">
            <div className="stat-label">Total Revenue</div>
            <div className="stat-value">₹ {financials.revenue.toLocaleString()}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Total Costs</div>
            <div className="stat-value">₹ {financials.totalCost.toLocaleString()}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Net Profit</div>
            <div className={`stat-value ${financials.profit >= 0 ? 'profit-positive' : 'profit-negative'}`}>
              ₹ {financials.profit.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="card chart-card">
          <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={16} /> Financial Breakdown
          </div>
          <div className="chart-container">
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>

        <div className="card strategy-card" style={{ borderLeftColor: strategy.color }}>
          <div className="strategy-title">
            <Lightbulb size={20} color={strategy.color} /> {strategy.title}
          </div>
          <p className="strategy-text">{strategy.text}</p>
          <div style={{ marginTop: '10px', fontWeight: '600', color: strategy.color }}>
            {strategy.detail}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
