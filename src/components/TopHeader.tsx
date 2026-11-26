'use client';

import React from 'react';
import { Search, Database, Play, RotateCcw } from 'lucide-react';
import { UserRole } from '@/lib/rbac';

interface TopHeaderProps {
  activeRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  title: string;
  onRunBenchmark: () => void;
  onResetBenchmark: () => void;
  isProcessing: boolean;
}

export default function TopHeader({
  activeRole,
  onChangeRole,
  title,
  onRunBenchmark,
  onResetBenchmark,
  isProcessing,
}: TopHeaderProps) {
  const roles: { role: UserRole; name: string; desc: string }[] = [
    { role: 'OWNER', name: 'Factory Owner', desc: 'Full Unrestricted Access' },
    { role: 'ADMIN', name: 'Factory Admin', desc: 'Billing, Invoices & Dispatch' },
    { role: 'SALESMAN', name: 'Salesman A', desc: 'Mobile Field Orders Only' },
    { role: 'PRODUCTION', name: 'Production Supervisor', desc: 'Kitchen BOM & Runs Only' },
    { role: 'AUDITOR', name: 'Auditor & Accountant', desc: 'Read-Only Reports & Tally' },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#222733] bg-[#0d0f12]/95 px-8 backdrop-blur">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-white">{title}</h1>
        <p className="text-xs text-slate-400">
          Centre for Digital Infrastructure, NIT Tiruchirappalli • Food Factory System
        </p>
      </div>

      {/* Quick Benchmark Buttons & Role Switcher */}
      <div className="flex items-center space-x-4">
        {/* Run Full Benchmark Scenario Button */}
        <button
          onClick={onRunBenchmark}
          disabled={isProcessing}
          title="Executes all 9 steps of Section 5 Benchmark and populates live orders, production runs, invoices, and payments"
          className="inline-flex items-center space-x-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 active:scale-95 disabled:opacity-50"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>{isProcessing ? 'Processing Scenario...' : 'Run Benchmark Scenario (Live Data)'}</span>
        </button>

        {/* Database Connected Status Badge */}
        <div className="hidden xl:flex items-center space-x-2 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-3.5 py-1 text-xs font-semibold text-emerald-400">
          <Database className="h-3.5 w-3.5 text-emerald-400" />
          <span>MySQL 8.0: Connected (nitt_food_db)</span>
        </div>

        {/* Role Switcher */}
        <div>
          <select
            value={activeRole}
            onChange={(e) => onChangeRole(e.target.value as UserRole)}
            className="rounded-xl border border-[#222733] bg-[#16191e] py-1.5 px-3 text-xs font-semibold text-white focus:border-indigo-500 focus:outline-none cursor-pointer"
          >
            {roles.map((r) => (
              <option key={r.role} value={r.role} className="bg-slate-900 text-white">
                {r.name} ({r.role})
              </option>
            ))}
          </select>
        </div>

        {/* User Avatar */}
        <div className="flex items-center space-x-2.5 border-l border-[#222733] pl-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-xs font-bold text-white shadow-md">
            {activeRole[0]}
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-xs font-semibold text-white">
              {roles.find((r) => r.role === activeRole)?.name}
            </p>
            <p className="text-[10px] text-indigo-400 font-medium">{activeRole}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
