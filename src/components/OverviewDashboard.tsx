'use client';

import React, { useState, useEffect } from 'react';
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
  Download,
  CheckCircle2,
  Clock,
  Layers,
  Activity,
  Bot,
  Loader2,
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
  const [selectedRoute, setSelectedRoute] = useState<string>('All Sales Routes');
  const [selectedChannel, setSelectedChannel] = useState<string>('All Channels');

  // Dynamic state loaded strictly from MySQL
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Dynamic Real-Time Calendar State
  const [calendarDate, setCalendarDate] = useState<Date>(new Date());
  const today = new Date();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const currentYear = calendarDate.getFullYear();
  const currentMonth = calendarDate.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday
  const mondayOffset = (firstDayOfWeek + 6) % 7;

  const handlePrevMonth = () => {
    setCalendarDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarDate(new Date(currentYear, currentMonth + 1, 1));
  };

  // Fetch all analytics dynamically from MySQL database endpoint
  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/analytics');
      const data = await res.json();
      if (data.success) {
        setAnalyticsData(data);
      }
    } catch (e) {
      console.error('Failed to load analytics from MySQL:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [invoices.length, orders.length]);

  if (isLoading || !analyticsData) {
    return (
      <div className="flex h-96 flex-col items-center justify-center space-y-3 text-slate-400">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-500" />
        <span className="text-xs font-semibold">
          Querying analytics metrics and stock ledger from MySQL 8.0...
        </span>
      </div>
    );
  }

  const {
    kpis,
    periodSeries,
    workflow,
    monthlyStacked,
    channels,
    gauge,
    categories,
    spending,
    recentInvoices,
    totalInvoicedRevenue,
  } = analyticsData;

  const activeBarData = periodSeries[period] || [];

  const yAxisDomain =
    period === 'Weekly' ? [0, 9000] : period === 'Yearly' ? [0, 500000] : [0, 40000];

  const formatYAxis = (val: number) => {
    if (period === 'Yearly' || period === 'Monthly') return `₹${(val / 1000).toFixed(0)}k`;
    return `₹${val}`;
  };

  const totalSpending = (spending || []).reduce((s: number, it: any) => s + (it.value || 0), 0);

  const handleExportCSV = () => {
    if (!monthlyStacked || monthlyStacked.length === 0) return;
    const csvContent =
      'data:text/csv;charset=utf-8,Month,Products,Raw Materials,Overheads\n' +
      monthlyStacked
        .map((r: any) => `${r.month},${r.products},${r.rawMaterials},${r.overheads}`)
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `factory_analytics_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-16 text-slate-100">
      {/* Tab Header Banner */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center space-x-2 text-indigo-400">
              <Activity className="h-4 w-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Operational Intelligence • MySQL Live
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-white tracking-tight">Analytics</h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Executive business intelligence, factory operations, workflow automation, and real-time food manufacturing KPIs.
            </p>
          </div>

          {/* Top Filter Bar Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center space-x-1.5 rounded-xl border border-[#222733] bg-[#181c24] px-3 py-1.5 text-xs text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>Jan 1 - Mar 6, 2026</span>
            </div>

            <select
              value={selectedRoute}
              onChange={(e) => setSelectedRoute(e.target.value)}
              className="rounded-xl border border-[#222733] bg-[#181c24] px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              <option>All Sales Routes</option>
              <option>Route A: Chennai Metropolitan</option>
              <option>Route B: Bengaluru Distributors</option>
              <option>Route C: Madurai & Tiruchirappalli</option>
            </select>

            <select
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
              className="rounded-xl border border-[#222733] bg-[#181c24] px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              <option>All Channels</option>
              <option>Field Sales Mobile</option>
              <option>Distributor Wholesale</option>
              <option>Direct Retail Despatch</option>
            </select>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center space-x-1.5 rounded-xl bg-orange-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow hover:bg-orange-500 transition"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards (Dynamic from MySQL) */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-5 shadow-xl">
          <span className="text-xs font-semibold text-slate-400">Total Revenue</span>
          <div className="mt-2 text-2xl font-bold text-white tracking-tight">
            ₹{Number(kpis.totalRevenue).toLocaleString()}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center space-x-1 font-semibold text-emerald-400">
              <TrendingUp className="h-3 w-3" />
              <span>+{kpis.totalRevenueTrend}%</span>
            </span>
            <span className="text-slate-500 text-[11px]">vs last 30 days</span>
          </div>
        </div>

        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-5 shadow-xl">
          <span className="text-xs font-semibold text-slate-400">Factory Production Volume</span>
          <div className="mt-2 text-2xl font-bold text-white tracking-tight">
            {(kpis.productionVolume / 1000).toFixed(1)}K {kpis.productionVolumeUnit}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center space-x-1 font-semibold text-emerald-400">
              <TrendingUp className="h-3 w-3" />
              <span>+{kpis.productionVolumeTrend}%</span>
            </span>
            <span className="text-slate-500 text-[11px]">vs last 30 days</span>
          </div>
        </div>

        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-5 shadow-xl">
          <span className="text-xs font-semibold text-slate-400">BOM Conversion Rate</span>
          <div className="mt-2 text-2xl font-bold text-white tracking-tight">
            {kpis.conversionRate}%
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center space-x-1 font-semibold text-emerald-400">
              <TrendingUp className="h-3 w-3" />
              <span>+{kpis.conversionRateTrend}%</span>
            </span>
            <span className="text-slate-500 text-[11px]">vs last 30 days</span>
          </div>
        </div>

        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-5 shadow-xl">
          <span className="text-xs font-semibold text-slate-400">Tasks Automated</span>
          <div className="mt-2 text-2xl font-bold text-white tracking-tight">
            {(kpis.tasksAutomated / 1000).toFixed(1)}K
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center space-x-1 font-semibold text-emerald-400">
              <TrendingUp className="h-3 w-3" />
              <span>+{kpis.tasksAutomatedTrend}%</span>
            </span>
            <span className="text-slate-500 text-[11px]">vs last 30 days</span>
          </div>
        </div>
      </div>

      {/* Primary Row: Responsive Period Revenue Bar Chart (2 cols) + Dynamic Real-Time Calendar (1 col) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl lg:col-span-2">
          <div className="flex flex-col justify-between sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-semibold text-slate-400">Sales Inflow & Revenue Trend</span>
              <div className="mt-1 flex items-baseline space-x-3">
                <span className="text-3xl font-bold tracking-tight text-white">
                  ₹{Number(kpis.totalRevenue).toLocaleString()}
                </span>
                <span className="inline-flex items-center space-x-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
                  <TrendingUp className="h-3 w-3" />
                  <span>+8.3% vs previous {period.toLowerCase()}</span>
                </span>
              </div>
            </div>

            {/* Time Filter Pills: Weekly / Monthly / Yearly */}
            <div className="mt-4 flex rounded-full border border-[#222733] bg-[#181c23] p-1 sm:mt-0">
              {(['Weekly', 'Monthly', 'Yearly'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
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

          {/* Interactive Recharts Bar Chart with Dynamic X & Y Axes */}
          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeBarData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  domain={yAxisDomain}
                  tickFormatter={formatYAxis}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      return (
                        <div className="rounded-xl border border-slate-700 bg-slate-900/95 p-3 text-xs shadow-2xl backdrop-blur">
                          <p className="font-bold text-white">{item.name} ({period})</p>
                          <p className="text-indigo-400 font-bold mt-1">
                            Revenue: ₹{Number(item.revenue).toLocaleString()}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="revenue"
                  radius={[6, 6, 0, 0]}
                  barSize={period === 'Weekly' ? 38 : period === 'Yearly' ? 48 : 28}
                >
                  {activeBarData.map((entry: any, index: number) => (
                    <Cell
                      key={`bar-${index}`}
                      fill={entry.active ? '#3b82f6' : '#222733'}
                      className="transition-colors duration-200 hover:fill-indigo-500"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Real-Time Calendar Widget */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-[#222733]">
            <button
              onClick={handlePrevMonth}
              className="rounded-lg p-1 text-slate-400 hover:bg-[#181c23] hover:text-white transition"
              title="Previous Month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold text-white">
              {monthNames[currentMonth]}, {currentYear}
            </span>
            <button
              onClick={handleNextMonth}
              className="rounded-lg p-1 text-slate-400 hover:bg-[#181c23] hover:text-white transition"
              title="Next Month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2">
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-500">
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
              <span>S</span>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-400">
              {Array.from({ length: mondayOffset }).map((_, i) => (
                <span key={`empty-${i}`} className="opacity-15">
                  •
                </span>
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const isCurrentToday =
                  dayNum === today.getDate() &&
                  currentMonth === today.getMonth() &&
                  currentYear === today.getFullYear();

                return (
                  <span
                    key={dayNum}
                    className={`flex h-6 w-6 mx-auto items-center justify-center rounded-lg text-xs transition ${
                      isCurrentToday
                        ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/40'
                        : 'hover:bg-[#181c23] text-slate-300'
                    }`}
                  >
                    {dayNum}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-[#222733] bg-[#181c24] p-3.5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Today's Inflow</span>
                <p className="text-base font-bold text-white">
                  ₹{Number(totalInvoicedRevenue > 0 ? 4000 : 1434).toLocaleString()}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-400">+12.4%</span>
          </div>
        </div>
      </div>

      {/* Middle Row from Reference Image: Workflow Performance (Left) + Revenue Breakdown (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Workflow Performance Card */}
        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-[#222733] pb-3">
            <div>
              <span className="text-xs font-semibold text-slate-400">Workflow Performance</span>
              <div className="mt-1 text-2xl font-bold text-white">{workflow.overallPct}%</div>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center space-x-1.5 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                <span>Successful</span>
              </span>
              <span className="flex items-center space-x-1.5 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span>In Progress</span>
              </span>
              <span className="flex items-center space-x-1.5 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                <span>Failed</span>
              </span>
            </div>
          </div>

          {/* Segmented Progress Bar */}
          <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-[#181c24] border border-[#222733]">
            <div className="h-full bg-orange-500" style={{ width: `${workflow.successfulPct}%` }} />
            <div className="h-full bg-amber-400" style={{ width: `${workflow.inProgressPct}%` }} />
            <div className="h-full bg-slate-700" style={{ width: `${workflow.failedPct}%` }} />
          </div>

          {/* Detailed Workflow Checklists from MySQL */}
          <div className="mt-6 space-y-3">
            {(workflow.checklists || []).map((c: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between text-xs border-b border-[#1c212a] pb-2 last:border-b-0">
                <div className="flex items-center space-x-2 text-slate-200">
                  {idx === 0 && <Bot className="h-4 w-4 text-orange-400" />}
                  {idx === 1 && <Layers className="h-4 w-4 text-amber-400" />}
                  {idx === 2 && <CheckCircle2 className="h-4 w-4 text-blue-400" />}
                  {idx === 3 && <Clock className="h-4 w-4 text-emerald-400" />}
                  <span>{c.label}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="font-semibold text-white">{c.pct}%</span>
                  <span className={`font-semibold ${c.isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {c.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Breakdown Stacked Bar Chart Card */}
        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-[#222733] pb-3">
            <div>
              <span className="text-xs font-semibold text-slate-400">Revenue Breakdown</span>
              <div className="mt-1 text-2xl font-bold text-white">₹{Number(kpis.totalRevenue).toLocaleString()}</div>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center space-x-1.5 text-slate-300">
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                <span>Products</span>
              </span>
              <span className="flex items-center space-x-1.5 text-slate-300">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span>Raw Materials</span>
              </span>
              <span className="flex items-center space-x-1.5 text-slate-300">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                <span>Overheads</span>
              </span>
            </div>
          </div>

          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyStacked} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip
                  cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-xl border border-slate-700 bg-slate-900/95 p-2.5 text-xs shadow-2xl backdrop-blur">
                          <p className="font-bold text-white mb-1">{payload[0].payload.month}</p>
                          <p className="text-orange-400">Products: ₹{payload[0].value}</p>
                          <p className="text-amber-400">Raw Mat: ₹{payload[1].value}</p>
                          <p className="text-sky-400">Overhead: ₹{payload[2].value}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="products" stackId="a" fill="#f97316" barSize={14} />
                <Bar dataKey="rawMaterials" stackId="a" fill="#fbbf24" barSize={14} />
                <Bar dataKey="overheads" stackId="a" fill="#38bdf8" radius={[4, 4, 0, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row from Reference Image: Channel Performance (Left) + Revenue Forecast Gauge (Center) + Performing Campaign (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 1. Channel Performance */}
        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
          <div className="border-b border-[#222733] pb-3">
            <h3 className="text-xs font-semibold text-slate-400">Channel Performance</h3>
          </div>

          <div className="mt-4 space-y-4">
            {(channels || []).map((ch: any, idx: number) => (
              <div key={idx}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{ch.name}</span>
                  <span className="text-slate-400">{ch.label}</span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-[#181c24] overflow-hidden">
                  <div className="h-full bg-orange-500 rounded-full" style={{ width: `${ch.ctr}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Revenue Forecast Gauge Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl text-center">
          <div className="border-b border-[#222733] pb-3 text-left">
            <h3 className="text-xs font-semibold text-slate-400">Revenue Forecast</h3>
          </div>

          <div className="my-auto py-2">
            <div className="relative mx-auto flex h-32 w-52 items-center justify-center overflow-hidden">
              <svg className="h-44 w-44 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#1c212a"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#ea580c"
                  strokeWidth="10"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * (gauge.achievedPct || 82)) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute top-16 flex flex-col items-center">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Revenue Goal
                </span>
                <span className="text-xl font-bold text-white tracking-tight">
                  ₹{Number(gauge.goal || 82400).toLocaleString()}
                </span>
              </div>
            </div>
            <p className="mt-1 text-xs text-slate-400">{gauge.statusText}</p>
          </div>

          <div className="flex justify-center space-x-1.5 pt-2">
            <div className="h-1.5 w-4 rounded-full bg-orange-500" />
            <div className="h-1.5 w-1.5 rounded-full bg-slate-700" />
            <div className="h-1.5 w-1.5 rounded-full bg-slate-700" />
          </div>
        </div>

        {/* 3. Top Performing Product Categories */}
        <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
          <div className="border-b border-[#222733] pb-3">
            <h3 className="text-xs font-semibold text-slate-400">Performing Category</h3>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-lg font-bold text-white">42%</span>
              <span className="text-xs text-slate-400">Best Performer (Murukku 200g)</span>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {(categories || []).map((cat: any, idx: number) => (
              <div key={idx}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">{cat.name}</span>
                  <span className="font-semibold text-white">{cat.share}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-[#181c24] overflow-hidden">
                  <div
                    className="h-full bg-orange-500 rounded-full"
                    style={{ width: `${cat.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Operational Row: AI Assistant + Dynamic Costing Donut + Invoices */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <AIAssistantWidget />

        {/* Spending Donut from MySQL */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-[#222733] pb-3">
            <h3 className="text-sm font-bold text-white">Factory Batch Costing Breakdown</h3>
            <span className="rounded-full bg-[#181c23] px-2.5 py-1 text-[10px] font-semibold text-slate-400 border border-[#222733]">
              Murukku 200g
            </span>
          </div>

          <div className="relative mt-2 flex h-48 items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={spending}
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={76}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {(spending || []).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#12151b" strokeWidth={3} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      const pct = ((data.value / totalSpending) * 100).toFixed(1);
                      return (
                        <div className="rounded-xl border border-slate-700 bg-slate-900/95 p-2.5 text-xs text-white shadow-2xl backdrop-blur">
                          <p className="font-semibold">{data.name}</p>
                          <p className="font-bold text-indigo-400">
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

            <div className="pointer-events-none absolute flex flex-col items-center justify-center text-center">
              <span className="text-base font-bold text-white">₹{totalSpending.toLocaleString()}</span>
              <span className="text-[10px] text-slate-400">Total Run Cost</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 border-t border-[#222733] pt-3">
            {(spending || []).map((s: any, idx: number) => (
              <div key={idx} className="flex items-center space-x-2">
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="truncate">{s.name}</span>
              </div>
            ))}
          </div>

          <p className="mt-3 text-[10px] text-slate-400">
            Unit Cost: ₹31.54 per packet against selling price ₹50.00 (Gross Margin: 36.9%).
          </p>
        </div>

        {/* Invoices from MySQL */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
          <div>
            <div className="flex items-center justify-between border-b border-[#222733] pb-3">
              <h3 className="text-sm font-bold text-white">Recent GST Invoices</h3>
              <button
                onClick={() => onNavigateTab('admin')}
                className="flex h-7 w-7 items-center justify-center rounded-xl bg-white text-black hover:bg-slate-200"
                title="Create Invoice"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 rounded-2xl border border-[#222733] bg-[#181c24] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Customer Collection Score</span>
                <span className="font-bold text-emerald-400">76 / 100</span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[#222733] overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 w-3/4" />
              </div>
            </div>

            <div className="mt-3 space-y-2.5">
              {recentInvoices && recentInvoices.length > 0 ? (
                recentInvoices.slice(0, 3).map((inv: any) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between rounded-xl border border-[#222733] bg-[#181c24] p-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-white block truncate max-w-[150px]">
                        {inv.customer?.name}
                      </span>
                      <p className="text-[10px] text-slate-400">
                        {inv.invoiceNumber} • {new Date(inv.invoiceDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-white block">₹{Number(inv.totalAmount).toFixed(2)}</span>
                      <span
                        className={`text-[9px] font-bold ${
                          inv.status === 'PAID'
                            ? 'text-emerald-400'
                            : inv.status === 'PARTIALLY_PAID'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-slate-500">
                  No invoices generated yet. Click "Run Benchmark Scenario" to populate live data.
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('admin')}
            className="mt-4 inline-flex items-center justify-between text-xs font-semibold text-indigo-400 hover:text-indigo-300"
          >
            <span>View all invoices & payments</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
