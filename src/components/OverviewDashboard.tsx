'use client';

import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Plus,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import AIAssistantWidget from './AIAssistantWidget';

interface OverviewDashboardProps {
  orders: any[];
  invoices: any[];
  items: any[];
  onNavigateTab: (tab: string) => void;
}

export default function OverviewDashboard({
  orders,
  invoices,
  items,
  onNavigateTab,
}: OverviewDashboardProps) {
  const [period, setPeriod] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Monthly');

  // Revenue Bar Chart Data (matching visual style in reference image)
  const barChartData = [
    { name: 'Jul', revenue: 3800, active: false },
    { name: 'Aug', revenue: 2600, active: false },
    { name: 'Sep', revenue: 4100, active: true }, // active highlighted capsule
    { name: 'Oct', revenue: 2900, active: false },
    { name: 'Nov', revenue: 1900, active: false },
    { name: 'Dec', revenue: 5800, active: false },
    { name: 'Jan', revenue: 2200, active: false },
    { name: 'Feb', revenue: 4800, active: false },
    { name: 'Mar', revenue: 2800, active: false },
    { name: 'Apr', revenue: 2100, active: false },
    { name: 'May', revenue: 4200, active: false },
    { name: 'Jun', revenue: 3400, active: false },
  ];

  // Spending Donut Chart Data
  const spendingData = [
    { name: 'Flour (Raw Material)', value: 1800, color: '#f59e0b' },
    { name: 'Cooking Oil', value: 1470, color: '#3b82f6' },
    { name: 'Pouches & Cartons', value: 620, color: '#10b981' },
    { name: 'Labour & Overheads', value: 1800, color: '#8b5cf6' },
    { name: 'GST & Statutory', value: 375, color: '#ec4899' },
  ];

  const totalSpending = spendingData.reduce((s, it) => s + it.value, 0);

  // Custom Bar for the bar chart
  const CustomBar = (props: any) => {
    const { fill, x, y, width, height, payload } = props;
    const isActive = payload.active;

    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={6}
          ry={6}
          fill={isActive ? '#3b82f6' : '#222733'}
          className="transition-all duration-300 hover:fill-indigo-400 cursor-pointer"
        />
        {isActive && (
          <g>
            <rect
              x={x - 8}
              y={y + 10}
              width={width + 16}
              height={22}
              rx={11}
              fill="#1e3a8a"
              className="animate-pulse"
            />
            <text
              x={x + width / 2}
              y={y + 25}
              fill="#93c5fd"
              textAnchor="middle"
              fontSize={10}
              fontWeight="bold"
            >
              +12%
            </text>
            <text
              x={x + width / 2}
              y={y + height - 12}
              fill="#ffffff"
              textAnchor="middle"
              fontSize={10}
              fontWeight="black"
            >
              ₹{payload.revenue}
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Row: Revenue Bar Chart (2/3 width) + Calendar Widget (1/3 width) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Revenue Card (Left 2 columns) */}
        <div className="rounded-3xl border border-[#222733] bg-[#13161b] p-6 shadow-xl lg:col-span-2">
          {/* Card Header */}
          <div className="flex flex-col justify-between sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-semibold text-slate-400">Total Revenue</span>
              <div className="mt-1 flex items-baseline space-x-3">
                <span className="text-3xl font-black tracking-tight text-white">₹28,165</span>
                <span className="inline-flex items-center space-x-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-400 border border-emerald-500/30">
                  <TrendingUp className="h-3 w-3" />
                  <span>+8.3% vs last period</span>
                </span>
              </div>
            </div>

            {/* Time Filter Pill */}
            <div className="mt-4 flex rounded-full border border-[#222733] bg-[#181c23] p-1 sm:mt-0">
              {(['Weekly', 'Monthly', 'Yearly'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                    period === p
                      ? 'bg-white text-black shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Recharts Bar Chart */}
          <div className="mt-8 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  domain={[0, 6000]}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-2.5 text-xs shadow-2xl backdrop-blur">
                          <p className="font-bold text-white">{payload[0].payload.name}</p>
                          <p className="text-indigo-400 font-black">
                            Revenue: ₹{payload[0].value}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="revenue" shape={<CustomBar />} barSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Calendar & Cash Metrics Widget (Right 1 column) */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#13161b] p-6 shadow-xl">
          {/* Calendar Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#222733]">
            <button className="rounded-lg p-1 text-slate-400 hover:bg-[#181c23] hover:text-white">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold text-white">January, 2026</span>
            <button className="rounded-lg p-1 text-slate-400 hover:bg-[#181c23] hover:text-white">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Mini Calendar Grid */}
          <div className="mt-3">
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-500">
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
              <span>S</span>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400">
              <span className="opacity-20">29</span>
              <span className="opacity-20">30</span>
              <span className="opacity-20">31</span>
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
              <span>6</span>
              <span>7</span>
              <span>8</span>
              <span>9</span>
              <span>10</span>
              {/* Highlighted active day (11) matching design */}
              <span className="flex h-6 w-6 mx-auto items-center justify-center rounded-lg bg-indigo-600 text-white font-black shadow-md">
                11
              </span>
              <span>12</span>
              <span>13</span>
              <span>14</span>
              <span>15</span>
              <span>16</span>
              <span>17</span>
              <span>18</span>
              <span>19</span>
              <span>20</span>
              <span>21</span>
              <span>22</span>
              <span>23</span>
              <span>24</span>
              <span>25</span>
              <span>26</span>
              <span>27</span>
              <span>28</span>
              <span>29</span>
              <span>30</span>
              <span>31</span>
            </div>
          </div>

          {/* Bottom Cash Collection Stat Card */}
          <div className="mt-6 rounded-2xl border border-[#222733] bg-[#181c23] p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] font-medium text-slate-400">Today's Inflow</span>
                <p className="text-lg font-black text-white">₹1,434</p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-400">+12.4%</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: AI Assistant (Left) + Spending Donut Chart (Center) + Invoices (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 1. AI Assistant Card */}
        <AIAssistantWidget />

        {/* 2. Spending & Cost Breakdown Donut Chart */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#13161b] p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-[#222733] pb-3">
            <h3 className="text-base font-bold text-white">Factory Spending</h3>
            <span className="rounded-full bg-[#181c23] px-2.5 py-1 text-[10px] font-semibold text-slate-400 border border-[#222733]">
              Last 30 Days ▾
            </span>
          </div>

          {/* Interactive Donut Chart */}
          <div className="relative mt-2 flex h-52 items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={spendingData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {spendingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#13161b" strokeWidth={3} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      const pct = ((data.value / totalSpending) * 100).toFixed(1);
                      return (
                        <div className="rounded-xl border border-slate-700 bg-slate-900/95 p-2.5 text-xs text-white shadow-2xl backdrop-blur">
                          <p className="font-bold">{data.name}</p>
                          <p className="font-black text-indigo-400">
                            ₹{data.value.toLocaleString()} ({pct}%)
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Label */}
            <div className="pointer-events-none absolute flex flex-col items-center justify-center text-center">
              <span className="text-lg font-black text-white">₹{totalSpending.toLocaleString()}</span>
              <span className="text-[10px] font-medium text-slate-400">Total Run Cost</span>
            </div>
          </div>

          {/* Donut Legend */}
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
            {spendingData.map((s, idx) => (
              <div key={idx} className="flex items-center space-x-2">
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="truncate">{s.name}</span>
              </div>
            ))}
          </div>

          <p className="mt-4 border-t border-[#222733] pt-3 text-[10px] text-slate-400">
            Note: Most batch expenses stem from Flour and Cooking Oil, while packaging is 10.4%.
          </p>
        </div>

        {/* 3. Invoices & Credit Risk Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#13161b] p-6 shadow-xl">
          <div>
            <div className="flex items-center justify-between border-b border-[#222733] pb-3">
              <h3 className="text-base font-bold text-white">Recent Invoices</h3>
              <button
                onClick={() => onNavigateTab('admin')}
                className="flex h-7 w-7 items-center justify-center rounded-xl bg-white text-black hover:bg-slate-200"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Payment Score Bar */}
            <div className="mt-4 rounded-2xl border border-[#222733] bg-[#181c23] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Payment Score</span>
                <span className="font-black text-emerald-400">76 / 100</span>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-[#222733] overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 w-3/4" />
              </div>
            </div>

            {/* Invoice List Items */}
            <div className="mt-4 space-y-3">
              {invoices.length > 0 ? (
                invoices.slice(0, 3).map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between rounded-xl border border-[#222733] bg-[#181c23] p-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            inv.status === 'PAID'
                              ? 'bg-emerald-400'
                              : inv.status === 'PARTIALLY_PAID'
                              ? 'bg-amber-400'
                              : 'bg-rose-400'
                          }`}
                        />
                        <span className="font-bold text-white">{inv.customer?.name}</span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        {inv.invoiceNumber} • {new Date(inv.invoiceDate).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="font-black text-white">₹{inv.totalAmount.toFixed(2)}</span>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-slate-500">No invoices yet.</div>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('admin')}
            className="mt-4 inline-flex items-center justify-between text-xs font-bold text-indigo-400 hover:text-indigo-300"
          >
            <span>View all invoices & payments</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
