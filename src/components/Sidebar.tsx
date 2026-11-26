'use client';

import React from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Factory,
  Receipt,
  FileSpreadsheet,
  BrainCircuit,
  RotateCcw,
  Lock,
} from 'lucide-react';
import { UserRole, checkPermission } from '@/lib/rbac';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  activeRole: UserRole;
  onResetBenchmark: () => void;
  onRunBenchmark: () => void;
  isResetting: boolean;
}

export default function Sidebar({
  currentTab,
  onSelectTab,
  activeRole,
  onResetBenchmark,
  onRunBenchmark,
  isResetting,
}: SidebarProps) {
  const navItems = [
    {
      id: 'overview',
      label: 'Overview & Trends',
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
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-16 flex-col items-center justify-between border-r border-[#222733] bg-[#0d0f12] py-5 shadow-2xl">
      {/* Top Logo */}
      <div className="flex flex-col items-center space-y-1.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 shadow-md shadow-indigo-600/30">
          <div className="flex space-x-1">
            <div className="h-2 w-2 rounded-full bg-white" />
            <div className="h-2 w-2 rounded-full bg-white/70" />
          </div>
        </div>
        <span className="text-[8px] font-bold tracking-wider text-slate-500">NITT</span>
      </div>

      {/* Center Nav Icons */}
      <nav className="flex flex-col items-center space-y-2.5">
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
                className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-white text-black shadow-md scale-105'
                    : isAllowed
                    ? 'text-slate-400 hover:bg-[#1a1f28] hover:text-white'
                    : 'text-slate-600 opacity-40 hover:opacity-70 cursor-not-allowed'
                }`}
                title={item.label}
              >
                <item.icon className="h-4 w-4" />
                {!isAllowed && (
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500/90 text-white">
                    <Lock className="h-2 w-2" />
                  </span>
                )}
              </button>

              {/* Tooltip on hover */}
              <div className="pointer-events-none absolute left-14 top-2 z-50 hidden whitespace-nowrap rounded-md bg-[#181c24] px-2.5 py-1 text-[11px] font-medium text-white shadow-xl group-hover:block border border-[#2b3240]">
                {item.label}
                {!isAllowed && ' (Locked)'}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="flex flex-col items-center space-y-2.5">
        <button
          onClick={onResetBenchmark}
          disabled={isResetting}
          title="Reset Database to Section 5 Benchmark"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-[#1a1f28] hover:text-amber-400"
        >
          <RotateCcw className={`h-3.5 w-3.5 ${isResetting ? 'animate-spin text-amber-400' : ''}`} />
        </button>

        <div
          title={`Active Role: ${activeRole}`}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#161a22] text-[11px] font-bold text-indigo-400 border border-[#222733]"
        >
          {activeRole.slice(0, 2)}
        </div>
      </div>
    </aside>
  );
}
