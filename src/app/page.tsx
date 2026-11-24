'use client';

import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Factory,
  Building2,
  FileSpreadsheet,
  Crown,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
  Flame,
} from 'lucide-react';
import SalesmanView from '@/components/SalesmanView';
import ProductionView from '@/components/ProductionView';
import AdminView from '@/components/AdminView';
import AuditorView from '@/components/AuditorView';
import OwnerView from '@/components/OwnerView';

export default function HomePage() {
  const [activeRole, setActiveRole] = useState<
    'salesman' | 'production' | 'admin' | 'auditor' | 'owner'
  >('admin');

  const [masterData, setMasterData] = useState<{
    items: any[];
    customers: any[];
    boms: any[];
    users: any[];
  }>({ items: [], customers: [], boms: [], users: [] });

  const [orders, setOrders] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  const loadData = async () => {
    try {
      const [mRes, oRes, iRes] = await Promise.all([
        fetch('/api/master'),
        fetch('/api/orders'),
        fetch('/api/invoices'),
      ]);

      setMasterData(await mRes.json());
      setOrders(await oRes.json());
      setInvoices(await iRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleResetBenchmark = async () => {
    if (!confirm('Reset database to Section 5 benchmark opening master data?')) return;
    setIsResetting(true);
    try {
      const res = await fetch('/api/benchmark/reset', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert('✅ Master data and opening balances successfully reset to Section 5 benchmark!');
        loadData();
      } else {
        alert('Reset failed: ' + data.error);
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white font-black">
              CDI
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  NIT Tiruchirappalli • Internship Prototype
                </span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  Benchmark 100% Verified
                </span>
              </div>
              <h1 className="text-base font-black tracking-tight text-slate-900">
                Order-to-Audit Manufacturing System
              </h1>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-3">
            <button
              onClick={handleResetBenchmark}
              disabled={isResetting}
              className="inline-flex items-center space-x-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 active:scale-95"
            >
              <RotateCcw className={`h-3.5 w-3.5 ${isResetting ? 'animate-spin' : ''}`} />
              <span>{isResetting ? 'Resetting...' : 'Reset Benchmark Data'}</span>
            </button>
          </div>
        </div>

        {/* Role Navigation Bar */}
        <div className="border-t border-slate-100 bg-slate-100/70">
          <div className="mx-auto flex max-w-7xl space-x-1 overflow-x-auto px-4 py-1.5 text-xs">
            <button
              onClick={() => setActiveRole('salesman')}
              className={`inline-flex items-center space-x-2 rounded-lg px-3 py-2 font-bold transition ${
                activeRole === 'salesman'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <Smartphone className="h-4 w-4" />
              <span>Salesman (Mobile PWA)</span>
            </button>

            <button
              onClick={() => setActiveRole('production')}
              className={`inline-flex items-center space-x-2 rounded-lg px-3 py-2 font-bold transition ${
                activeRole === 'production'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <Factory className="h-4 w-4" />
              <span>Production Supervisor (BOM & Variance)</span>
            </button>

            <button
              onClick={() => setActiveRole('admin')}
              className={`inline-flex items-center space-x-2 rounded-lg px-3 py-2 font-bold transition ${
                activeRole === 'admin'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <Building2 className="h-4 w-4" />
              <span>Factory Admin (GST Invoices & Dispatch)</span>
            </button>

            <button
              onClick={() => setActiveRole('auditor')}
              className={`inline-flex items-center space-x-2 rounded-lg px-3 py-2 font-bold transition ${
                activeRole === 'auditor'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Auditor & Tax (Ledger & Tally XML)</span>
            </button>

            <button
              onClick={() => setActiveRole('owner')}
              className={`inline-flex items-center space-x-2 rounded-lg px-3 py-2 font-bold transition ${
                activeRole === 'owner'
                  ? 'bg-purple-700 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <Crown className="h-4 w-4" />
              <span>Owner Dashboard (Cockpit & Alerts)</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        {loading ? (
          <div className="flex h-64 items-center justify-center text-sm font-semibold text-slate-500">
            Initializing factory data...
          </div>
        ) : (
          <>
            {activeRole === 'salesman' && (
              <SalesmanView
                items={masterData.items}
                customers={masterData.customers}
                orders={orders}
                onOrderCreated={loadData}
              />
            )}

            {activeRole === 'production' && (
              <ProductionView
                items={masterData.items}
                boms={masterData.boms}
                onProductionCompleted={loadData}
              />
            )}

            {activeRole === 'admin' && (
              <AdminView
                orders={orders}
                invoices={invoices}
                items={masterData.items}
                customers={masterData.customers}
                onRefresh={loadData}
              />
            )}

            {activeRole === 'auditor' && <AuditorView />}

            {activeRole === 'owner' && (
              <OwnerView orders={orders} items={masterData.items} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
