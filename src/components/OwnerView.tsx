'use client';

import React, { useState, useEffect } from 'react';
import { DollarSign, Package, AlertTriangle, TrendingUp, Bell, CheckCircle2 } from 'lucide-react';

interface OwnerViewProps {
  orders: any[];
  items: any[];
}

export default function OwnerView({ orders, items }: OwnerViewProps) {
  const [lowStockAlerts, setLowStockAlerts] = useState<any[]>([]);
  const [varianceAlerts, setVarianceAlerts] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/reports?type=low-stock')
      .then((res) => res.json())
      .then((data) => setLowStockAlerts(data))
      .catch(console.error);

    fetch('/api/reports?type=variance')
      .then((res) => res.json())
      .then((data) => setVarianceAlerts(data))
      .catch(console.error);
  }, []);

  const totalRevenue = orders
    .filter((o) => o.status === 'INVOICED' || o.status === 'DISPATCHED')
    .reduce(
      (sum, o) => sum + o.items.reduce((s: number, it: any) => s + it.taxableAmount, 0),
      0
    );

  const murukkuItem = items.find((it) => it.code === 'FG-MURUKKU-200G');
  const costPerPacket = murukkuItem?.costPrice || 31.54;
  const sellingPrice = murukkuItem?.sellingPrice || 50.0;
  const grossMargin = sellingPrice - costPerPacket;
  const marginPct = ((grossMargin / sellingPrice) * 100).toFixed(1);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Executive Header */}
      <div className="rounded-2xl bg-gradient-to-r from-purple-800 to-indigo-900 p-6 text-white shadow-lg">
        <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
          Executive Cockpit
        </span>
        <h2 className="text-2xl font-black">Business Performance & Costing Summary</h2>
        <p className="mt-1 text-xs text-purple-100">
          Real-time visibility into production efficiency, margins, inventory alerts, and revenue.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Total Invoiced Sales
          </span>
          <p className="mt-2 text-2xl font-black text-slate-900">₹{totalRevenue.toFixed(2)}</p>
          <span className="text-[11px] font-semibold text-emerald-600">
            {orders.length} orders received today
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Murukku Cost Per Packet
          </span>
          <p className="mt-2 text-2xl font-black text-slate-900">₹{costPerPacket.toFixed(2)}</p>
          <span className="text-[11px] font-semibold text-slate-500">
            Includes raw + packaging + overheads
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Gross Margin Per Packet
          </span>
          <p className="mt-2 text-2xl font-black text-emerald-700">₹{grossMargin.toFixed(2)}</p>
          <span className="text-[11px] font-bold text-emerald-600">{marginPct}% profit margin</span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Finished Goods Stock
          </span>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {murukkuItem?.currentStock || 0} pkts
          </p>
          <span className="text-[11px] font-medium text-slate-500">Murukku 200g in warehouse</span>
        </div>
      </div>

      {/* Feature 5: Low-Stock & Reorder Alerts */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center space-x-2 border-b pb-4">
          <Bell className="h-5 w-5 text-amber-600" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            Low Stock & Safety Reorder Alerts:
          </h3>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {items.map((it) => {
            const isLow = it.reorderLevel > 0 && it.currentStock <= it.reorderLevel;
            return (
              <div
                key={it.id}
                className={`rounded-xl border p-4 ${
                  isLow ? 'border-amber-300 bg-amber-50/60' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{it.name}</span>
                  {isLow ? (
                    <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      Reorder Needed!
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                      Adequate
                    </span>
                  )}
                </div>
                <div className="mt-2 flex justify-between text-xs">
                  <span className="text-slate-500">Current Stock:</span>
                  <span className="font-black text-slate-900">
                    {it.currentStock} {it.unit}
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-xs">
                  <span className="text-slate-500">Safety Reorder Level:</span>
                  <span className="font-semibold text-slate-600">
                    {it.reorderLevel} {it.unit}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Production Wastage Alerts */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 pb-4">
          Factory Floor Wastage & Variance Monitoring
        </h3>

        <div className="space-y-3">
          {varianceAlerts.map((run) => (
            <div
              key={run.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
            >
              <div>
                <span className="font-bold text-slate-900">{run.runNumber}</span>
                <span className="ml-2 text-xs text-slate-500">Murukku 200g</span>
                <p className="mt-1 text-xs text-slate-600">
                  Produced: {run.actualOutputQty} pkts (Expected: {run.plannedOutputQty} pkts)
                </p>
              </div>

              <div className="flex items-center space-x-3">
                {run.isYieldFlagged && (
                  <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
                    ⚠️ Yield Loss: {run.yieldVariancePct}%
                  </span>
                )}
                <span className="text-xs font-bold text-slate-800">
                  Batch Cost: ₹{run.totalRunCost.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
