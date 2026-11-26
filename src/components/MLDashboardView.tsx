'use client';

import React, { useState, useEffect } from 'react';
import {
  BrainCircuit,
  TrendingUp,
  AlertTriangle,
  Clock,
  CheckCircle,
  PackageCheck,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Sliders,
} from 'lucide-react';

export default function MLDashboardView() {
  const [mlData, setMlData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Dynamic Simulation Inputs
  const [festivalSurgePct, setFestivalSurgePct] = useState<number>(18);
  const [simulatedBatches, setSimulatedBatches] = useState<number>(2);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');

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

  if (loading || !mlData) {
    return (
      <div className="flex h-96 items-center justify-center text-slate-400">
        <div className="flex items-center space-x-2">
          <BrainCircuit className="h-5 w-5 animate-pulse text-indigo-400" />
          <span className="text-xs font-semibold">Loading Machine Learning models...</span>
        </div>
      </div>
    );
  }

  const { demandForecast, creditRisk, stockoutVelocities } = mlData;

  // Dynamic simulation calculations
  const dynamicPredictedDemand = Math.round(
    200 * simulatedBatches * (1 + festivalSurgePct / 100)
  );

  const dynamicFlourReq = Math.round(40 * simulatedBatches * (1 + festivalSurgePct / 100));
  const dynamicOilReq = parseFloat(
    (10 * simulatedBatches * (1 + festivalSurgePct / 100)).toFixed(1)
  );
  const dynamicSpiceReq = parseFloat(
    (1.2 * simulatedBatches * (1 + festivalSurgePct / 100)).toFixed(1)
  );
  const dynamicPouchesReq = Math.round(dynamicPredictedDemand * 1.03);
  const dynamicCartonsReq = Math.ceil(dynamicPredictedDemand / 20);

  const selectedCustomerRisk =
    creditRisk.find((c: any) => c.customerId === selectedCustomerId) || creditRisk[0];

  return (
    <div className="space-y-6 pb-20 text-slate-100">
      {/* Top Banner */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        <div className="flex items-center space-x-2 text-indigo-400">
          <BrainCircuit className="h-4 w-4" />
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Machine Learning Intelligence Workspace
          </span>
        </div>
        <h2 className="mt-1 text-xl font-bold text-white">Factory Predictive Cockpit</h2>
        <p className="mt-1 text-xs text-slate-400 max-w-2xl">
          Three machine learning engines with dynamic simulation inputs: Demand Forecasting & Auto-BOM
          Procurement Planning, Customer Credit Default Risk, and Dynamic Days-to-Stockout Velocity.
        </p>
      </div>

      {/* ML Feature 1: Interactive Demand & Auto-BOM Material Requirements Planning */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        <div className="flex flex-col justify-between border-b border-[#222733] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-400 border border-indigo-500/20">
              ML Feature 1: Interactive Demand & Auto-BOM MRP
            </span>
            <h3 className="mt-1 text-base font-bold text-white">
              Predictive Demand & Dynamic Raw Material Requirement
            </h3>
            <p className="text-xs text-slate-400">
              Adjust simulation parameters below to recalculate required raw materials in real time.
            </p>
          </div>
          <div className="mt-3 sm:mt-0 text-right">
            <span className="text-[10px] text-slate-400">Dynamically Forecasted Demand:</span>
            <p className="text-2xl font-bold text-emerald-400">
              {dynamicPredictedDemand} <span className="text-xs text-slate-400">Packets</span>
            </p>
          </div>
        </div>

        {/* Dynamic Simulation Sliders / Steppers */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-2xl border border-[#222733] bg-[#181c24] p-4">
          <div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Seasonal / Festival Demand Surge:</span>
              <span className="font-bold text-indigo-400">+{festivalSurgePct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              value={festivalSurgePct}
              onChange={(e) => setFestivalSurgePct(parseInt(e.target.value) || 0)}
              className="mt-2 w-full accent-indigo-500 cursor-pointer"
            />
            <p className="text-[10px] text-slate-500">
              Simulates upcoming festival shopping surges across Tamil Nadu.
            </p>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Planned Production Batches:</span>
              <span className="font-bold text-indigo-400">{simulatedBatches} Batches</span>
            </div>
            <input
              type="range"
              min="1"
              max="6"
              value={simulatedBatches}
              onChange={(e) => setSimulatedBatches(parseInt(e.target.value) || 1)}
              className="mt-2 w-full accent-indigo-500 cursor-pointer"
            />
            <p className="text-[10px] text-slate-500">
              Each standard batch outputs 200 packets of Murukku 200g.
            </p>
          </div>
        </div>

        {/* Dynamic Requirements Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#222733] text-slate-400">
                <th className="py-2 px-3">Item / Ingredient</th>
                <th className="py-2 px-3 text-right">Standard BOM Unit</th>
                <th className="py-2 px-3 text-right">Dynamically Required</th>
                <th className="py-2 px-3 text-right">Current Stock</th>
                <th className="py-2 px-3 text-right">Shortfall to Procure</th>
                <th className="py-2 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222733]">
              {[
                { name: 'Flour (Rice & Urad)', req: dynamicFlourReq, unit: 'KG', stock: 120 },
                { name: 'Cooking Oil', req: dynamicOilReq, unit: 'LITRE', stock: 19.5 },
                { name: 'Salt & Spice Mix', req: dynamicSpiceReq, unit: 'KG', stock: 3.8 },
                { name: '200g Pouch', req: dynamicPouchesReq, unit: 'PIECE', stock: 306 },
                { name: 'Carton (holds 20 pkts)', req: dynamicCartonsReq, unit: 'PIECE', stock: 21 },
              ].map((it, idx) => {
                const shortfall = Math.max(0, it.req - it.stock);
                return (
                  <tr key={idx} className="hover:bg-[#181c24]/50 transition">
                    <td className="py-2.5 px-3 font-semibold text-white">{it.name}</td>
                    <td className="py-2.5 px-3 text-right text-slate-400">Per Batch</td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-200">
                      {it.req} {it.unit}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-400">
                      {it.stock} {it.unit}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold">
                      <span className={shortfall > 0 ? 'text-amber-400' : 'text-emerald-400'}>
                        {shortfall > 0 ? `${shortfall} ${it.unit}` : '0 (None)'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {shortfall > 0 ? (
                        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[9px] font-bold text-amber-300 border border-amber-500/30">
                          Reorder Required
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-300 border border-emerald-500/30">
                          Sufficient
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid: ML Feature 2 & ML Feature 3 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ML Feature 2: Interactive Customer Credit Risk Evaluator */}
        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
          <div className="border-b border-[#222733] pb-3">
            <span className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-purple-400 border border-purple-500/20">
              ML Feature 2: Customer Credit Risk
            </span>
            <h3 className="mt-1 text-base font-bold text-white">Credit Risk & Payment Delay Assessment</h3>
            <p className="text-xs text-slate-400">
              Select any customer below to view dynamic credit scoring before dispatching orders.
            </p>
          </div>

          {/* Customer Selector Dropdown */}
          <div className="mt-4">
            <label className="block text-xs font-medium text-slate-400">Select Customer:</label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#181c24] p-2.5 text-xs text-white cursor-pointer"
            >
              {creditRisk.map((c: any) => (
                <option key={c.customerId} value={c.customerId} className="bg-slate-900 text-white">
                  {c.customerName}
                </option>
              ))}
            </select>
          </div>

          {selectedCustomerRisk && (
            <div className="mt-4 rounded-2xl border border-[#222733] bg-[#181c24] p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">{selectedCustomerRisk.customerName}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                    selectedCustomerRisk.riskCategory === 'LOW_RISK'
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                  }`}
                >
                  Score: {selectedCustomerRisk.creditRiskScore} / 100 ({selectedCustomerRisk.riskCategory})
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#222733] pt-3 text-[11px]">
                <div>
                  <span className="text-slate-400">Total Billed:</span>
                  <p className="font-bold text-white">₹{selectedCustomerRisk.totalBilled.toFixed(2)}</p>
                </div>
                <div>
                  <span className="text-slate-400">Outstanding:</span>
                  <p className="font-bold text-rose-400">
                    ₹{selectedCustomerRisk.currentOutstanding.toFixed(2)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Predicted Delay:</span>
                  <p className="font-bold text-amber-300">
                    ~{selectedCustomerRisk.predictedDelayDays} Days
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[10px] text-slate-400 border-t border-[#222733] pt-2">
                <strong className="text-indigo-400">Recommendation:</strong>{' '}
                {selectedCustomerRisk.recommendedAction}
              </p>
            </div>
          )}
        </div>

        {/* ML Feature 3: Days-to-Stockout Velocity Predictor */}
        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
          <div className="border-b border-[#222733] pb-3">
            <span className="rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-rose-400 border border-rose-500/20">
              ML Feature 3: Runout Velocity Predictor
            </span>
            <h3 className="mt-1 text-base font-bold text-white">Dynamic Days-to-Stockout Forecasting</h3>
            <p className="text-xs text-slate-400">
              Calculates daily burn velocity ($V_b$) from ledger movements to prevent factory stoppages.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {stockoutVelocities.map((item: any) => (
              <div key={item.itemId} className="rounded-2xl border border-[#222733] bg-[#181c24] p-3 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white">{item.itemName}</span>
                    <p className="text-[10px] text-slate-500">
                      Stock: {item.currentStock} {item.unit} • Burn Rate: {item.dailyBurnRate} {item.unit}/day
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                      item.urgency === 'CRITICAL'
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        : item.urgency === 'WARNING'
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    }`}
                  >
                    {item.daysToStockout} Days Left
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full rounded-full bg-[#222733] overflow-hidden">
                  <div
                    className={`h-full ${
                      item.urgency === 'CRITICAL'
                        ? 'bg-rose-500 w-1/6'
                        : item.urgency === 'WARNING'
                        ? 'bg-amber-500 w-1/3'
                        : 'bg-emerald-500 w-3/4'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
