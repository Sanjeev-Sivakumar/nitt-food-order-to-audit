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
} from 'lucide-react';

export default function MLDashboardView() {
  const [mlData, setMlData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch('/api/ml/predict')
      .then((res) => res.json())
      .then((data) => setMlData(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !mlData) {
    return (
      <div className="flex h-96 items-center justify-center text-slate-400">
        <div className="flex items-center space-x-2">
          <BrainCircuit className="h-6 w-6 animate-pulse text-indigo-400" />
          <span className="text-sm font-semibold">Running ML Predictive Models & Material Calculations...</span>
        </div>
      </div>
    );
  }

  const { demandForecast, creditRisk, stockoutVelocities } = mlData;

  return (
    <div className="space-y-8 pb-16">
      {/* Top Banner */}
      <div className="rounded-3xl border border-[#222733] bg-gradient-to-r from-indigo-950/60 via-[#13161b] to-purple-950/40 p-8 shadow-2xl">
        <div className="flex items-center space-x-2 text-indigo-400">
          <Sparkles className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Machine Learning & Predictive Manufacturing Intelligence
          </span>
        </div>
        <h2 className="mt-2 text-3xl font-black text-white">Factory Predictive Cockpit</h2>
        <p className="mt-1 text-xs text-slate-400 max-w-2xl">
          Three machine learning engines running on real transaction data: Demand Forecasting with automated BOM
          Material Requirements Planning (MRP), Customer Credit Default Risk, and Dynamic Stockout Velocity.
        </p>
      </div>

      {/* ML Feature 1: Predictive Demand & Auto-BOM Material Requirements Planning */}
      <div className="rounded-3xl border border-[#222733] bg-[#13161b] p-6 shadow-xl">
        <div className="flex flex-col justify-between border-b border-[#222733] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-[10px] font-bold text-indigo-400 border border-indigo-500/20">
              ML Feature 1: Demand & MRP Forecast
            </span>
            <h3 className="mt-2 text-lg font-black text-white">Next-Week Murukku Demand & Required Procurement</h3>
            <p className="text-xs text-slate-400">
              {demandForecast.seasonalityNote} • Confidence: {demandForecast.confidenceScorePct}%
            </p>
          </div>
          <div className="mt-4 sm:mt-0 text-right">
            <span className="text-[11px] font-medium text-slate-400">Predicted Demand:</span>
            <p className="text-2xl font-black text-emerald-400">
              {demandForecast.predictedDemandPkts} <span className="text-xs text-slate-400">Packets</span>
            </p>
          </div>
        </div>

        {/* Required Materials Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#222733] text-slate-400">
                <th className="py-2.5 px-3">Item / Ingredient</th>
                <th className="py-2.5 px-3 text-right">BOM Requirement</th>
                <th className="py-2.5 px-3 text-right">Warehouse Stock</th>
                <th className="py-2.5 px-3 text-right">Shortfall to Procure</th>
                <th className="py-2.5 px-3 text-right">Est. Cost (₹)</th>
                <th className="py-2.5 px-3 text-center">Procurement Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222733]">
              {demandForecast.requiredRawMaterials.map((mat: any, idx: number) => (
                <tr key={idx} className="hover:bg-[#181c23]/60 transition">
                  <td className="py-3 px-3 font-semibold text-white">{mat.itemName}</td>
                  <td className="py-3 px-3 text-right font-medium text-slate-300">
                    {mat.requiredQty} {mat.unit}
                  </td>
                  <td className="py-3 px-3 text-right text-slate-400">
                    {mat.currentStock} {mat.unit}
                  </td>
                  <td className="py-3 px-3 text-right font-black">
                    <span className={mat.shortfallQty > 0 ? 'text-amber-400' : 'text-emerald-400'}>
                      {mat.shortfallQty} {mat.unit}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-200">
                    ₹{mat.estimatedCost.toFixed(2)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {mat.orderRecommended ? (
                      <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                        Purchase Order Needed
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        Sufficient Stock
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#222733] font-bold text-white">
                <td colSpan={4} className="py-3 px-3">
                  Total Estimated Raw Procurement Cost:
                </td>
                <td className="py-3 px-3 text-right text-emerald-400">
                  ₹{demandForecast.totalEstimatedProcurementCost.toFixed(2)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Grid: ML Feature 2 & ML Feature 3 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ML Feature 2: Customer Credit Risk & Payment Delay Predictor */}
        <div className="rounded-3xl border border-[#222733] bg-[#13161b] p-6 shadow-xl">
          <div className="border-b border-[#222733] pb-4">
            <span className="rounded-full bg-purple-500/10 px-3 py-1 text-[10px] font-bold text-purple-400 border border-purple-500/20">
              ML Feature 2: Credit Risk & Delay Scoring
            </span>
            <h3 className="mt-2 text-base font-black text-white">Customer Payment Default Risk Assessment</h3>
            <p className="text-xs text-slate-400">
              Analyzes outstanding dues, repayment frequency, and predicts collection delays before dispatch.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {creditRisk.map((c: any) => (
              <div key={c.customerId} className="rounded-2xl border border-[#222733] bg-[#181c23] p-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{c.customerName}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      c.riskCategory === 'LOW_RISK'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : c.riskCategory === 'MODERATE_RISK'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    Score: {c.creditRiskScore} / 100 ({c.riskCategory})
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-slate-400 border-t border-[#222733] pt-2.5">
                  <div>
                    <span>Total Billed:</span>
                    <p className="font-bold text-slate-200">₹{c.totalBilled.toFixed(2)}</p>
                  </div>
                  <div>
                    <span>Outstanding:</span>
                    <p className="font-bold text-rose-400">₹{c.currentOutstanding.toFixed(2)}</p>
                  </div>
                  <div>
                    <span>Predicted Delay:</span>
                    <p className="font-bold text-amber-300">~{c.predictedDelayDays} Days</p>
                  </div>
                </div>

                <p className="mt-2 text-[10px] text-slate-400">
                  <strong className="text-indigo-400">AI Recommendation:</strong> {c.recommendedAction}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ML Feature 3: Days-to-Stockout Velocity Predictor */}
        <div className="rounded-3xl border border-[#222733] bg-[#13161b] p-6 shadow-xl">
          <div className="border-b border-[#222733] pb-4">
            <span className="rounded-full bg-rose-500/10 px-3 py-1 text-[10px] font-bold text-rose-400 border border-rose-500/20">
              ML Feature 3: Runout Velocity Predictor
            </span>
            <h3 className="mt-2 text-base font-black text-white">Dynamic Days-to-Stockout Forecasting</h3>
            <p className="text-xs text-slate-400">
              Calculates daily burn velocity ($V_b$) from actual stock ledger consumption to prevent factory stoppages.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {stockoutVelocities.map((item: any) => (
              <div key={item.itemId} className="rounded-2xl border border-[#222733] bg-[#181c23] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white text-sm">{item.itemName}</span>
                    <p className="text-[10px] text-slate-500">
                      Stock: {item.currentStock} {item.unit} • Burn Rate: {item.dailyBurnRate} {item.unit}/day
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-black ${
                      item.urgency === 'CRITICAL'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : item.urgency === 'WARNING'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}
                  >
                    {item.daysToStockout} Days Left
                  </span>
                </div>

                {/* Progress bar */}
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
