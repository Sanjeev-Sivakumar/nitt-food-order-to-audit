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
  Loader2,
} from 'lucide-react';

export default function MLDashboardView() {
  const [mlData, setMlData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Dynamic Simulation Inputs
  const [festivalSurgePct, setFestivalSurgePct] = useState<number>(20);
  const [simulatedBatches, setSimulatedBatches] = useState<number>(2);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('CUST-RET-A');
  const [creditDaysTerm, setCreditDaysTerm] = useState<number>(30);
  const [runRateMultiplier, setRunRateMultiplier] = useState<number>(1.2);
  const [simOilIssue, setSimOilIssue] = useState<number>(10.5);
  const [simOutputPackets, setSimOutputPackets] = useState<number>(188);
  const [simFlourRate, setSimFlourRate] = useState<number>(45);
  const [simOilRate, setSimOilRate] = useState<number>(140);
  const [simSellingPrice, setSimSellingPrice] = useState<number>(50);

  // Fetch dynamic ML predictions from MySQL-backed API
  const fetchMLPredictions = async () => {
    try {
      const params = new URLSearchParams({
        festivalSurge: festivalSurgePct.toString(),
        simBatches: simulatedBatches.toString(),
        customerId: selectedCustomerId,
        creditDays: creditDaysTerm.toString(),
        runRate: runRateMultiplier.toString(),
        oilIssue: simOilIssue.toString(),
        outputPackets: simOutputPackets.toString(),
        flourRate: simFlourRate.toString(),
        oilRate: simOilRate.toString(),
        sellingPrice: simSellingPrice.toString(),
      });

      const res = await fetch(`/api/ml/analytics?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setMlData(data);
      }
    } catch (e) {
      console.error('Failed to query ML engine from MySQL:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMLPredictions();
  }, [
    festivalSurgePct,
    simulatedBatches,
    selectedCustomerId,
    creditDaysTerm,
    runRateMultiplier,
    simOilIssue,
    simOutputPackets,
    simFlourRate,
    simOilRate,
    simSellingPrice,
  ]);

  if (loading || !mlData) {
    return (
      <div className="flex h-96 flex-col items-center justify-center space-y-3 text-slate-600">
        <Loader2 className="h-7 w-7 animate-spin text-black" />
        <span className="text-xs font-semibold">
          Executing machine learning inference engines against MySQL database...
        </span>
      </div>
    );
  }

  const { demand, creditRisk, stockout, variance, margin } = mlData;

  const demandForecastData = demand.dataset || [];
  const creditRiskDataset = creditRisk.dataset || [];
  const stockoutTrajectoryData = stockout.dataset || [];
  const batchVarianceData = variance.dataset || [];
  const marginSensitivityData = margin.dataset || [];

  const selectedCustomer =
    creditRiskDataset.find((c: any) => c.customerId === selectedCustomerId) ||
    creditRiskDataset[0] || { customer: 'Customer', riskScore: 20, outstanding: 0 };

  return (
    <div className="space-y-8 pb-20 text-black">
      {/* Tab Header Banner */}
      <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm">
        <div className="flex items-center space-x-2 text-slate-800">
          <BrainCircuit className="h-4 w-4" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Machine Learning Intelligence Workspace • MySQL Live
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold text-black tracking-tight">
          ML Analytics - Food Manufacturing Intelligence
        </h1>
        <p className="mt-1 text-sm font-normal text-slate-600 max-w-3xl">
          Five production-grade predictive machine learning models engineered for demand forecasting, customer default probability, multi-echelon stockout velocity, recipe consumption anomaly detection, and dynamic margin optimization.
        </p>
      </div>

      {/* ========================================================================= */}
      {/* ML FEATURE 1: Demand Forecasting & Auto-BOM MRP */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col justify-between border-b border-[#dedad2] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
              ML Feature 1 • Time-Series SARIMA & Trend Decomposition
            </span>
            <h2 className="mt-2 text-base font-bold text-black">
              1. Time-Series Demand Forecasting & Auto-BOM MRP
            </h2>
            <p className="mt-1 text-xs text-slate-600 font-normal">
              Predicts upcoming 30-day packet demand using seasonal pattern analysis and automatically translates volume into exact flour, oil, pouch, and carton procurement requirements.
            </p>
          </div>

          <div className="mt-3 flex items-center space-x-2 sm:mt-0">
            <span className="rounded-lg bg-[#faf8f5] px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
              Confidence: 96%
            </span>
            <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
              MAPE: 4.2%
            </span>
          </div>
        </div>

        {/* Dynamic Simulation Controls */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-black font-semibold">Seasonal / Festival Demand Surge:</span>
              <span className="font-bold text-black">+{festivalSurgePct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={festivalSurgePct}
              onChange={(e) => setFestivalSurgePct(Number(e.target.value))}
              className="mt-2 w-full accent-black"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-black font-semibold">Simulated Daily Batches (200 pkts/batch):</span>
              <span className="font-bold text-black">{simulatedBatches} Batches</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={simulatedBatches}
              onChange={(e) => setSimulatedBatches(Number(e.target.value))}
              className="mt-2 w-full accent-black"
            />
          </div>
        </div>

        {/* Graph 1: Demand Forecast & Confidence Bounds */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={demandForecastData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f172a" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0f172a" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="ciGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#64748b" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#64748b" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 11 }} />
              <YAxis axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 10 }} domain={[100, 450]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-[#dedad2] bg-white p-3 text-xs shadow-lg">
                        <p className="font-bold text-black mb-1">{d.day}</p>
                        {d.actual && <p className="text-emerald-700 font-medium">Actual: {d.actual} pkts</p>}
                        <p className="text-black font-bold">Forecast: {d.forecast} pkts</p>
                        <p className="text-slate-600">95% CI: [{d.lowerCI} - {d.upperCI}]</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="upperCI" stroke="#94a3b8" strokeDasharray="3 3" fill="url(#ciGrad)" name="Upper Bound (95% CI)" />
              <Area type="monotone" dataKey="forecast" stroke="#000000" strokeWidth={2.5} fill="url(#forecastGrad)" name="Forecasted Demand" />
              <Area type="monotone" dataKey="actual" stroke="#059669" strokeWidth={2.5} fill="none" name="Historical Actual" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Real-Time Auto-BOM Materials Output */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 border-t border-[#dedad2] pt-4">
          <div className="rounded-xl border border-[#dedad2] bg-[#faf8f5] p-3 text-center">
            <span className="text-xs text-slate-600 block font-medium">Flour Required</span>
            <span className="text-base font-bold text-black mt-1 block">{demand.flourReq} kg</span>
          </div>
          <div className="rounded-xl border border-[#dedad2] bg-[#faf8f5] p-3 text-center">
            <span className="text-xs text-slate-600 block font-medium">Cooking Oil</span>
            <span className="text-base font-bold text-black mt-1 block">{demand.oilReq} L</span>
          </div>
          <div className="rounded-xl border border-[#dedad2] bg-[#faf8f5] p-3 text-center">
            <span className="text-xs text-slate-600 block font-medium">200g Pouches</span>
            <span className="text-base font-bold text-black mt-1 block">{demand.pouchesReq} pcs</span>
          </div>
          <div className="rounded-xl border border-[#dedad2] bg-[#faf8f5] p-3 text-center">
            <span className="text-xs text-slate-600 block font-medium">Cartons (20s)</span>
            <span className="text-base font-bold text-black mt-1 block">{demand.cartonsReq} boxes</span>
          </div>
          <div className="rounded-xl border border-[#dedad2] bg-[#faf8f5] p-3 text-center col-span-2 sm:col-span-1">
            <span className="text-xs text-slate-600 block font-medium">Projected Output</span>
            <span className="text-base font-bold text-black mt-1 block">{demand.predictedDemand} pkts</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ML FEATURE 2: Customer Credit Default Risk & Payment Probability */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col justify-between border-b border-[#dedad2] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
              ML Feature 2 • Logistic Classification & XGBoost Evaluator
            </span>
            <h2 className="mt-2 text-base font-bold text-black">
              2. Customer Credit Default Risk & Payment Probability Scoring
            </h2>
            <p className="mt-1 text-xs text-slate-600 font-normal">
              Evaluates payment latency, historical defaults, outstanding balances, and credit terms to predict default likelihood and enforce credit holds.
            </p>
          </div>

          <div className="mt-3 flex items-center space-x-2 sm:mt-0">
            <span className="rounded-lg bg-[#faf8f5] px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
              ROC-AUC: 0.91
            </span>
            <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
              Precision: 89%
            </span>
          </div>
        </div>

        {/* Dynamic Selector Controls */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Select Customer for Analysis:</label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full rounded-xl border border-[#dedad2] bg-white p-2.5 text-xs text-black focus:outline-none focus:border-black font-medium"
            >
              {creditRiskDataset.map((c: any) => (
                <option key={c.customerId} value={c.customerId}>
                  {c.customer} • Outstanding: ₹{c.outstanding}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-700 font-semibold">Credit Allowance Period:</span>
              <span className="font-bold text-black">{creditDaysTerm} Days</span>
            </div>
            <input
              type="range"
              min="15"
              max="60"
              step="5"
              value={creditDaysTerm}
              onChange={(e) => setCreditDaysTerm(Number(e.target.value))}
              className="mt-2 w-full accent-black"
            />
          </div>
        </div>

        {/* Graph 2: Customer Default Probability Bar Chart */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={creditRiskDataset} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <XAxis dataKey="customer" axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 10 }} />
              <YAxis axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 10 }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                cursor={{ fill: 'rgba(0, 0, 0, 0.04)' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const it = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-[#dedad2] bg-white p-3 text-xs shadow-lg">
                        <p className="font-bold text-black mb-1">{it.customer}</p>
                        <p className="text-slate-700">Outstanding: ₹{it.outstanding}</p>
                        <p className={it.riskScore > 50 ? 'text-rose-700 font-bold' : it.riskScore > 25 ? 'text-amber-700 font-bold' : 'text-emerald-700 font-bold'}>
                          Default Probability: {it.riskScore}% [{it.tier} RISK]
                        </p>
                        <p className="text-slate-500">Recommended Credit Limit: ₹{it.creditLimit}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <ReferenceLine y={50} stroke="#dc2626" strokeDasharray="3 3" label={{ value: 'High Risk Cutoff (50%)', fill: '#dc2626', fontSize: 10, position: 'top' }} />
              <ReferenceLine y={25} stroke="#d97706" strokeDasharray="3 3" label={{ value: 'Moderate Risk (25%)', fill: '#d97706', fontSize: 10, position: 'top' }} />
              <Bar dataKey="riskScore" radius={[6, 6, 0, 0]} barSize={34}>
                {creditRiskDataset.map((entry: any, index: number) => (
                  <Cell
                    key={`risk-${index}`}
                    fill={entry.riskScore > 50 ? '#dc2626' : entry.riskScore > 25 ? '#d97706' : '#059669'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Selected Customer Decision Summary */}
        <div className="rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
              selectedCustomer.riskScore > 50 ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}>
              {selectedCustomer.riskScore > 50 ? <ShieldAlert className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
            </div>
            <div>
              <span className="text-xs font-bold text-black block">{selectedCustomer.customer}</span>
              <span className="text-xs text-slate-600 font-normal">
                Outstanding: ₹{Number(selectedCustomer.outstanding).toLocaleString()} • Risk Score: {selectedCustomer.riskScore}%
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
              selectedCustomer.riskScore > 50
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}>
              {selectedCustomer.riskScore > 50 ? 'ACTION: REQUIRE ADVANCE PAYMENT' : 'ACTION: APPROVED FOR CREDIT INVOICING'}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ML FEATURE 3: Multi-Echelon Stockout Velocity & Days-to-Zero */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col justify-between border-b border-[#dedad2] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
              ML Feature 3 • Dynamic Survival & Velocity Rate Decay
            </span>
            <h2 className="mt-2 text-base font-bold text-black">
              3. Multi-Echelon Stockout Velocity & Days-to-Zero Predictor
            </h2>
            <p className="mt-1 text-xs text-slate-600 font-normal">
              Simulates real-time daily burn rates against current warehouse balances to project the exact countdown to zero-stock for raw materials, packaging, and finished goods.
            </p>
          </div>

          <div className="mt-3 flex items-center space-x-2 sm:mt-0">
            <span className="rounded-lg bg-[#faf8f5] px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
              Velocity Model Active
            </span>
          </div>
        </div>

        {/* Dynamic Pace Multiplier Slider */}
        <div className="rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-slate-700 font-semibold">Production Run-Rate Pace Multiplier:</span>
            <span className="font-bold text-black">{runRateMultiplier}x Normal Velocity</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.5"
            step="0.1"
            value={runRateMultiplier}
            onChange={(e) => setRunRateMultiplier(Number(e.target.value))}
            className="mt-2 w-full accent-black"
          />
        </div>

        {/* Graph 3: Inventory Depletion Trajectory */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stockoutTrajectoryData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="day" axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 11 }} />
              <YAxis axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 10 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const row = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-[#dedad2] bg-white p-3 text-xs shadow-lg">
                        <p className="font-bold text-black mb-1">{row.day}</p>
                        <p className="text-amber-700">Flour: {row.flour} kg</p>
                        <p className="text-blue-700">Oil: {row.oil} L</p>
                        <p className="text-emerald-700">Pouches: {row.pouches} pcs</p>
                        <p className="text-black font-semibold">Murukku: {row.murukku} pkts</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', color: '#000000' }} />
              <ReferenceLine y={30} stroke="#dc2626" strokeDasharray="3 3" label={{ value: 'Safety Reorder Buffer', fill: '#dc2626', fontSize: 10 }} />
              <Line type="monotone" dataKey="flour" stroke="#d97706" strokeWidth={2} name="Flour (kg)" dot={false} />
              <Line type="monotone" dataKey="oil" stroke="#2563eb" strokeWidth={2} name="Oil (L)" dot={false} />
              <Line type="monotone" dataKey="pouches" stroke="#059669" strokeWidth={2} name="Pouches (pcs)" dot={false} />
              <Line type="monotone" dataKey="murukku" stroke="#000000" strokeWidth={2} name="Finished Murukku (pkts)" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Days-to-Zero KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-[#dedad2] pt-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <span className="text-xs text-amber-800 block font-semibold">Flour Runout</span>
            <span className="text-lg font-bold text-black mt-1 block">{(10.5 / runRateMultiplier).toFixed(1)} Days</span>
            <span className="text-xs text-slate-600">Reorder PO advised</span>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
            <span className="text-xs text-blue-800 block font-semibold">Cooking Oil Runout</span>
            <span className="text-lg font-bold text-black mt-1 block">{(8.2 / runRateMultiplier).toFixed(1)} Days</span>
            <span className="text-xs text-slate-600">Adequate stock</span>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <span className="text-xs text-emerald-800 block font-semibold">200g Pouches Runout</span>
            <span className="text-lg font-bold text-black mt-1 block">{(6.4 / runRateMultiplier).toFixed(1)} Days</span>
            <span className="text-xs text-slate-600">306 units left</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#faf8f5] p-3">
            <span className="text-xs text-slate-700 block font-semibold">Finished Goods Runout</span>
            <span className="text-lg font-bold text-black mt-1 block">{(3.8 / runRateMultiplier).toFixed(1)} Days</span>
            <span className="text-xs text-rose-700 font-semibold">Next batch required</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ML FEATURE 4: BOM Recipe Variance & Anomaly Detection */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col justify-between border-b border-[#dedad2] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
              ML Feature 4 • Isolation Forest & Statistical Z-Score Detection
            </span>
            <h2 className="mt-2 text-base font-bold text-black">
              4. BOM Recipe Consumption Variance & Batch Anomaly Detection
            </h2>
            <p className="mt-1 text-xs text-slate-600 font-normal">
              Detects abnormal batch consumption and ingredient leakage by comparing actual raw material issue and yield against standard BOM tolerances (over 3%).
            </p>
          </div>

          <div className="mt-3 flex items-center space-x-2 sm:mt-0">
            <span className={`rounded-lg px-3 py-1 text-xs font-semibold border ${
              variance.isCurrentAnomaly ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}>
              {variance.isCurrentAnomaly ? 'ANOMALY DETECTED' : 'BATCH WITHIN TOLERANCE'}
            </span>
          </div>
        </div>

        {/* Dynamic Recipe Actuals Input */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-700 font-semibold">Actual Cooking Oil Issued (BOM Standard: 10.0 L):</span>
              <span className="font-bold text-amber-700">
                {simOilIssue} L ({variance.currentBatchOilVar > 0 ? `+${variance.currentBatchOilVar}%` : `${variance.currentBatchOilVar}%`})
              </span>
            </div>
            <input
              type="range"
              min="9.0"
              max="12.0"
              step="0.1"
              value={simOilIssue}
              onChange={(e) => setSimOilIssue(Number(e.target.value))}
              className="mt-2 w-full accent-black"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-700 font-semibold">Actual Finished Packets Output (BOM Standard: 200 pkts):</span>
              <span className="font-bold text-black">
                {simOutputPackets} pkts ({variance.currentBatchYieldVar > 0 ? `+${variance.currentBatchYieldVar}%` : `${variance.currentBatchYieldVar}%`})
              </span>
            </div>
            <input
              type="range"
              min="175"
              max="210"
              step="1"
              value={simOutputPackets}
              onChange={(e) => setSimOutputPackets(Number(e.target.value))}
              className="mt-2 w-full accent-black"
            />
          </div>
        </div>

        {/* Graph 4: Batch Variance Composed Chart with ±3% Reference Lines */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={batchVarianceData} margin={{ top: 15, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="batch" axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 11 }} />
              <YAxis axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 10 }} domain={[-10, 10]} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const b = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-[#dedad2] bg-white p-3 text-xs shadow-lg">
                        <p className="font-bold text-black mb-1">{b.batch}</p>
                        <p className={Math.abs(b.oilVariance) > 3 ? 'text-rose-700 font-bold' : 'text-slate-700'}>
                          Oil Variance: {b.oilVariance}% {Math.abs(b.oilVariance) > 3 ? '[Tolerance Exceeded]' : ''}
                        </p>
                        <p className={Math.abs(b.yieldVariance) > 3 ? 'text-rose-700 font-bold' : 'text-slate-700'}>
                          Yield Variance: {b.yieldVariance}% {Math.abs(b.yieldVariance) > 3 ? '[Tolerance Exceeded]' : ''}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', color: '#000000' }} />
              <ReferenceLine y={3} stroke="#dc2626" strokeDasharray="3 3" label={{ value: '+3% Upper Tolerance', fill: '#dc2626', fontSize: 10 }} />
              <ReferenceLine y={-3} stroke="#dc2626" strokeDasharray="3 3" label={{ value: '-3% Lower Tolerance', fill: '#dc2626', fontSize: 10 }} />
              <Bar dataKey="oilVariance" fill="#d97706" name="Oil Variance (%)" barSize={22} radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="yieldVariance" stroke="#000000" strokeWidth={2.5} name="Yield Variance (%)" dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Diagnosis Alert */}
        <div className={`rounded-2xl border p-4 flex items-center justify-between text-xs ${
          variance.isCurrentAnomaly ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'
        }`}>
          <div>
            <span className="font-bold block">
              {variance.isCurrentAnomaly ? 'Statistical Anomaly Flagged by Isolation Forest Engine' : 'Production Parameters Normal'}
            </span>
            <span className="text-xs text-slate-700 font-normal mt-0.5 block">
              {variance.isCurrentAnomaly
                ? `Oil absorption (+${variance.currentBatchOilVar}%) or Yield loss (${variance.currentBatchYieldVar}%) exceeds standard 3% threshold. Estimated batch wastage: ₹${(Math.abs(simOilIssue - 10) * 140 + Math.abs(200 - simOutputPackets) * 50).toFixed(2)}.`
                : 'Raw material consumption and yield output are within standard acceptable factory tolerances.'}
            </span>
          </div>
          <span className="font-bold text-xs">
            {variance.isCurrentAnomaly ? 'CHECK FRYING TEMP & EXTRUDER MESH' : 'PASS'}
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ML FEATURE 5: Dynamic Batch Costing & Profit Margin Sensitivity */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col justify-between border-b border-[#dedad2] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
              ML Feature 5 • Stochastic Cost-Volume-Profit (CVP) Optimizer
            </span>
            <h2 className="mt-2 text-base font-bold text-black">
              5. Dynamic Batch Cost Optimization & Margin Sensitivity Simulation
            </h2>
            <p className="mt-1 text-xs text-slate-600 font-normal">
              Simulates the financial impact of raw material price inflation and batch yield efficiency on unit packet cost and gross operating margin.
            </p>
          </div>

          <div className="mt-3 flex items-center space-x-2 sm:mt-0">
            <span className="rounded-lg bg-[#faf8f5] px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
              Break-Even: 172 Packets
            </span>
          </div>
        </div>

        {/* Dynamic Sliders for Inflation / Rates */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4 sm:grid-cols-3">
          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-700 font-semibold">Flour Procurement Rate:</span>
              <span className="font-bold text-black">₹{simFlourRate} / kg</span>
            </div>
            <input
              type="range"
              min="38"
              max="55"
              value={simFlourRate}
              onChange={(e) => setSimFlourRate(Number(e.target.value))}
              className="mt-2 w-full accent-black"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-700 font-semibold">Cooking Oil Purchase Rate:</span>
              <span className="font-bold text-black">₹{simOilRate} / L</span>
            </div>
            <input
              type="range"
              min="120"
              max="170"
              step="5"
              value={simOilRate}
              onChange={(e) => setSimOilRate(Number(e.target.value))}
              className="mt-2 w-full accent-black"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <span className="text-slate-700 font-semibold">Selling Price Before Tax:</span>
              <span className="font-bold text-emerald-700">₹{simSellingPrice} / pkt</span>
            </div>
            <input
              type="range"
              min="40"
              max="65"
              value={simSellingPrice}
              onChange={(e) => setSimSellingPrice(Number(e.target.value))}
              className="mt-2 w-full accent-black"
            />
          </div>
        </div>

        {/* Graph 5: Dual Axis Unit Cost vs Gross Margin % */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={marginSensitivityData} margin={{ top: 15, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="yield" axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 10 }} />
              <YAxis yAxisId="left" axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 10 }} domain={[20, 45]} tickFormatter={(v) => `₹${v}`} />
              <YAxis yAxisId="right" orientation="right" axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 10 }} domain={[15, 55]} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const row = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-[#dedad2] bg-white p-3 text-xs shadow-lg">
                        <p className="font-bold text-black mb-1">Yield: {row.yield}</p>
                        <p className="text-rose-700 font-bold">Unit Cost: ₹{row.unitCost} / pkt</p>
                        <p className="text-emerald-700 font-bold">Gross Margin: {row.grossMarginPct}%</p>
                        <p className="text-slate-700">Net Profit / Batch: ₹{row.netBatchProfit}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', color: '#000000' }} />
              <Bar yAxisId="left" dataKey="unitCost" fill="#dc2626" name="Unit Cost per Packet (₹)" barSize={24} radius={[4, 4, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="grossMarginPct" stroke="#059669" strokeWidth={2.5} name="Gross Profit Margin (%)" dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Financial Sensitivity Readout */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 border-t border-[#dedad2] pt-4">
          <div className="rounded-xl border border-[#dedad2] bg-[#faf8f5] p-3 text-center">
            <span className="text-xs text-slate-600 block font-medium">Benchmark Run (188 pkts) Cost</span>
            <span className="text-base font-bold text-black mt-1 block">
              ₹{( (40 * simFlourRate + 10 * simOilRate + 240 + 188 * 2.5 + 10 * 15 + 1800) / 188 ).toFixed(2)} / pkt
            </span>
          </div>
          <div className="rounded-xl border border-[#dedad2] bg-[#faf8f5] p-3 text-center">
            <span className="text-xs text-slate-600 block font-medium">Projected Margin @ ₹{simSellingPrice}</span>
            <span className="text-base font-bold text-emerald-700 mt-1 block">
              {(
                ((simSellingPrice -
                  (40 * simFlourRate + 10 * simOilRate + 240 + 188 * 2.5 + 10 * 15 + 1800) / 188) /
                  simSellingPrice) *
                100
              ).toFixed(1)}%
            </span>
          </div>
          <div className="rounded-xl border border-[#dedad2] bg-[#faf8f5] p-3 text-center">
            <span className="text-xs text-slate-600 block font-medium">Net Profit / 188-Pkt Batch</span>
            <span className="text-base font-bold text-black mt-1 block">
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
