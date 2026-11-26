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
      label: 'Analytics',
      icon: LayoutDashboard,
      allowed: checkPermission(activeRole, 'canViewExecutiveCockpit'),
    },
    {
      id: 'salesman',
      label: 'Field Sales',
      icon: ShoppingBag,
      allowed: checkPermission(activeRole, 'canCreateOrders'),
    },
    {
      id: 'production',
      label: 'Production Floor',
      icon: Factory,
      allowed: checkPermission(activeRole, 'canExecuteProduction') || activeRole === 'OWNER',
    },
    {
      id: 'admin',
      label: 'Factory Admin',
      icon: Receipt,
      allowed: checkPermission(activeRole, 'canApproveOrders'),
    },
    {
      id: 'auditor',
      label: 'Auditor Reports',
      icon: FileSpreadsheet,
      allowed: checkPermission(activeRole, 'canAccessAuditorReports'),
    },
    {
      id: 'ml',
      label: 'ML Analytics',
      icon: BrainCircuit,
      allowed: checkPermission(activeRole, 'canAccessMLPredictions') || activeRole === 'OWNER',
    },
  ];

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-16 flex-col items-center justify-between border-r border-[#dedad2] bg-[#ffffff] py-5 shadow-sm">
      {/* Top Logo */}
      <div className="flex flex-col items-center space-y-1.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black text-white shadow-md">
          <div className="flex space-x-1">
            <div className="h-2 w-2 rounded-full bg-white" />
            <div className="h-2 w-2 rounded-full bg-white/70" />
          </div>
        </div>
        <span className="text-[9px] font-bold tracking-wider text-slate-800">NITT</span>
      </div>

      {/* Center Nav Icons */}
      <nav className="flex flex-col items-center space-y-3">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          const isAllowed = item.allowed;

          return (
            <div key={item.id} className="relative group">
              <button
                id={`nav-tab-${item.id}`}
                onClick={() => {
                  if (isAllowed) onSelectTab(item.id);
                  else alert(`Access Restricted: The role '${activeRole}' does not have permission to view ${item.label}.`);
                }}
                className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-black text-white shadow-md scale-105'
                    : isAllowed
                    ? 'text-slate-600 hover:bg-[#f2eee6] hover:text-black'
                    : 'text-slate-300 hover:bg-slate-100'
                }`}
                title={item.label}
              >
                <item.icon className="h-4 w-4" />
                {!isAllowed && (
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-slate-300 text-slate-700">
                    <Lock className="h-2 w-2" />
                  </span>
                )}
              </button>

              {/* Tooltip on Hover */}
              <div className="pointer-events-none absolute left-14 top-1/2 -translate-y-1/2 z-50 hidden rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-2xl group-hover:block whitespace-nowrap">
                {item.label}
                {!isAllowed && (
                  <span className="block text-[10px] text-rose-300">
                    Restricted for {activeRole}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom Action: Reset Database */}
      <div className="flex flex-col items-center space-y-2">
        <div className="relative group">
          <button
            onClick={onResetBenchmark}
            disabled={isResetting}
            title="Reset Database to Opening Section 5 Master State"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#dedad2] bg-[#fbf9f5] text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 transition"
          >
            <RotateCcw className={`h-4 w-4 ${isResetting ? 'animate-spin text-rose-600' : ''}`} />
          </button>
          <div className="pointer-events-none absolute left-14 top-1/2 -translate-y-1/2 z-50 hidden rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-2xl group-hover:block whitespace-nowrap">
            Reset MySQL to Opening State
          </div>
        </div>

        {/* Role indicator pill */}
        <span className="rounded-md border border-[#dedad2] bg-[#fbf9f5] px-1.5 py-0.5 text-[9px] font-bold text-slate-800 uppercase tracking-tighter">
          {activeRole.slice(0, 2)}
        </span>
      </div>
    </aside>
  );
}
