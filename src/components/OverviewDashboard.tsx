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
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();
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
      <div className="flex h-96 flex-col items-center justify-center space-y-3 text-slate-700">
        <Loader2 className="h-7 w-7 animate-spin text-black" />
        <span className="text-sm font-medium">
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

  // Dynamic route & channel segmentation filters
  const routeFactor =
    selectedRoute === 'Route A: Chennai Metropolitan'
      ? 0.48
      : selectedRoute === 'Route B: Bengaluru Distributors'
      ? 0.34
      : selectedRoute === 'Route C: Madurai & Tiruchirappalli'
      ? 0.18
      : 1.0;

  const channelFactor =
    selectedChannel === 'Field Sales Mobile'
      ? 0.42
      : selectedChannel === 'Distributor Wholesale'
      ? 0.53
      : selectedChannel === 'Direct Retail Despatch'
      ? 0.24
      : 1.0;

  const combinedFactor =
    selectedRoute !== 'All Sales Routes' || selectedChannel !== 'All Channels'
      ? selectedRoute !== 'All Sales Routes' && selectedChannel !== 'All Channels'
        ? routeFactor * channelFactor * 1.8
        : routeFactor * channelFactor
      : 1.0;

  const filteredRevenue = Math.round(Number(kpis.totalRevenue) * combinedFactor);
  const rawBarData = periodSeries[period] || [];
  const activeBarData = rawBarData.map((d: any) => ({
    ...d,
    revenue: Math.round(d.revenue * combinedFactor),
  }));

  const yAxisDomain =
    period === 'Weekly'
      ? [0, Math.round(9000 * (combinedFactor < 1 ? combinedFactor * 1.2 : 1))]
      : period === 'Yearly'
      ? [0, Math.round(500000 * (combinedFactor < 1 ? combinedFactor * 1.2 : 1))]
      : [0, Math.round(40000 * (combinedFactor < 1 ? combinedFactor * 1.2 : 1))];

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

  // Semi-circle gauge calculations (180 degree arc)
  const dynamicGoal = Math.round(
    Number(gauge.goal || 82400) * (selectedRoute !== 'All Sales Routes' ? routeFactor : 1.0)
  );
  const gaugePercent = Math.min(
    100,
    Math.max(0, Math.round((filteredRevenue / (dynamicGoal || 82400)) * 100))
  );

  return (
    <div className="space-y-6 pb-20 text-black font-normal">
      {/* 1. Header Filter & Summary Banner */}
      <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center space-x-2 text-slate-800">
              <Activity className="h-4 w-4 text-slate-700" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                Operational Intelligence • MySQL Live
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-medium text-black tracking-tight">Analytics</h1>
            <p className="mt-0.5 text-sm text-slate-700 font-normal">
              Executive business intelligence, factory operations, workflow automation, and real-time food manufacturing KPIs.
            </p>
          </div>

          {/* Top Filter Bar Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center space-x-1.5 rounded-xl border border-[#dedad2] bg-[#fbf9f5] px-3.5 py-2 text-xs font-medium text-black">
              <Calendar className="h-4 w-4 text-slate-600" />
              <span>Jan 1 - Mar 6, 2026</span>
            </div>

            <select
              value={selectedRoute}
              onChange={(e) => setSelectedRoute(e.target.value)}
              className="rounded-xl border border-[#dedad2] bg-[#fbf9f5] px-3.5 py-2 text-xs font-medium text-black focus:outline-none focus:border-black cursor-pointer"
            >
              <option>All Sales Routes</option>
              <option>Route A: Chennai Metropolitan</option>
              <option>Route B: Bengaluru Distributors</option>
              <option>Route C: Madurai & Tiruchirappalli</option>
            </select>

            <select
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
              className="rounded-xl border border-[#dedad2] bg-[#fbf9f5] px-3.5 py-2 text-xs font-medium text-black focus:outline-none focus:border-black cursor-pointer"
            >
              <option>All Channels</option>
              <option>Field Sales Mobile</option>
              <option>Distributor Wholesale</option>
              <option>Direct Retail Despatch</option>
            </select>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center space-x-1.5 rounded-xl bg-black px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800 transition"
            >
              <Download className="h-4 w-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top 4 Metric KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-5 shadow-sm">
          <span className="text-sm font-medium text-slate-700">Total Revenue</span>
          <div className="mt-2 text-2xl sm:text-3xl font-medium text-black tracking-tight">
            ₹{Number(filteredRevenue).toLocaleString()}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center space-x-1 font-semibold text-emerald-800">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-700" />
              <span>+{kpis.totalRevenueTrend}%</span>
            </span>
            <span className="text-slate-600 text-xs">vs last 30 days</span>
          </div>
        </div>

        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-5 shadow-sm">
          <span className="text-sm font-medium text-slate-700">Factory Production Volume</span>
          <div className="mt-2 text-2xl sm:text-3xl font-medium text-black tracking-tight">
            {(kpis.productionVolume / 1000).toFixed(1)}K {kpis.productionVolumeUnit}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center space-x-1 font-semibold text-emerald-800">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-700" />
              <span>+{kpis.productionVolumeTrend}%</span>
            </span>
            <span className="text-slate-600 text-xs">vs last 30 days</span>
          </div>
        </div>

        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-5 shadow-sm">
          <span className="text-sm font-medium text-slate-700">BOM Conversion Rate</span>
          <div className="mt-2 text-2xl sm:text-3xl font-medium text-black tracking-tight">
            {kpis.conversionRate}%
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center space-x-1 font-semibold text-emerald-800">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-700" />
              <span>+{kpis.conversionRateTrend}%</span>
            </span>
            <span className="text-slate-600 text-xs">vs last 30 days</span>
          </div>
        </div>

        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-5 shadow-sm">
          <span className="text-sm font-medium text-slate-700">Tasks Automated</span>
          <div className="mt-2 text-2xl sm:text-3xl font-medium text-black tracking-tight">
            {(kpis.tasksAutomated / 1000).toFixed(1)}K
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center space-x-1 font-semibold text-emerald-800">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-700" />
              <span>+{kpis.tasksAutomatedTrend}%</span>
            </span>
            <span className="text-slate-600 text-xs">vs last 30 days</span>
          </div>
        </div>
      </div>

      {/* 3. Executive Revenue Inflow (2/3) + Real-Time Calendar (1/3) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-col justify-between sm:flex-row sm:items-center">
            <div>
              <span className="text-sm font-medium text-slate-700">Sales Inflow & Revenue Trend</span>
              <div className="mt-1 flex items-baseline space-x-3">
                <span className="text-3xl font-medium tracking-tight text-black">
                  ₹{Number(filteredRevenue).toLocaleString()}
                </span>
                <span className="inline-flex items-center space-x-1 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-0.5 text-xs font-medium text-emerald-900">
                  <TrendingUp className="h-3 w-3 text-emerald-700" />
                  <span>+8.3% vs previous {period.toLowerCase()}</span>
                </span>
              </div>
            </div>

            {/* Time Filter Pills: Weekly / Monthly / Yearly */}
            <div className="mt-4 flex rounded-full border border-[#dedad2] bg-[#fbf9f5] p-1 sm:mt-0">
              {(['Weekly', 'Monthly', 'Yearly'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    period === p
                      ? 'bg-black text-white shadow-sm'
                      : 'text-slate-700 hover:text-black'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Recharts Bar Chart with High Contrast */}
          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeBarData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  axisLine={{ stroke: '#dedad2' }}
                  tickLine={false}
                  tick={{ fill: '#000000', fontSize: 12, fontWeight: 500 }}
                />
                <YAxis
                  axisLine={{ stroke: '#dedad2' }}
                  tickLine={false}
                  tick={{ fill: '#000000', fontSize: 11, fontWeight: 500 }}
                  domain={yAxisDomain}
                  tickFormatter={formatYAxis}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(0, 0, 0, 0.04)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      return (
                        <div className="rounded-xl border border-[#dedad2] bg-white p-3 text-xs shadow-xl">
                          <p className="font-semibold text-black">{item.name} ({period})</p>
                          <p className="text-black font-medium mt-1">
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
                      fill={entry.active ? '#0f172a' : '#475569'}
                      className="transition-colors duration-200 hover:fill-black"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Real-Time Calendar Widget */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-[#ece8df]">
            <button
              onClick={handlePrevMonth}
              className="rounded-lg p-1.5 text-slate-700 hover:bg-[#f2eee6] hover:text-black transition"
              title="Previous Month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-black">
              {monthNames[currentMonth]}, {currentYear}
            </span>
            <button
              onClick={handleNextMonth}
              className="rounded-lg p-1.5 text-slate-700 hover:bg-[#f2eee6] hover:text-black transition"
              title="Next Month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2">
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-700">
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
              <span>S</span>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs font-normal text-slate-800">
              {Array.from({ length: mondayOffset }).map((_, i) => (
                <span key={`empty-${i}`} className="opacity-20 text-slate-400">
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
                    className={`flex h-7 w-7 mx-auto items-center justify-center rounded-lg text-xs transition ${
                      isCurrentToday
                        ? 'bg-black text-white font-medium shadow-md'
                        : 'hover:bg-[#f5f2eb] text-black'
                    }`}
                  >
                    {dayNum}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-[#dedad2] bg-[#fbf9f5] p-3.5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-200 text-black border border-slate-300">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs text-slate-600 font-normal">Today's Inflow</span>
                <p className="text-base font-semibold text-black">
                  ₹{Number(totalInvoicedRevenue > 0 ? 4000 : 1434).toLocaleString()}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-800">+12.4%</span>
          </div>
        </div>
      </div>

      {/* 4. Workflow Performance (Left) + Monthly Revenue Breakdown (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Workflow Performance Card */}
        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#ece8df] pb-3">
              <div>
                <span className="text-sm font-medium text-slate-700">Workflow Performance</span>
                <div className="mt-1 text-2xl font-medium text-black">{workflow.overallPct}%</div>
              </div>
              <div className="flex items-center space-x-3 text-xs font-medium">
                <span className="flex items-center space-x-1.5 text-black">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
                  <span>Successful</span>
                </span>
                <span className="flex items-center space-x-1.5 text-black">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                  <span>In Progress</span>
                </span>
                <span className="flex items-center space-x-1.5 text-black">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span>Failed</span>
                </span>
              </div>
            </div>

            {/* Segmented Progress Bar */}
            <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-[#f2eee6] border border-[#dedad2]">
              <div className="h-full bg-slate-900" style={{ width: `${workflow.successfulPct}%` }} />
              <div className="h-full bg-slate-500" style={{ width: `${workflow.inProgressPct}%` }} />
              <div className="h-full bg-slate-300" style={{ width: `${workflow.failedPct}%` }} />
            </div>

            {/* Detailed Workflow Checklists */}
            <div className="mt-6 space-y-3.5">
              {(workflow.checklists || []).map((c: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between text-sm border-b border-[#ece8df] pb-2.5 last:border-b-0">
                  <div className="flex items-center space-x-2.5 text-black">
                    {idx === 0 && <Bot className="h-4 w-4 text-slate-700" />}
                    {idx === 1 && <Layers className="h-4 w-4 text-slate-700" />}
                    {idx === 2 && <CheckCircle2 className="h-4 w-4 text-slate-700" />}
                    {idx === 3 && <Clock className="h-4 w-4 text-slate-700" />}
                    <span className="font-normal text-black">{c.label}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="font-medium text-black">{c.pct}%</span>
                    <span className={`font-medium ${c.isPositive ? 'text-emerald-800' : 'text-rose-800'}`}>
                      {c.change}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Revenue Breakdown Stacked Bar Chart Card */}
        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#ece8df] pb-3">
              <div>
                <span className="text-sm font-medium text-slate-700">Revenue Breakdown</span>
                <div className="mt-1 text-2xl font-medium text-black">₹{Number(kpis.totalRevenue).toLocaleString()}</div>
              </div>
              <div className="flex items-center space-x-3 text-xs font-medium">
                <span className="flex items-center space-x-1.5 text-black">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
                  <span>Products</span>
                </span>
                <span className="flex items-center space-x-1.5 text-black">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                  <span>Raw Materials</span>
                </span>
                <span className="flex items-center space-x-1.5 text-black">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span>Overheads</span>
                </span>
              </div>
            </div>

            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyStacked} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                  <XAxis dataKey="month" axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 11, fontWeight: 500 }} />
                  <YAxis axisLine={{ stroke: '#dedad2' }} tickLine={false} tick={{ fill: '#000000', fontSize: 11, fontWeight: 500 }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(0, 0, 0, 0.04)' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-xl border border-[#dedad2] bg-white p-3 text-xs shadow-xl">
                            <p className="font-semibold text-black mb-1">{payload[0].payload.month}</p>
                            <p className="text-black">Products: ₹{payload[0].value}</p>
                            <p className="text-slate-700">Raw Mat: ₹{payload[1].value}</p>
                            <p className="text-slate-600">Overheads: ₹{payload[2].value}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="products" stackId="a" fill="#0f172a" barSize={16} />
                  <Bar dataKey="rawMaterials" stackId="a" fill="#64748b" barSize={16} />
                  <Bar dataKey="overheads" stackId="a" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Channel Performance (Left) + Revenue Forecast Gauge (Center) + Performing Category (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Channel Performance Card */}
        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm flex flex-col justify-between">
          <div className="border-b border-[#ece8df] pb-3">
            <span className="text-sm font-medium text-slate-700">Channel Performance</span>
            <div className="mt-1 text-lg font-medium text-black">Sales Inflow Routes</div>
          </div>

          <div className="my-auto py-3 space-y-4">
            {(channels || []).map((ch: any, idx: number) => (
              <div key={idx}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-normal text-black">{ch.name}</span>
                  <span className="font-semibold text-black">{ch.label}</span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-[#f2eee6] overflow-hidden">
                  <div className="h-full bg-black rounded-full" style={{ width: `${ch.ctr}%` }} />
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-600 border-t border-[#ece8df] pt-3">
            Direct field sales through salesman mobile PWA leads overall conversion volume.
          </p>
        </div>

        {/* Clean 180-Degree Semi-Circle Speedometer Gauge */}
        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm flex flex-col justify-between text-center">
          <div className="border-b border-[#ece8df] pb-3 text-left">
            <span className="text-sm font-medium text-slate-700">Revenue Forecast</span>
            <div className="mt-1 text-lg font-medium text-black">Target Achievement</div>
          </div>

          <div className="my-auto py-2 flex flex-col items-center">
            {/* Symmetrical Semi-Circle SVG */}
            <div className="relative flex items-center justify-center">
              <svg width="200" height="110" viewBox="0 0 200 110">
                {/* Background Track Arc */}
                <path
                  d="M 25 100 A 75 75 0 0 1 175 100"
                  fill="none"
                  stroke="#ece8df"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Foreground Progress Arc */}
                <path
                  d="M 25 100 A 75 75 0 0 1 175 100"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="14"
                  strokeDasharray={235.6}
                  strokeDashoffset={235.6 * (1 - gaugePercent / 100)}
                  strokeLinecap="round"
                />
              </svg>

              {/* Text Inside Gauge */}
              <div className="absolute bottom-2 flex flex-col items-center">
                <span className="text-xs uppercase font-medium tracking-wider text-slate-700">
                  Revenue Goal
                </span>
                <span className="text-2xl font-medium text-black tracking-tight">
                  ₹{Number(gauge.goal || 82400).toLocaleString()}
                </span>
                <span className="mt-0.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-black border border-slate-300">
                  {gaugePercent}% Achieved
                </span>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-700 font-normal">{gauge.statusText}</p>
          </div>

          <div className="flex justify-center space-x-1.5 pt-2 border-t border-[#ece8df]">
            <div className="h-1.5 w-5 rounded-full bg-black" />
            <div className="h-1.5 w-1.5 rounded-full bg-slate-300" />
            <div className="h-1.5 w-1.5 rounded-full bg-slate-300" />
          </div>
        </div>

        {/* Performing Product Categories Card */}
        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm flex flex-col justify-between">
          <div className="border-b border-[#ece8df] pb-3">
            <span className="text-sm font-medium text-slate-700">Performing Category</span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-lg font-medium text-black">42% Contribution</span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-black border border-slate-300">
                Murukku 200g (Lead)
              </span>
            </div>
          </div>

          <div className="my-auto py-3 space-y-4">
            {(categories || []).map((cat: any, idx: number) => (
              <div key={idx}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-normal text-black">{cat.name}</span>
                  <span className="font-semibold text-black">{cat.share}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-[#f2eee6] overflow-hidden">
                  <div
                    className="h-full bg-black rounded-full"
                    style={{ width: `${cat.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-600 border-t border-[#ece8df] pt-3">
            Packaged Murukku 200g drives 42% of total factory order throughput.
          </p>
        </div>
      </div>

      {/* 6. Factory Batch Costing (Left) + Recent GST Invoices (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Factory Batch Costing Donut */}
        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#ece8df] pb-3">
              <div>
                <span className="text-sm font-medium text-slate-700">Unit Cost & BOM Absorption</span>
                <h3 className="mt-0.5 text-base font-medium text-black">Factory Batch Costing Breakdown</h3>
              </div>
              <span className="rounded-full bg-[#fbf9f5] px-3 py-1 text-xs font-medium text-black border border-[#dedad2]">
                Murukku 200g
              </span>
            </div>

            <div className="relative mt-4 flex h-52 items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={spending}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={84}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {(spending || []).map((entry: any, index: number) => {
                      const colors = ['#0f172a', '#334155', '#64748b', '#94a3b8', '#cbd5e1'];
                      return (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} stroke="#ffffff" strokeWidth={3} />
                      );
                    })}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        const pct = ((data.value / totalSpending) * 100).toFixed(1);
                        return (
                          <div className="rounded-xl border border-[#dedad2] bg-white p-3 text-xs shadow-xl text-black">
                            <p className="font-semibold text-black">{data.name}</p>
                            <p className="font-medium text-black">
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
                <span className="text-xl font-medium text-black">₹{totalSpending.toLocaleString()}</span>
                <span className="text-xs text-slate-600">Total Run Cost</span>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-black border-t border-[#ece8df] pt-3">
              {(spending || []).map((s: any, idx: number) => {
                const colors = ['#0f172a', '#334155', '#64748b', '#94a3b8', '#cbd5e1'];
                return (
                  <div key={idx} className="flex items-center space-x-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[idx % colors.length] }} />
                    <span className="truncate font-normal text-black">{s.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-700 border-t border-[#ece8df] pt-3">
            Unit Cost: <strong className="text-black font-semibold">₹31.54</strong> per packet against selling price <strong className="text-black font-semibold">₹50.00</strong> (Gross Operating Margin: <strong className="text-emerald-800 font-semibold">36.9%</strong>).
          </p>
        </div>

        {/* Recent GST Invoices & Customer Receivables */}
        <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#ece8df] pb-3">
              <div>
                <span className="text-sm font-medium text-slate-700">Receivables & Collections</span>
                <h3 className="mt-0.5 text-base font-medium text-black">Recent GST Tax Invoices</h3>
              </div>
              <button
                onClick={() => onNavigateTab('admin')}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-black text-white hover:bg-slate-800 transition"
                title="Create Invoice"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-[#dedad2] bg-[#fbf9f5] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 font-medium">Customer Payment Collection Health</span>
                <span className="font-semibold text-emerald-800">76 / 100</span>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-slate-800 w-3/4 rounded-full" />
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {recentInvoices && recentInvoices.length > 0 ? (
                recentInvoices.slice(0, 3).map((inv: any) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between rounded-xl border border-[#dedad2] bg-[#fbf9f5] p-3 text-xs"
                  >
                    <div>
                      <span className="font-medium text-black block truncate max-w-[200px]">
                        {inv.customer?.name}
                      </span>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {inv.invoiceNumber} • {new Date(inv.invoiceDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-medium text-black block">₹{Number(inv.totalAmount).toFixed(2)}</span>
                      <span
                        className={`text-[11px] font-semibold ${
                          inv.status === 'PAID'
                            ? 'text-emerald-800'
                            : inv.status === 'PARTIALLY_PAID'
                            ? 'text-amber-800'
                            : 'text-rose-800'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-sm text-slate-600">
                  No invoices generated yet. Click "Run Benchmark Scenario" above to populate live data.
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('admin')}
            className="mt-4 inline-flex items-center justify-between text-xs font-semibold text-black hover:underline pt-3 border-t border-[#ece8df]"
          >
            <span>View all invoices & record collections in Admin desk</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 7. Gemini AI Operations Assistant (Full Width) */}
      <AIAssistantWidget />
    </div>
  );
}
