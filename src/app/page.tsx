'use client';

import React, { useState, useEffect } from 'react';
import { Lock } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import TopHeader from '@/components/TopHeader';
import OverviewDashboard from '@/components/OverviewDashboard';
import SalesmanView from '@/components/SalesmanView';
import ProductionView from '@/components/ProductionView';
import AdminView from '@/components/AdminView';
import AuditorView from '@/components/AuditorView';
import MLDashboardView from '@/components/MLDashboardView';
import { UserRole, checkPermission } from '@/lib/rbac';

export default function Home() {
  const [activeRole, setActiveRole] = useState<UserRole>('OWNER');
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [masterData, setMasterData] = useState<{
    items: any[];
    customers: any[];
    boms: any[];
    users: any[];
  }>({ items: [], customers: [], boms: [], users: [] });

  const [orders, setOrders] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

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

  const handleRoleChange = (newRole: UserRole) => {
    setActiveRole(newRole);
    if (newRole === 'SALESMAN') {
      setCurrentTab('salesman');
    } else if (newRole === 'PRODUCTION') {
      setCurrentTab('production');
    } else if (newRole === 'ADMIN') {
      setCurrentTab('admin');
    } else if (newRole === 'AUDITOR') {
      setCurrentTab('auditor');
    } else {
      setCurrentTab('overview');
    }
  };

  const handleResetBenchmark = async () => {
    if (!confirm('Reset MySQL database to Section 5 opening master data?')) return;
    setIsProcessing(true);
    try {
      const res = await fetch('/api/benchmark/reset', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert('MySQL database and stock ledger reset to clean opening state.');
        await loadData();
      } else {
        alert('Reset failed: ' + data.error);
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRunBenchmarkScenario = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/benchmark/run-full', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert(
          'Benchmark scenario executed. Purchases, production runs, invoices, payments, and stock movements have been populated with live data.'
        );
        await loadData();
      } else {
        alert('Execution failed: ' + data.error);
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const isTabAllowed = () => {
    if (activeRole === 'OWNER') return true;
    if (currentTab === 'overview') return checkPermission(activeRole, 'canViewExecutiveCockpit');
    if (currentTab === 'salesman') return checkPermission(activeRole, 'canCreateOrders');
    if (currentTab === 'production') return checkPermission(activeRole, 'canExecuteProduction');
    if (currentTab === 'admin') return checkPermission(activeRole, 'canApproveOrders');
    if (currentTab === 'auditor') return checkPermission(activeRole, 'canAccessAuditorReports');
    if (currentTab === 'ml') return checkPermission(activeRole, 'canAccessMLPredictions');
    return false;
  };

  const tabTitles: Record<string, string> = {
    overview: 'Executive Overview',
    salesman: 'Field Sales Order Entry Sheet',
    production: 'Production Floor & Recipe BOM Logger',
    admin: 'Factory Admin, Purchases & Billing Desk',
    auditor: 'Auditor & Tax Compliance Workspace',
    ml: 'AI & Machine Learning Predictive Cockpit',
  };

  return (
    <div className="min-h-screen bg-[#0b0d10] text-slate-100 antialiased">
      {/* Left Vertical Icon Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        activeRole={activeRole}
        onResetBenchmark={handleResetBenchmark}
        onRunBenchmark={handleRunBenchmarkScenario}
        isResetting={isProcessing}
      />

      {/* Main Content Area */}
      <div className="ml-16 flex min-h-screen flex-col">
        {/* Top Header */}
        <TopHeader
          activeRole={activeRole}
          onChangeRole={handleRoleChange}
          title={tabTitles[currentTab] || 'Dashboard'}
          onRunBenchmark={handleRunBenchmarkScenario}
          onResetBenchmark={handleResetBenchmark}
          isProcessing={isProcessing}
        />

        {/* Page Content */}
        <main className="flex-1 p-8">
          {loading ? (
            <div className="flex h-96 items-center justify-center text-xs font-semibold text-slate-400">
              Connecting to MySQL 8.0 & loading factory data...
            </div>
          ) : !isTabAllowed() ? (
            <div className="mx-auto mt-16 max-w-lg rounded-3xl border border-rose-500/30 bg-[#12151b] p-8 text-center shadow-2xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <Lock className="h-6 w-6 text-rose-500" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-white">Access Restricted (RBAC Policy)</h2>
              <p className="mt-2 text-xs text-slate-400">
                Your role <strong className="text-white">'{activeRole}'</strong> is not permitted to access this
                workspace. Role-Based Access Control is strictly enforced in this system.
              </p>
              <div className="mt-6 flex justify-center">
                <button
                  onClick={() => handleRoleChange('OWNER')}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-indigo-500"
                >
                  Switch to Owner (Full Access)
                </button>
              </div>
            </div>
          ) : (
            <>
              {currentTab === 'overview' && (
                <OverviewDashboard
                  orders={orders}
                  invoices={invoices}
                  items={masterData.items}
                  onNavigateTab={setCurrentTab}
                />
              )}

              {currentTab === 'salesman' && (
                <SalesmanView
                  items={masterData.items}
                  customers={masterData.customers}
                  orders={orders}
                  onOrderCreated={loadData}
                />
              )}

              {currentTab === 'production' && (
                <ProductionView
                  items={masterData.items}
                  boms={masterData.boms}
                  onProductionCompleted={loadData}
                />
              )}

              {currentTab === 'admin' && (
                <AdminView
                  orders={orders}
                  invoices={invoices}
                  items={masterData.items}
                  customers={masterData.customers}
                  onRefresh={loadData}
                />
              )}

              {currentTab === 'auditor' && <AuditorView />}

              {currentTab === 'ml' && <MLDashboardView />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
