'use client';

import React, { useState, useEffect } from 'react';
import { Lock } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import TopHeader from '@/components/TopHeader';
import LoginPage from '@/components/LoginPage';
import OverviewDashboard from '@/components/OverviewDashboard';
import SalesmanView from '@/components/SalesmanView';
import ProductionView from '@/components/ProductionView';
import AdminView from '@/components/AdminView';
import AuditorView from '@/components/AuditorView';
import MLDashboardView from '@/components/MLDashboardView';
import { UserRole, checkPermission } from '@/lib/rbac';

export default function Home() {
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    name: string;
    email: string;
    role: UserRole;
  } | null>(null);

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

  // Check saved session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('nitt_auth_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
        handleRoleChange(parsed.role);
      } catch (e) {}
    }
  }, []);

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

  const handleLoginSuccess = (user: { id: string; name: string; email: string; role: UserRole }) => {
    setCurrentUser(user);
    localStorage.setItem('nitt_auth_user', JSON.stringify(user));
    handleRoleChange(user.role);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('nitt_auth_user');
  };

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
    overview: 'Analytics',
    salesman: 'Field Sales Portal',
    production: 'Production Floor & Recipe BOM',
    admin: 'Factory Admin & Billing Desk',
    auditor: 'Auditor & Statutory Compliance',
    ml: 'ML Analytics - Predictive Intelligence',
  };

  // If user is not logged in, show the RBAC Login / Signup Page
  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="relative min-h-screen bg-[#faf8f5] text-black font-normal antialiased">
      {/* Background image.jpg with visible opacity */}
      <div
        className="fixed inset-0 z-0 pointer-events-none bg-cover bg-center bg-no-repeat opacity-20"
        style={{ backgroundImage: `url('/image.jpg')` }}
      />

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
      <div className="relative z-10 ml-16 flex min-h-screen flex-col">
        {/* Top Header */}
        <TopHeader
          activeRole={activeRole}
          onChangeRole={handleRoleChange}
          title={tabTitles[currentTab] || 'Dashboard'}
          onRunBenchmark={handleRunBenchmarkScenario}
          onResetBenchmark={handleResetBenchmark}
          isProcessing={isProcessing}
          currentUser={currentUser}
          onLogout={handleLogout}
        />

        {/* Page Content */}
        <main className="flex-1 p-8">
          {loading ? (
            <div className="flex h-96 items-center justify-center text-sm font-medium text-slate-700">
              Connecting to MySQL 8.0 & loading factory data...
            </div>
          ) : !isTabAllowed() ? (
            <div className="mx-auto mt-16 max-w-lg rounded-3xl border border-rose-300 bg-white p-8 text-center shadow-lg">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-800 border border-rose-200">
                <Lock className="h-6 w-6 text-rose-700" />
              </div>
              <h2 className="mt-4 text-xl font-medium text-black">Access Restricted (RBAC Policy)</h2>
              <p className="mt-2 text-sm text-slate-700 font-normal">
                Your role <strong className="text-black font-medium">'{activeRole}'</strong> does not have permission to access this
                workspace. Role-Based Access Control is strictly enforced in this system.
              </p>
              <div className="mt-6 flex justify-center">
                <button
                  onClick={() => handleRoleChange('OWNER')}
                  className="rounded-xl bg-black px-5 py-2.5 text-sm font-medium text-white shadow hover:bg-slate-800"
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
                  orders={orders}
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
