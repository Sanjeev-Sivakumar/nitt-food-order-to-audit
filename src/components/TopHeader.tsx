'use client';

import React from 'react';
import { Database, Play, LogOut, User as UserIcon } from 'lucide-react';
import { UserRole } from '@/lib/rbac';

interface TopHeaderProps {
  activeRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  title: string;
  onRunBenchmark: () => void;
  onResetBenchmark: () => void;
  isProcessing: boolean;
  currentUser?: { name: string; email: string; role: UserRole } | null;
  onLogout?: () => void;
}

export default function TopHeader({
  activeRole,
  onChangeRole,
  title,
  onRunBenchmark,
  onResetBenchmark,
  isProcessing,
  currentUser,
  onLogout,
}: TopHeaderProps) {
  const roles: { role: UserRole; name: string; desc: string }[] = [
    { role: 'OWNER', name: 'Factory Owner', desc: 'Full Unrestricted Access' },
    { role: 'ADMIN', name: 'Factory Admin', desc: 'Billing, Invoices & Dispatch' },
    { role: 'SALESMAN', name: 'Salesman A', desc: 'Mobile Field Orders Only' },
    { role: 'PRODUCTION', name: 'Production Supervisor', desc: 'Kitchen BOM & Runs Only' },
    { role: 'AUDITOR', name: 'Auditor & Accountant', desc: 'Read-Only Reports & Tally' },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#dedad2] bg-[#ffffff]/95 px-8 backdrop-blur shadow-sm">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-medium tracking-tight text-black">{title}</h1>
        <p className="text-sm text-slate-700 font-normal">
          Centre for Digital Infrastructure, NIT Tiruchirappalli • Food Factory System
        </p>
      </div>

      {/* Quick Benchmark Buttons & Role Switcher */}
      <div className="flex items-center space-x-3.5">
        {/* Run Full Benchmark Scenario Button */}
        <button
          onClick={onRunBenchmark}
          disabled={isProcessing}
          title="Executes all 9 steps of Section 5 Benchmark and populates live orders, production runs, invoices, and payments"
          className="inline-flex items-center space-x-1.5 rounded-xl bg-black px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800 active:scale-95 disabled:opacity-50 transition"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>{isProcessing ? 'Processing Scenario...' : 'Run Benchmark Scenario (Live Data)'}</span>
        </button>

        {/* Database Connected Status Badge */}
        <div className="hidden xl:flex items-center space-x-2 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1 text-xs font-medium text-emerald-900">
          <Database className="h-3.5 w-3.5 text-emerald-700" />
          <span>MySQL 8.0: Connected (nitt_food_db)</span>
        </div>

        {/* Role Badge / Switcher */}
        <div>
          <select
            value={activeRole}
            onChange={(e) => onChangeRole(e.target.value as UserRole)}
            className="rounded-xl border border-[#dedad2] bg-[#fbf9f5] py-2 px-3 text-xs font-medium text-black focus:border-black focus:outline-none cursor-pointer"
          >
            {roles.map((r) => (
              <option key={r.role} value={r.role} className="bg-white text-black">
                {r.name} ({r.role})
              </option>
            ))}
          </select>
        </div>

        {/* User Profile & Logout Button */}
        {currentUser && (
          <div className="flex items-center space-x-2 border-l border-[#dedad2] pl-3.5">
            <div className="text-right hidden sm:block">
              <span className="block text-xs font-medium text-black">{currentUser.name}</span>
              <span className="block text-[11px] text-slate-600 font-mono">{currentUser.role}</span>
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                title="Sign Out of Operations"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#dedad2] bg-[#fbf9f5] text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
