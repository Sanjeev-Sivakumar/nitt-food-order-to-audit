'use client';

import React from 'react';
import { Search, Database, Bell, User, CheckCircle2, ShieldCheck, ChevronDown } from 'lucide-react';
import { UserRole } from '@/lib/rbac';

interface TopHeaderProps {
  activeRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  title: string;
}

export default function TopHeader({ activeRole, onChangeRole, title }: TopHeaderProps) {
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
        <h1 className="text-2xl font-black tracking-tight text-white">{title}</h1>
        <p className="text-xs text-slate-400">
          Centre for Digital Infrastructure, NIT Tiruchirappalli • Food Factory System
        </p>
      </div>

      {/* Search & Indicators */}
      <div className="flex items-center space-x-6">
        {/* Search Bar */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search orders, invoices, raw materials..."
            className="w-72 rounded-full border border-[#222733] bg-[#16191e] py-2 pl-10 pr-4 text-xs font-medium text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Database Connected Status Badge */}
        <div className="flex items-center space-x-2 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-3.5 py-1 text-xs font-semibold text-emerald-400">
          <Database className="h-3.5 w-3.5 text-emerald-400" />
          <span>MySQL 8.0: Connected (nitt_food_db)</span>
        </div>

        {/* Role Switcher (Strict RBAC Tester) */}
        <div className="relative">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Current User / Role:
          </label>
          <select
            value={activeRole}
            onChange={(e) => onChangeRole(e.target.value as UserRole)}
            className="rounded-xl border border-[#222733] bg-[#16191e] py-1.5 px-3 text-xs font-bold text-white focus:border-indigo-500 focus:outline-none cursor-pointer"
          >
            {roles.map((r) => (
              <option key={r.role} value={r.role} className="bg-slate-900 text-white">
                {r.name} ({r.role}) - {r.desc}
              </option>
            ))}
          </select>
        </div>

        {/* User Avatar */}
        <div className="flex items-center space-x-3 border-l border-[#222733] pl-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-sm font-black text-white shadow-md">
            {activeRole[0]}
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-xs font-bold text-white">
              {roles.find((r) => r.role === activeRole)?.name}
            </p>
            <p className="text-[10px] font-semibold text-indigo-400">{activeRole}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
