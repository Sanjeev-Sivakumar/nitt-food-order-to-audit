'use client';

import React from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Factory,
  Receipt,
  FileSpreadsheet,
  BrainCircuit,
  Sparkles,
  RotateCcw,
  LogOut,
  ShieldAlert,
  Lock,
} from 'lucide-react';
import { UserRole, checkPermission } from '@/lib/rbac';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  activeRole: UserRole;
  onResetBenchmark: () => void;
  isResetting: boolean;
}

export default function Sidebar({
  currentTab,
  onSelectTab,
  activeRole,
  onResetBenchmark,
  isResetting,
}: SidebarProps) {
  const navItems = [
    {
      id: 'overview',
      label: 'Executive Overview',
      icon: LayoutDashboard,
      allowed: checkPermission(activeRole, 'canViewExecutiveCockpit'),
    },
    {
      id: 'salesman',
      label: 'Field Sales Orders',
      icon: ShoppingBag,
      allowed: checkPermission(activeRole, 'canCreateOrders'),
    },
    {
      id: 'production',
      label: 'Production & Recipe BOM',
      icon: Factory,
      allowed: checkPermission(activeRole, 'canExecuteProduction') || activeRole === 'OWNER',
    },
    {
      id: 'admin',
      label: 'GST Invoicing & Dispatch',
      icon: Receipt,
      allowed: checkPermission(activeRole, 'canApproveOrders'),
    },
    {
      id: 'auditor',
      label: 'Auditor Reports & Tally',
      icon: FileSpreadsheet,
      allowed: checkPermission(activeRole, 'canAccessAuditorReports'),
    },
    {
      id: 'ml',
      label: 'AI & ML Predictions',
      icon: BrainCircuit,
      allowed: checkPermission(activeRole, 'canAccessMLPredictions') || activeRole === 'OWNER',
    },
  ];

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-20 flex-col items-center justify-between border-r border-[#222733] bg-[#0d0f12] py-6 shadow-2xl">
      {/* Top Logo */}
      <div className="flex flex-col items-center space-y-2">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-500 shadow-lg shadow-indigo-600/30">
          <div className="flex space-x-1">
            <div className="h-2.5 w-2.5 rounded-full bg-white" />
            <div className="h-2.5 w-2.5 rounded-full bg-white/70" />
          </div>
        </div>
        <span className="text-[9px] font-black tracking-wider text-slate-500">NITT</span>
      </div>

      {/* Center Nav Icons */}
      <nav className="flex flex-col items-center space-y-3">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          const isAllowed = item.allowed;

          return (
            <div key={item.id} className="relative group">
              <button
                onClick={() => {
                  if (isAllowed) onSelectTab(item.id);
                  else alert(`Access Restricted: The role '${activeRole}' does not have permission to view ${item.label}.`);
                }}
                className={`relative flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-200 ${
                  isActive
                    ? 'bg-white text-black shadow-lg shadow-white/10 scale-105'
                    : isAllowed
                    ? 'text-slate-400 hover:bg-[#1a1f28] hover:text-white'
                    : 'text-slate-600 opacity-40 hover:opacity-70 cursor-not-allowed'
                }`}
                title={item.label}
              >
                <item.icon className="h-5 w-5" />
                {!isAllowed && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500/80 text-white">
                    <Lock className="h-2.5 w-2.5" />
                  </span>
                )}
              </button>

              {/* Tooltip on hover */}
              <div className="pointer-events-none absolute left-16 top-2 z-50 hidden whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xl group-hover:block border border-slate-700">
                {item.label}
                {!isAllowed && ' (Access Restricted)'}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="flex flex-col items-center space-y-3">
        {/* Reset Benchmark */}
        <button
          onClick={onResetBenchmark}
          disabled={isResetting}
          title="Reset Database to Section 5 Benchmark"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-[#1a1f28] hover:text-amber-400"
        >
          <RotateCcw className={`h-4 w-4 ${isResetting ? 'animate-spin text-amber-400' : ''}`} />
        </button>

        {/* User Role Icon Badge */}
        <div
          title={`Active Role: ${activeRole}`}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#161a22] text-xs font-black text-indigo-400 border border-[#222733]"
        >
          {activeRole.slice(0, 2)}
        </div>
      </div>
    </aside>
  );
}
