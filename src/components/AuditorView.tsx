'use client';

import React, { useState, useEffect } from 'react';
import { Download, ShieldCheck, Database, TrendingDown, Clock, Search } from 'lucide-react';

export default function AuditorView() {
  const [activeTab, setActiveTab] = useState<'sales' | 'gstr1' | 'stock' | 'variance' | 'receivables'>('sales');
  const [salesData, setSalesData] = useState<any>(null);
  const [gstr1Data, setGstr1Data] = useState<any[]>([]);
  const [stockData, setStockData] = useState<any>(null);
  const [varianceData, setVarianceData] = useState<any[]>([]);
  const [receivablesData, setReceivablesData] = useState<any[]>([]);
  const [stockoutData, setStockoutData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchReportData();
  }, [activeTab]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'sales') {
        const res = await fetch('/api/reports?type=sales');
        setSalesData(await res.json());
      } else if (activeTab === 'gstr1') {
        const res = await fetch('/api/reports?type=gstr1');
        setGstr1Data(await res.json());
      } else if (activeTab === 'stock') {
        const [sRes, soRes] = await Promise.all([
          fetch('/api/reports?type=stock'),
          fetch('/api/ml/predict?type=stockout'),
        ]);
        setStockData(await sRes.json());
        setStockoutData(await soRes.json());
      } else if (activeTab === 'variance') {
        const res = await fetch('/api/reports?type=variance');
        setVarianceData(await res.json());
      } else if (activeTab === 'receivables') {
        const res = await fetch('/api/reports?type=receivables');
        setReceivablesData(await res.json());
      }
    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTallyXML = () => {
    window.open('/api/reports?type=tally-xml', '_blank');
  };

  const exportTableToCSV = (filename: string, rows: any[]) => {
    if (!rows || rows.length === 0) return;
    const keys = Object.keys(rows[0]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [keys.join(','), ...rows.map((r) => keys.map((k) => `"${r[k] || ''}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-20 text-slate-100">
      {/* Top Banner (Dark Theme) */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Read-Only Financial & Audit Workspace
            </span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-white">Monthly Auditor & GST Reports</h2>
          <p className="text-xs text-slate-400">
            Export-ready registers, GSTR-1 outward supplies, immutable stock ledger, and Tally ERP sync.
          </p>
        </div>

        {/* Feature 2: Tally-Compatible XML Export */}
        <div className="mt-4 flex flex-wrap gap-2 sm:mt-0">
          <button
            onClick={handleDownloadTallyXML}
            className="inline-flex items-center space-x-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-emerald-500"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Tally XML (Vouchers)</span>
          </button>
        </div>
      </div>

      {/* Report Tabs (Dark Theme) */}
      <div className="flex border-b border-[#222733] bg-[#12151b] px-4 rounded-2xl shadow-xl overflow-x-auto">
        {[
          { key: 'sales', label: 'Sales Register' },
          { key: 'gstr1', label: 'GSTR-1 Outward Summary' },
          { key: 'stock', label: 'Stock Summary & Ledger' },
          { key: 'variance', label: 'Production Variance Report' },
          { key: 'receivables', label: 'Receivables & Ageing' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`border-b-2 py-3 px-4 text-xs font-semibold whitespace-nowrap transition ${
              activeTab === tab.key
                ? 'border-indigo-500 text-white font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content as Excel-Style Sheets */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        {loading ? (
          <div className="py-12 text-center text-xs font-semibold text-slate-400">
            Loading audit records from database...
          </div>
        ) : (
          <>
            {/* 1. Sales Register */}
            {activeTab === 'sales' && salesData && (
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#222733]">
                  <h3 className="text-sm font-bold text-white">
                    Sales Register (GST Outward Supplies Table)
                  </h3>
                  <button
                    onClick={() =>
                      exportTableToCSV(
                        'Sales_Register',
                        salesData.invoices.map((inv: any) => ({
                          InvoiceNo: inv.invoiceNumber,
                          Customer: inv.customer.name,
                          Date: inv.invoiceDate,
                          Taxable: inv.taxableValue,
                          CGST: inv.cgstAmount,
                          SGST: inv.sgstAmount,
                          IGST: inv.igstAmount,
                          Total: inv.totalAmount,
                        }))
                      )
                    }
                    className="inline-flex items-center space-x-1.5 rounded-lg border border-[#2b3240] bg-[#181c24] px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-[#232834]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download CSV Sheet</span>
                  </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#222733] text-slate-400">
                        <th className="py-2.5 px-3">Invoice #</th>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Customer & GSTIN</th>
                        <th className="py-2.5 px-3">Place of Supply</th>
                        <th className="py-2.5 px-3 text-right">Taxable Value</th>
                        <th className="py-2.5 px-3 text-right">CGST</th>
                        <th className="py-2.5 px-3 text-right">SGST</th>
                        <th className="py-2.5 px-3 text-right">IGST</th>
                        <th className="py-2.5 px-3 text-right">Invoice Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222733]">
                      {salesData.invoices.map((inv: any) => (
                        <tr key={inv.id} className="hover:bg-[#181c24]/50 transition">
                          <td className="py-3 px-3 font-semibold text-white">{inv.invoiceNumber}</td>
                          <td className="py-3 px-3 text-slate-400">
                            {new Date(inv.invoiceDate).toLocaleDateString('en-IN')}
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-semibold text-white">{inv.customer.name}</span>
                            <p className="text-[10px] text-slate-500">{inv.customer.gstin || 'Unregistered'}</p>
                          </td>
                          <td className="py-3 px-3 text-slate-300">{inv.placeOfSupply}</td>
                          <td className="py-3 px-3 text-right text-slate-200">₹{inv.taxableValue.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-400">₹{inv.cgstAmount.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-400">₹{inv.sgstAmount.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-400">₹{inv.igstAmount.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right font-bold text-emerald-400">
                            ₹{inv.totalAmount.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-[#222733] font-bold text-white">
                        <td colSpan={4} className="py-3 px-3">
                          Total Register Summary:
                        </td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalTaxable.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalCgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalSgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalIgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right text-emerald-400">
                          ₹{salesData.summary.grandTotal.toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {/* 2. GSTR-1 Outward Summary */}
            {activeTab === 'gstr1' && (
              <div>
                <h3 className="text-sm font-bold text-white pb-4 border-b border-[#222733]">
                  GSTR-1 Table 4A: B2B Taxable Outward Supplies
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#222733] text-slate-400">
                        <th className="py-2.5 px-3">Receiver GSTIN</th>
                        <th className="py-2.5 px-3">Customer Name</th>
                        <th className="py-2.5 px-3">Invoice No</th>
                        <th className="py-2.5 px-3">Invoice Date</th>
                        <th className="py-2.5 px-3 text-right">Invoice Value</th>
                        <th className="py-2.5 px-3">POS</th>
                        <th className="py-2.5 px-3 text-right">Rate</th>
                        <th className="py-2.5 px-3 text-right">Taxable</th>
                        <th className="py-2.5 px-3 text-right">Central Tax</th>
                        <th className="py-2.5 px-3 text-right">State Tax</th>
                        <th className="py-2.5 px-3 text-right">Integrated Tax</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222733]">
                      {gstr1Data.map((row, idx) => (
                        <tr key={idx} className="hover:bg-[#181c24]/50 transition">
                          <td className="py-3 px-3 font-mono text-slate-300">{row.gstin}</td>
                          <td className="py-3 px-3 text-white font-medium">{row.customerName}</td>
                          <td className="py-3 px-3 font-semibold text-white">{row.invoiceNumber}</td>
                          <td className="py-3 px-3 text-slate-400">{row.invoiceDate}</td>
                          <td className="py-3 px-3 text-right font-bold text-emerald-400">
                            ₹{row.invoiceValue.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-slate-300">{row.placeOfSupply}</td>
                          <td className="py-3 px-3 text-right text-slate-400">{row.ratePct}%</td>
                          <td className="py-3 px-3 text-right text-slate-200">₹{row.taxableValue.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-400">₹{row.cgst.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-400">₹{row.sgst.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-400">₹{row.igst.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. Stock Summary & Immutable Ledger */}
            {activeTab === 'stock' && stockData && (
              <div className="space-y-8">
                {/* Current Balances with Integrated ML Runout Prediction */}
                <div>
                  <h3 className="text-sm font-bold text-white pb-3 border-b border-[#222733]">
                    Current Inventory Balances & ML Days-to-Stockout Predictor
                  </h3>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#222733] text-slate-400">
                          <th className="py-2.5 px-3">Item Code</th>
                          <th className="py-2.5 px-3">Name</th>
                          <th className="py-2.5 px-3">Type</th>
                          <th className="py-2.5 px-3 text-right">Current Stock</th>
                          <th className="py-2.5 px-3 text-right">Valuation Rate</th>
                          <th className="py-2.5 px-3 text-right">Total Stock Value</th>
                          <th className="py-2.5 px-3 text-center">ML Days-to-Stockout</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#222733]">
                        {stockData.summary.map((it: any) => {
                          const pred = stockoutData.find((so: any) => so.itemId === it.id);
                          return (
                            <tr key={it.id} className="hover:bg-[#181c24]/50 transition">
                              <td className="py-3 px-3 font-mono text-slate-400">{it.code}</td>
                              <td className="py-3 px-3 font-semibold text-white">{it.name}</td>
                              <td className="py-3 px-3 text-slate-400">{it.type}</td>
                              <td className="py-3 px-3 text-right font-bold text-white">
                                {it.currentStock} {it.unit}
                              </td>
                              <td className="py-3 px-3 text-right text-slate-300">₹{it.costPrice.toFixed(2)}</td>
                              <td className="py-3 px-3 text-right font-bold text-emerald-400">
                                ₹{it.stockValue.toFixed(2)}
                              </td>
                              <td className="py-3 px-3 text-center">
                                {pred ? (
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                                      pred.urgency === 'CRITICAL'
                                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                                        : pred.urgency === 'WARNING'
                                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                        : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                    }`}
                                  >
                                    {pred.daysToStockout} Days Left
                                  </span>
                                ) : (
                                  <span className="text-slate-500">Calculating...</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Immutable Ledger Drilldown */}
                <div>
                  <h3 className="text-sm font-bold text-white pb-3 border-b border-[#222733]">
                    Immutable Stock Movement Ledger (Audit Trail of Every Event)
                  </h3>
                  <div className="mt-4 overflow-x-auto max-h-80">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-[#181c24] border-b border-[#222733] text-slate-400">
                        <tr>
                          <th className="py-2.5 px-3">Timestamp</th>
                          <th className="py-2.5 px-3">Item Name</th>
                          <th className="py-2.5 px-3">Batch Number (FEFO)</th>
                          <th className="py-2.5 px-3">Movement Type</th>
                          <th className="py-2.5 px-3 text-right">Change Quantity</th>
                          <th className="py-2.5 px-3 text-right">Balance After</th>
                          <th className="py-2.5 px-3">Source Document Reference</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#222733]">
                        {stockData.ledger.map((mov: any) => (
                          <tr key={mov.id} className="hover:bg-[#181c24]/50 transition">
                            <td className="py-2.5 px-3 text-slate-400">
                              {new Date(mov.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </td>
                            <td className="py-2.5 px-3 font-medium text-white">{mov.item.name}</td>
                            <td className="py-2.5 px-3 font-mono text-slate-400 text-[11px]">
                              {mov.batchNumber || '-'}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="rounded bg-[#181c24] px-2 py-0.5 text-[10px] font-bold text-slate-300 border border-[#2b3240]">
                                {mov.movementType}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold">
                              <span className={mov.quantity > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                                {mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity} {mov.unit}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold text-white">
                              {mov.balanceAfter} {mov.unit}
                            </td>
                            <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">
                              {mov.referenceType}: {mov.referenceId || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Production Variance Report */}
            {activeTab === 'variance' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white pb-3 border-b border-[#222733]">
                  Production Variance & Batch Execution Sheet
                </h3>
                {varianceData.map((run) => (
                  <div key={run.id} className="rounded-2xl border border-[#222733] bg-[#181c24] p-4 text-xs">
                    <div className="flex justify-between border-b border-[#222733] pb-2">
                      <div>
                        <span className="font-bold text-white text-sm">{run.runNumber}</span>
                        <span className="ml-2 font-mono text-slate-400">Batch: {run.batchNumber}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Yield: </span>
                        <span className={`font-bold ${run.isYieldFlagged ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {run.actualOutputQty} pkts (Variance: {run.yieldVariancePct}%)
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-slate-400 border-b border-[#222733]">
                            <th className="py-1">Raw Ingredient</th>
                            <th className="py-1 text-right">Standard BOM</th>
                            <th className="py-1 text-right">Actual Issued</th>
                            <th className="py-1 text-right">Consumption Variance %</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#222733]">
                          {run.actualItems.map((act: any) => (
                            <tr key={act.id}>
                              <td className="py-1.5 font-medium text-white">{act.rawItem.name}</td>
                              <td className="py-1.5 text-right text-slate-400">
                                {act.standardQty} {act.unit}
                              </td>
                              <td className="py-1.5 text-right font-bold text-white">
                                {act.actualQty} {act.unit}
                              </td>
                              <td className="py-1.5 text-right font-bold">
                                <span className={act.isConsumptionFlagged ? 'text-rose-400' : 'text-slate-300'}>
                                  {act.variancePct > 0 ? `+${act.variancePct}%` : `${act.variancePct}%`}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 5. Receivables Ageing */}
            {activeTab === 'receivables' && (
              <div>
                <h3 className="text-sm font-bold text-white pb-4 border-b border-[#222733]">
                  Accounts Receivable & Customer Ageing Breakdown
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#222733] text-slate-400">
                        <th className="py-2.5 px-3">Customer Name</th>
                        <th className="py-2.5 px-3">State / Region</th>
                        <th className="py-2.5 px-3 text-right">0 - 30 Days</th>
                        <th className="py-2.5 px-3 text-right">31 - 60 Days</th>
                        <th className="py-2.5 px-3 text-right">60+ Days</th>
                        <th className="py-2.5 px-3 text-right">Total Outstanding</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222733]">
                      {receivablesData.map((c) => (
                        <tr key={c.customerId} className="hover:bg-[#181c24]/50 transition">
                          <td className="py-3 px-3 font-semibold text-white">{c.customerName}</td>
                          <td className="py-3 px-3 text-slate-400">{c.stateName}</td>
                          <td className="py-3 px-3 text-right text-slate-300">₹{c.bucket0to30.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-400">₹{c.bucket31to60.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-400">₹{c.bucket60Plus.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right font-bold text-rose-400">
                            ₹{c.totalDue.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
