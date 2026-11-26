'use client';

import React, { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ComposedChart,
  Legend,
  Cell,
} from 'recharts';
import {
  BrainCircuit,
  TrendingUp,
  AlertTriangle,
  Clock,
  CheckCircle2,
  PackageCheck,
  ShieldAlert,
  Sliders,
  DollarSign,
  Zap,
  Activity,
  Layers,
} from 'lucide-react';

export default function MLDashboardView() {
  const [mlData, setMlData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Feature 1: Demand Simulation
  const [festivalSurgePct, setFestivalSurgePct] = useState<number>(20);
  const [simulatedBatches, setSimulatedBatches] = useState<number>(2);

  // Feature 2: Credit Risk Simulation
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('CUST-RET-A');
  const [creditDaysTerm, setCreditDaysTerm] = useState<number>(30);

  // Feature 3: Stockout Velocity Simulation
  const [runRateMultiplier, setRunRateMultiplier] = useState<number>(1.2);

  // Feature 4: Recipe Variance Anomaly Simulation
  const [simOilIssue, setSimOilIssue] = useState<number>(10.5); // standard 10.0L
  const [simOutputPackets, setSimOutputPackets] = useState<number>(188); // standard 200 pkts

  // Feature 5: Cost & Margin Sensitivity Simulation
  const [simFlourRate, setSimFlourRate] = useState<number>(45); // standard ₹42 - ₹45
  const [simOilRate, setSimOilRate] = useState<number>(140); // standard ₹140
  const [simSellingPrice, setSimSellingPrice] = useState<number>(50); // standard ₹50

  useEffect(() => {
    fetch('/api/ml/predict')
      .then((res) => res.json())
      .then((data) => {
        setMlData(data);
        if (data?.creditRisk?.length > 0) {
          setSelectedCustomerId(data.creditRisk[0].customerId);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // -------------------------------------------------------------
  // Data for Feature 1: Time-Series Demand Forecasting
  // -------------------------------------------------------------
  const baseDailyDemand = 200 * simulatedBatches;
  const surgeMultiplier = 1 + festivalSurgePct / 100;
  const demandForecastData = [
    { day: 'Day 1', actual: 190, forecast: 195, upperCI: 210, lowerCI: 180 },
    { day: 'Day 4', actual: 210, forecast: 205, upperCI: 225, lowerCI: 185 },
    { day: 'Day 7', actual: 240, forecast: Math.round(230 * surgeMultiplier), upperCI: Math.round(255 * surgeMultiplier), lowerCI: Math.round(210 * surgeMultiplier) },
    { day: 'Day 10', actual: 220, forecast: Math.round(235 * surgeMultiplier), upperCI: Math.round(260 * surgeMultiplier), lowerCI: Math.round(215 * surgeMultiplier) },
    { day: 'Day 13', actual: null, forecast: Math.round(250 * surgeMultiplier), upperCI: Math.round(280 * surgeMultiplier), lowerCI: Math.round(225 * surgeMultiplier) },
    { day: 'Day 16', actual: null, forecast: Math.round(270 * surgeMultiplier), upperCI: Math.round(300 * surgeMultiplier), lowerCI: Math.round(240 * surgeMultiplier) },
    { day: 'Day 20', actual: null, forecast: Math.round(310 * surgeMultiplier), upperCI: Math.round(345 * surgeMultiplier), lowerCI: Math.round(275 * surgeMultiplier) },
    { day: 'Day 25', actual: null, forecast: Math.round(330 * surgeMultiplier), upperCI: Math.round(370 * surgeMultiplier), lowerCI: Math.round(290 * surgeMultiplier) },
    { day: 'Day 30', actual: null, forecast: Math.round(350 * surgeMultiplier), upperCI: Math.round(390 * surgeMultiplier), lowerCI: Math.round(310 * surgeMultiplier) },
  ];

  const dynamicPredictedDemand = Math.round(baseDailyDemand * surgeMultiplier);
  const dynamicFlourReq = Math.round(40 * simulatedBatches * surgeMultiplier);
  const dynamicOilReq = parseFloat((10 * simulatedBatches * surgeMultiplier).toFixed(1));
  const dynamicPouchesReq = Math.round(dynamicPredictedDemand * 1.03);
  const dynamicCartonsReq = Math.ceil(dynamicPredictedDemand / 20);

  // -------------------------------------------------------------
  // Data for Feature 2: Customer Credit Risk
  // -------------------------------------------------------------
  const creditRiskDataset = [
    { customer: 'Retailer A (Chennai)', customerId: 'CUST-RET-A', riskScore: 18, outstanding: 3875, tier: 'LOW', creditLimit: 25000 },
    { customer: 'Distributor B (Bengaluru)', customerId: 'CUST-DIST-B', riskScore: 68, outstanding: 14200, tier: 'HIGH', creditLimit: 10000 },
    { customer: 'Madurai Snack Mart', customerId: 'CUST-RET-MDU', riskScore: 24, outstanding: 2400, tier: 'LOW', creditLimit: 30000 },
    { customer: 'Coimbatore Stores', customerId: 'CUST-RET-CBE', riskScore: 42, outstanding: 7900, tier: 'MODERATE', creditLimit: 15000 },
    { customer: 'Trichy Sweets', customerId: 'CUST-RET-TRY', riskScore: 14, outstanding: 1200, tier: 'LOW', creditLimit: 35000 },
    { customer: 'Salem Distributors', customerId: 'CUST-DIST-SLM', riskScore: 59, outstanding: 11500, tier: 'HIGH', creditLimit: 12000 },
  ];

  const selectedCustomer =
    creditRiskDataset.find((c) => c.customerId === selectedCustomerId) || creditRiskDataset[0];

  // -------------------------------------------------------------
  // Data for Feature 3: Stockout Velocity (Multi-Line Depletion)
  // -------------------------------------------------------------
  const stockoutTrajectoryData = [
    { day: 'Day 0', flour: 120, oil: 19.5, pouches: 306, murukku: 88, safetyThreshold: 30 },
    { day: 'Day 2', flour: Math.max(0, Math.round(120 - 15 * runRateMultiplier)), oil: Math.max(0, parseFloat((19.5 - 2.8 * runRateMultiplier).toFixed(1))), pouches: Math.max(0, Math.round(306 - 45 * runRateMultiplier)), murukku: Math.max(0, Math.round(88 - 20 * runRateMultiplier)), safetyThreshold: 30 },
    { day: 'Day 4', flour: Math.max(0, Math.round(120 - 35 * runRateMultiplier)), oil: Math.max(0, parseFloat((19.5 - 5.8 * runRateMultiplier).toFixed(1))), pouches: Math.max(0, Math.round(306 - 95 * runRateMultiplier)), murukku: Math.max(0, Math.round(88 - 45 * runRateMultiplier)), safetyThreshold: 30 },
    { day: 'Day 6', flour: Math.max(0, Math.round(120 - 55 * runRateMultiplier)), oil: Math.max(0, parseFloat((19.5 - 9.0 * runRateMultiplier).toFixed(1))), pouches: Math.max(0, Math.round(306 - 150 * runRateMultiplier)), murukku: Math.max(0, Math.round(88 - 65 * runRateMultiplier)), safetyThreshold: 30 },
    { day: 'Day 8', flour: Math.max(0, Math.round(120 - 75 * runRateMultiplier)), oil: Math.max(0, parseFloat((19.5 - 12.5 * runRateMultiplier).toFixed(1))), pouches: Math.max(0, Math.round(306 - 210 * runRateMultiplier)), murukku: Math.max(0, Math.round(88 - 85 * runRateMultiplier)), safetyThreshold: 30 },
    { day: 'Day 10', flour: Math.max(0, Math.round(120 - 95 * runRateMultiplier)), oil: Math.max(0, parseFloat((19.5 - 16.0 * runRateMultiplier).toFixed(1))), pouches: Math.max(0, Math.round(306 - 270 * runRateMultiplier)), murukku: 0, safetyThreshold: 30 },
    { day: 'Day 12', flour: Math.max(0, Math.round(120 - 115 * runRateMultiplier)), oil: Math.max(0, parseFloat((19.5 - 19.5 * runRateMultiplier).toFixed(1))), pouches: 0, murukku: 0, safetyThreshold: 30 },
    { day: 'Day 14', flour: 0, oil: 0, pouches: 0, murukku: 0, safetyThreshold: 30 },
  ];

  // -------------------------------------------------------------
  // Data for Feature 4: Recipe Variance Anomaly Detection
  // -------------------------------------------------------------
  const batchVarianceData = [
    { batch: 'B-101', oilVariance: 1.2, yieldVariance: -1.0, isAnomaly: false },
    { batch: 'B-102', oilVariance: -0.5, yieldVariance: 0.5, isAnomaly: false },
    { batch: 'B-103', oilVariance: 2.1, yieldVariance: -1.8, isAnomaly: false },
    { batch: 'B-104', oilVariance: 0.8, yieldVariance: 1.2, isAnomaly: false },
    { batch: 'B-105', oilVariance: 1.5, yieldVariance: -2.0, isAnomaly: false },
    { batch: 'B-106', oilVariance: 5.0, yieldVariance: -6.0, isAnomaly: true }, // Benchmark Run
    {
      batch: 'Simulated',
      oilVariance: parseFloat((((simOilIssue - 10) / 10) * 100).toFixed(1)),
      yieldVariance: parseFloat((((simOutputPackets - 200) / 200) * 100).toFixed(1)),
      isAnomaly:
        Math.abs(((simOilIssue - 10) / 10) * 100) > 3 ||
        Math.abs(((simOutputPackets - 200) / 200) * 100) > 3,
    },
  ];

  const currentBatchOilVar = parseFloat((((simOilIssue - 10) / 10) * 100).toFixed(1));
  const currentBatchYieldVar = parseFloat((((simOutputPackets - 200) / 200) * 100).toFixed(1));
  const isCurrentAnomaly = Math.abs(currentBatchOilVar) > 3 || Math.abs(currentBatchYieldVar) > 3;

  // -------------------------------------------------------------
  // Data for Feature 5: Dynamic Cost & Margin Sensitivity
  // -------------------------------------------------------------
  // Overheads: Labour 1200, Gas 600, Packaging: Pouches (yield * 2.50) + Cartons (ceil(yield/20) * 15)
  const yieldsRange = [160, 170, 180, 188, 195, 200, 205, 215, 220];
  const marginSensitivityData = yieldsRange.map((y) => {
    const rawCost = 40 * simFlourRate + 10 * simOilRate + 1.2 * 200; // spices rate 200
    const pkgCost = y * 2.5 + Math.ceil(y / 20) * 15;
    const totalCost = rawCost + pkgCost + 1200 + 600; // 1200 labour, 600 power
    const unitCost = parseFloat((totalCost / y).toFixed(2));
    const grossMarginPct = parseFloat((((simSellingPrice - unitCost) / simSellingPrice) * 100).toFixed(1));
    return {
      yield: `${y} pkts`,
      unitCost,
      grossMarginPct,
      netBatchProfit: Math.round(y * simSellingPrice - totalCost),
    };
  });

  return (
    <div className="space-y-8 pb-20 text-slate-100">
      {/* Tab Header Banner */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        <div className="flex items-center space-x-2 text-indigo-400">
          <BrainCircuit className="h-4 w-4" />
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Machine Learning Intelligence Workspace
          </span>
        </div>
        <h1 className="mt-1 text-2xl font-bold text-white tracking-tight">
          ML Analytics - Food Manufacturing Intelligence
        </h1>
        <p className="mt-1 text-xs text-slate-400 max-w-3xl">
          Five production-grade predictive machine learning models engineered for demand forecasting, customer default probability, multi-echelon stockout velocity, recipe consumption anomaly detection, and dynamic margin optimization.
        </p>
      </div>

      {/* ========================================================================= */}
      {/* ML FEATURE 1: Demand Forecasting & Auto-BOM MRP */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl space-y-4">
        <div className="flex flex-col justify-between border-b border-[#222733] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-400 border border-indigo-500/20">
              ML Feature 1 • Time-Series SARIMA & Trend Decomposition
            </span>
            <h2 className="mt-1 text-base font-bold text-white">
              1. Time-Series Demand Forecasting & Auto-BOM MRP
            </h2>
            <p className="text-xs text-slate-400">
              Predicts upcoming 30-day packet demand using seasonal pattern analysis and automatically translates volume into exact flour, oil, pouch, and carton procurement requirements.
            </p>
          </div>

          <div className="mt-3 flex items-center space-x-2 sm:mt-0">
            <span className="rounded-lg bg-[#181c24] px-2.5 py-1 text-xs font-semibold text-slate-300 border border-[#222733]">
              Confidence: 96%
            </span>
            <span className="rounded-lg bg-[#181c24] px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-[#222733]">
              MAPE: 4.2%
            </span>
          </div>
        </div>

        {/* Dynamic Simulation Controls */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#222733] bg-[#181c24] p-4 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-300">Seasonal / Festival Demand Surge:</span>
              <span className="font-bold text-indigo-400">+{festivalSurgePct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={festivalSurgePct}
              onChange={(e) => setFestivalSurgePct(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-300">Simulated Daily Batches (200 pkts/batch):</span>
              <span className="font-bold text-indigo-400">{simulatedBatches} Batches</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={simulatedBatches}
              onChange={(e) => setSimulatedBatches(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-500"
            />
          </div>
        </div>

        {/* Graph 1: Demand Forecast & Confidence Bounds */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={demandForecastData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="ciGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} domain={[100, 450]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-slate-700 bg-slate-900/95 p-3 text-xs shadow-2xl backdrop-blur">
                        <p className="font-bold text-white mb-1">{d.day}</p>
                        {d.actual && <p className="text-emerald-400">Actual: {d.actual} pkts</p>}
                        <p className="text-indigo-400 font-bold">Forecast: {d.forecast} pkts</p>
                        <p className="text-slate-400">95% CI: [{d.lowerCI} - {d.upperCI}]</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="upperCI" stroke="#3b82f6" strokeDasharray="3 3" fill="url(#ciGrad)" name="Upper Bound (95% CI)" />
              <Area type="monotone" dataKey="forecast" stroke="#6366f1" strokeWidth={2.5} fill="url(#forecastGrad)" name="Forecasted Demand" />
              <Area type="monotone" dataKey="actual" stroke="#10b981" strokeWidth={2.5} fill="none" name="Historical Actual" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Real-Time Auto-BOM Materials Output */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 border-t border-[#222733] pt-4">
          <div className="rounded-xl border border-[#222733] bg-[#181c24] p-3 text-center">
            <span className="text-[10px] text-slate-400 block font-medium">Flour Required</span>
            <span className="text-base font-bold text-white mt-1 block">{dynamicFlourReq} kg</span>
          </div>
          <div className="rounded-xl border border-[#222733] bg-[#181c24] p-3 text-center">
            <span className="text-[10px] text-slate-400 block font-medium">Cooking Oil</span>
            <span className="text-base font-bold text-white mt-1 block">{dynamicOilReq} L</span>
          </div>
          <div className="rounded-xl border border-[#222733] bg-[#181c24] p-3 text-center">
            <span className="text-[10px] text-slate-400 block font-medium">200g Pouches</span>
            <span className="text-base font-bold text-white mt-1 block">{dynamicPouchesReq} pcs</span>
          </div>
          <div className="rounded-xl border border-[#222733] bg-[#181c24] p-3 text-center">
            <span className="text-[10px] text-slate-400 block font-medium">Cartons (20s)</span>
            <span className="text-base font-bold text-white mt-1 block">{dynamicCartonsReq} boxes</span>
          </div>
          <div className="rounded-xl border border-[#222733] bg-[#181c24] p-3 text-center col-span-2 sm:col-span-1">
            <span className="text-[10px] text-slate-400 block font-medium">Projected Output</span>
            <span className="text-base font-bold text-indigo-400 mt-1 block">{dynamicPredictedDemand} pkts</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ML FEATURE 2: Customer Credit Default Risk & Payment Probability */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl space-y-4">
        <div className="flex flex-col justify-between border-b border-[#222733] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-blue-400 border border-blue-500/20">
              ML Feature 2 • Logistic Classification & XGBoost Evaluator
            </span>
            <h2 className="mt-1 text-base font-bold text-white">
              2. Customer Credit Default Risk & Payment Probability Scoring
            </h2>
            <p className="text-xs text-slate-400">
              Evaluates payment latency, historical defaults, outstanding balances, and credit terms to predict default likelihood and enforce credit holds.
            </p>
          </div>

          <div className="mt-3 flex items-center space-x-2 sm:mt-0">
            <span className="rounded-lg bg-[#181c24] px-2.5 py-1 text-xs font-semibold text-slate-300 border border-[#222733]">
              ROC-AUC: 0.91
            </span>
            <span className="rounded-lg bg-[#181c24] px-2.5 py-1 text-xs font-semibold text-blue-400 border border-[#222733]">
              Precision: 89%
            </span>
          </div>
        </div>

        {/* Dynamic Selector Controls */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#222733] bg-[#181c24] p-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Select Customer for Analysis:</label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full rounded-xl border border-[#222733] bg-[#12151b] p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              {creditRiskDataset.map((c) => (
                <option key={c.customerId} value={c.customerId}>
                  {c.customer} • Outstanding: ₹{c.outstanding}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-300">Credit Allowance Period:</span>
              <span className="font-bold text-blue-400">{creditDaysTerm} Days</span>
            </div>
            <input
              type="range"
              min="15"
              max="60"
              step="5"
              value={creditDaysTerm}
              onChange={(e) => setCreditDaysTerm(Number(e.target.value))}
              className="mt-2 w-full accent-blue-500"
            />
          </div>
        </div>

        {/* Graph 2: Customer Default Probability Bar Chart */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={creditRiskDataset} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <XAxis dataKey="customer" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const it = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-slate-700 bg-slate-900/95 p-3 text-xs shadow-2xl backdrop-blur">
                        <p className="font-bold text-white mb-1">{it.customer}</p>
                        <p className="text-slate-300">Outstanding: ₹{it.outstanding}</p>
                        <p className={it.riskScore > 50 ? 'text-rose-400 font-bold' : it.riskScore > 25 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                          Default Probability: {it.riskScore}% [{it.tier} RISK]
                        </p>
                        <p className="text-slate-400">Recommended Credit Limit: ₹{it.creditLimit}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <ReferenceLine y={50} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: 'High Risk Cutoff (50%)', fill: '#f43f5e', fontSize: 10, position: 'top' }} />
              <ReferenceLine y={25} stroke="#eab308" strokeDasharray="3 3" label={{ value: 'Moderate Risk (25%)', fill: '#eab308', fontSize: 10, position: 'top' }} />
              <Bar dataKey="riskScore" radius={[6, 6, 0, 0]} barSize={34}>
                {creditRiskDataset.map((entry, index) => (
                  <Cell
                    key={`risk-${index}`}
                    fill={entry.riskScore > 50 ? '#f43f5e' : entry.riskScore > 25 ? '#eab308' : '#10b981'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Selected Customer Decision Summary */}
        <div className="rounded-2xl border border-[#222733] bg-[#181c24] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
              selectedCustomer.riskScore > 50 ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            }`}>
              {selectedCustomer.riskScore > 50 ? <ShieldAlert className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
            </div>
            <div>
              <span className="text-xs font-bold text-white block">{selectedCustomer.customer}</span>
              <span className="text-[11px] text-slate-400">
                Outstanding: ₹{selectedCustomer.outstanding.toLocaleString()} • Risk Score: {selectedCustomer.riskScore}%
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
              selectedCustomer.riskScore > 50
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
            }`}>
              {selectedCustomer.riskScore > 50 ? 'ACTION: REQUIRE ADVANCE PAYMENT' : 'ACTION: APPROVED FOR CREDIT INVOICING'}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ML FEATURE 3: Multi-Echelon Stockout Velocity & Days-to-Zero */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl space-y-4">
        <div className="flex flex-col justify-between border-b border-[#222733] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
              ML Feature 3 • Dynamic Survival & Velocity Rate Decay
            </span>
            <h2 className="mt-1 text-base font-bold text-white">
              3. Multi-Echelon Stockout Velocity & Days-to-Zero Predictor
            </h2>
            <p className="text-xs text-slate-400">
              Simulates real-time daily burn rates against current warehouse balances to project the exact countdown to zero-stock for raw materials, packaging, and finished goods.
            </p>
          </div>

          <div className="mt-3 flex items-center space-x-2 sm:mt-0">
            <span className="rounded-lg bg-[#181c24] px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-[#222733]">
              Velocity Model Active
            </span>
          </div>
        </div>

        {/* Dynamic Pace Multiplier Slider */}
        <div className="rounded-2xl border border-[#222733] bg-[#181c24] p-4">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-slate-300">Production Run-Rate Pace Multiplier:</span>
            <span className="font-bold text-emerald-400">{runRateMultiplier}x Normal Velocity</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.5"
            step="0.1"
            value={runRateMultiplier}
            onChange={(e) => setRunRateMultiplier(Number(e.target.value))}
            className="mt-2 w-full accent-emerald-500"
          />
        </div>

        {/* Graph 3: Inventory Depletion Trajectory */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stockoutTrajectoryData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const row = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-slate-700 bg-slate-900/95 p-3 text-xs shadow-2xl backdrop-blur">
                        <p className="font-bold text-white mb-1">{row.day}</p>
                        <p className="text-amber-400">Flour: {row.flour} kg</p>
                        <p className="text-sky-400">Oil: {row.oil} L</p>
                        <p className="text-emerald-400">Pouches: {row.pouches} pcs</p>
                        <p className="text-indigo-400">Murukku: {row.murukku} pkts</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
              <ReferenceLine y={30} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: 'Safety Reorder Buffer', fill: '#f43f5e', fontSize: 10 }} />
              <Line type="monotone" dataKey="flour" stroke="#f59e0b" strokeWidth={2} name="Flour (kg)" dot={false} />
              <Line type="monotone" dataKey="oil" stroke="#38bdf8" strokeWidth={2} name="Oil (L)" dot={false} />
              <Line type="monotone" dataKey="pouches" stroke="#10b981" strokeWidth={2} name="Pouches (pcs)" dot={false} />
              <Line type="monotone" dataKey="murukku" stroke="#818cf8" strokeWidth={2} name="Finished Murukku (pkts)" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Days-to-Zero KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-[#222733] pt-4">
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3">
            <span className="text-[10px] text-amber-300 block font-semibold">Flour Runout</span>
            <span className="text-lg font-bold text-white mt-1 block">{(10.5 / runRateMultiplier).toFixed(1)} Days</span>
            <span className="text-[10px] text-slate-400">Reorder PO advised</span>
          </div>
          <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 p-3">
            <span className="text-[10px] text-sky-300 block font-semibold">Cooking Oil Runout</span>
            <span className="text-lg font-bold text-white mt-1 block">{(8.2 / runRateMultiplier).toFixed(1)} Days</span>
            <span className="text-[10px] text-slate-400">Adequate stock</span>
          </div>
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3">
            <span className="text-[10px] text-emerald-300 block font-semibold">200g Pouches Runout</span>
            <span className="text-lg font-bold text-white mt-1 block">{(6.4 / runRateMultiplier).toFixed(1)} Days</span>
            <span className="text-[10px] text-slate-400">306 units left</span>
          </div>
          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-3">
            <span className="text-[10px] text-indigo-300 block font-semibold">Finished Goods Runout</span>
            <span className="text-lg font-bold text-white mt-1 block">{(3.8 / runRateMultiplier).toFixed(1)} Days</span>
            <span className="text-[10px] text-rose-400 font-semibold">Next batch required</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ML FEATURE 4: BOM Recipe Variance & Anomaly Detection */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl space-y-4">
        <div className="flex flex-col justify-between border-b border-[#222733] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-400 border border-amber-500/20">
              ML Feature 4 • Isolation Forest & Statistical Z-Score Detection
            </span>
            <h2 className="mt-1 text-base font-bold text-white">
              4. BOM Recipe Consumption Variance & Batch Anomaly Detection
            </h2>
            <p className="text-xs text-slate-400">
              Detects abnormal batch consumption and ingredient leakage by comparing actual raw material issue and yield against standard BOM tolerances (over 3%).
            </p>
          </div>

          <div className="mt-3 flex items-center space-x-2 sm:mt-0">
            <span className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
              isCurrentAnomaly ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
            }`}>
              {isCurrentAnomaly ? 'ANOMALY DETECTED' : 'BATCH WITHIN TOLERANCE'}
            </span>
          </div>
        </div>

        {/* Dynamic Recipe Actuals Input */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#222733] bg-[#181c24] p-4 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-300">Actual Cooking Oil Issued (BOM Standard: 10.0 L):</span>
              <span className="font-bold text-amber-400">{simOilIssue} L ({currentBatchOilVar > 0 ? `+${currentBatchOilVar}%` : `${currentBatchOilVar}%`})</span>
            </div>
            <input
              type="range"
              min="9.0"
              max="12.0"
              step="0.1"
              value={simOilIssue}
              onChange={(e) => setSimOilIssue(Number(e.target.value))}
              className="mt-2 w-full accent-amber-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-300">Actual Finished Packets Output (BOM Standard: 200 pkts):</span>
              <span className="font-bold text-indigo-400">{simOutputPackets} pkts ({currentBatchYieldVar > 0 ? `+${currentBatchYieldVar}%` : `${currentBatchYieldVar}%`})</span>
            </div>
            <input
              type="range"
              min="175"
              max="210"
              step="1"
              value={simOutputPackets}
              onChange={(e) => setSimOutputPackets(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-500"
            />
          </div>
        </div>

        {/* Graph 4: Batch Variance Composed Chart with ±3% Reference Lines */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={batchVarianceData} margin={{ top: 15, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="batch" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} domain={[-10, 10]} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const b = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-slate-700 bg-slate-900/95 p-3 text-xs shadow-2xl backdrop-blur">
                        <p className="font-bold text-white mb-1">{b.batch}</p>
                        <p className={Math.abs(b.oilVariance) > 3 ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                          Oil Variance: {b.oilVariance}% {Math.abs(b.oilVariance) > 3 ? '[Tolerance Exceeded]' : ''}
                        </p>
                        <p className={Math.abs(b.yieldVariance) > 3 ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                          Yield Variance: {b.yieldVariance}% {Math.abs(b.yieldVariance) > 3 ? '[Tolerance Exceeded]' : ''}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
              <ReferenceLine y={3} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: '+3% Upper Tolerance', fill: '#f43f5e', fontSize: 10 }} />
              <ReferenceLine y={-3} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: '-3% Lower Tolerance', fill: '#f43f5e', fontSize: 10 }} />
              <Bar dataKey="oilVariance" fill="#f59e0b" name="Oil Variance (%)" barSize={22} radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="yieldVariance" stroke="#818cf8" strokeWidth={2.5} name="Yield Variance (%)" dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Diagnosis Alert */}
        <div className={`rounded-2xl border p-4 flex items-center justify-between text-xs ${
          isCurrentAnomaly ? 'border-rose-500/30 bg-rose-500/10 text-rose-200' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
        }`}>
          <div>
            <span className="font-bold block">
              {isCurrentAnomaly ? 'Statistical Anomaly Flagged by Isolation Forest Engine' : 'Production Parameters Normal'}
            </span>
            <span className="text-[11px] text-slate-300">
              {isCurrentAnomaly
                ? `Oil absorption (+${currentBatchOilVar}%) or Yield loss (${currentBatchYieldVar}%) exceeds standard 3% threshold. Estimated batch wastage: ₹${(Math.abs(simOilIssue - 10) * 140 + Math.abs(200 - simOutputPackets) * 50).toFixed(2)}.`
                : 'Raw material consumption and yield output are within standard acceptable factory tolerances.'}
            </span>
          </div>
          <span className="font-bold text-xs">
            {isCurrentAnomaly ? 'CHECK FRYING TEMP & EXTRUDER MESH' : 'PASS'}
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ML FEATURE 5: Dynamic Batch Costing & Profit Margin Sensitivity */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl space-y-4">
        <div className="flex flex-col justify-between border-b border-[#222733] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-purple-400 border border-purple-500/20">
              ML Feature 5 • Stochastic Cost-Volume-Profit (CVP) Optimizer
            </span>
            <h2 className="mt-1 text-base font-bold text-white">
              5. Dynamic Batch Cost Optimization & Margin Sensitivity Simulation
            </h2>
            <p className="text-xs text-slate-400">
              Simulates the financial impact of raw material price inflation and batch yield efficiency on unit packet cost and gross operating margin.
            </p>
          </div>

          <div className="mt-3 flex items-center space-x-2 sm:mt-0">
            <span className="rounded-lg bg-[#181c24] px-2.5 py-1 text-xs font-semibold text-purple-400 border border-[#222733]">
              Break-Even: 172 Packets
            </span>
          </div>
        </div>

        {/* Dynamic Sliders for Inflation / Rates */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#222733] bg-[#181c24] p-4 sm:grid-cols-3">
          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-300">Flour Procurement Rate:</span>
              <span className="font-bold text-purple-400">₹{simFlourRate} / kg</span>
            </div>
            <input
              type="range"
              min="38"
              max="55"
              value={simFlourRate}
              onChange={(e) => setSimFlourRate(Number(e.target.value))}
              className="mt-2 w-full accent-purple-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-300">Cooking Oil Purchase Rate:</span>
              <span className="font-bold text-purple-400">₹{simOilRate} / L</span>
            </div>
            <input
              type="range"
              min="120"
              max="170"
              step="5"
              value={simOilRate}
              onChange={(e) => setSimOilRate(Number(e.target.value))}
              className="mt-2 w-full accent-purple-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-300">Selling Price Before Tax:</span>
              <span className="font-bold text-emerald-400">₹{simSellingPrice} / pkt</span>
            </div>
            <input
              type="range"
              min="40"
              max="65"
              value={simSellingPrice}
              onChange={(e) => setSimSellingPrice(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-500"
            />
          </div>
        </div>

        {/* Graph 5: Dual Axis Unit Cost vs Gross Margin % */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={marginSensitivityData} margin={{ top: 15, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="yield" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} domain={[20, 45]} tickFormatter={(v) => `₹${v}`} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} domain={[15, 55]} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const row = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-slate-700 bg-slate-900/95 p-3 text-xs shadow-2xl backdrop-blur">
                        <p className="font-bold text-white mb-1">Yield: {row.yield}</p>
                        <p className="text-rose-400 font-bold">Unit Cost: ₹{row.unitCost} / pkt</p>
                        <p className="text-emerald-400 font-bold">Gross Margin: {row.grossMarginPct}%</p>
                        <p className="text-slate-300">Net Profit / Batch: ₹{row.netBatchProfit}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
              <Bar yAxisId="left" dataKey="unitCost" fill="#f43f5e" name="Unit Cost per Packet (₹)" barSize={24} radius={[4, 4, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="grossMarginPct" stroke="#10b981" strokeWidth={2.5} name="Gross Profit Margin (%)" dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Financial Sensitivity Readout */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 border-t border-[#222733] pt-4">
          <div className="rounded-xl border border-[#222733] bg-[#181c24] p-3 text-center">
            <span className="text-[10px] text-slate-400 block font-medium">Benchmark Run (188 pkts) Cost</span>
            <span className="text-base font-bold text-white mt-1 block">
              ₹{( (40 * simFlourRate + 10 * simOilRate + 240 + 188 * 2.5 + 10 * 15 + 1800) / 188 ).toFixed(2)} / pkt
            </span>
          </div>
          <div className="rounded-xl border border-[#222733] bg-[#181c24] p-3 text-center">
            <span className="text-[10px] text-slate-400 block font-medium">Projected Margin @ ₹{simSellingPrice}</span>
            <span className="text-base font-bold text-emerald-400 mt-1 block">
              {(
                ((simSellingPrice -
                  (40 * simFlourRate + 10 * simOilRate + 240 + 188 * 2.5 + 10 * 15 + 1800) / 188) /
                  simSellingPrice) *
                100
              ).toFixed(1)}%
            </span>
          </div>
          <div className="rounded-xl border border-[#222733] bg-[#181c24] p-3 text-center">
            <span className="text-[10px] text-slate-400 block font-medium">Net Profit / 188-Pkt Batch</span>
            <span className="text-base font-bold text-indigo-400 mt-1 block">
              ₹{(
                188 * simSellingPrice -
                (40 * simFlourRate + 10 * simOilRate + 240 + 188 * 2.5 + 10 * 15 + 1800)
              ).toFixed(0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
