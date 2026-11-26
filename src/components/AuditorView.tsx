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
    <div className="space-y-6 pb-20 text-black">
      {/* Top Banner (Warm White Theme) */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Read-Only Financial & Audit Workspace
            </span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-black">Monthly Auditor & GST Reports</h2>
          <p className="mt-1 text-sm font-normal text-slate-600">
            Export-ready registers, GSTR-1 outward supplies, immutable stock ledger, and Tally ERP sync.
          </p>
        </div>

        {/* Feature 2: Tally-Compatible XML Export */}
        <div className="mt-4 flex flex-wrap gap-2 sm:mt-0">
          <button
            onClick={handleDownloadTallyXML}
            className="inline-flex items-center space-x-2 rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white shadow hover:bg-slate-800 transition"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Tally XML (Vouchers)</span>
          </button>
        </div>
      </div>

      {/* Report Tabs (Warm White Theme) */}
      <div className="flex border-b border-[#dedad2] bg-white px-4 rounded-2xl shadow-sm overflow-x-auto">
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
                ? 'border-black text-black font-bold'
                : 'border-transparent text-slate-600 hover:text-black'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content as Excel-Style Sheets */}
      <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm">
        {loading ? (
          <div className="py-12 text-center text-xs font-semibold text-slate-500">
            Loading audit records from database...
          </div>
        ) : (
          <>
            {/* 1. Sales Register */}
            {activeTab === 'sales' && salesData && (
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#dedad2]">
                  <h3 className="text-base font-bold text-black">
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
                    className="inline-flex items-center space-x-1.5 rounded-lg border border-[#dedad2] bg-[#faf8f5] px-3 py-1.5 text-xs font-medium text-black hover:bg-[#f0ede6] transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download CSV Sheet</span>
                  </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#dedad2] text-slate-600 bg-[#faf8f5]">
                        <th className="py-3 px-3 font-semibold text-black">Invoice #</th>
                        <th className="py-3 px-3 font-semibold text-black">Date</th>
                        <th className="py-3 px-3 font-semibold text-black">Customer & GSTIN</th>
                        <th className="py-3 px-3 font-semibold text-black">Place of Supply</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">Taxable Value</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">CGST</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">SGST</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">IGST</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">Invoice Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#dedad2]">
                      {salesData.invoices.map((inv: any) => (
                        <tr key={inv.id} className="hover:bg-[#faf8f5] transition">
                          <td className="py-3 px-3 font-semibold text-black">{inv.invoiceNumber}</td>
                          <td className="py-3 px-3 text-slate-600 font-normal">
                            {new Date(inv.invoiceDate).toLocaleDateString('en-IN')}
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-semibold text-black">{inv.customer.name}</span>
                            <p className="text-xs text-slate-500 font-normal">{inv.customer.gstin || 'Unregistered'}</p>
                          </td>
                          <td className="py-3 px-3 text-slate-700 font-normal">{inv.placeOfSupply}</td>
                          <td className="py-3 px-3 text-right text-slate-800">₹{inv.taxableValue.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{inv.cgstAmount.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{inv.sgstAmount.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{inv.igstAmount.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right font-bold text-black">
                            ₹{inv.totalAmount.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-[#dedad2] font-bold text-black bg-[#faf8f5]">
                        <td colSpan={4} className="py-3 px-3">
                          Total Register Summary:
                        </td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalTaxable.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalCgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalSgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalIgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right text-black font-extrabold">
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
                <h3 className="text-base font-bold text-black pb-4 border-b border-[#dedad2]">
                  GSTR-1 Table 4A: B2B Taxable Outward Supplies
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#dedad2] text-slate-600 bg-[#faf8f5]">
                        <th className="py-3 px-3 font-semibold text-black">Receiver GSTIN</th>
                        <th className="py-3 px-3 font-semibold text-black">Customer Name</th>
                        <th className="py-3 px-3 font-semibold text-black">Invoice No</th>
                        <th className="py-3 px-3 font-semibold text-black">Invoice Date</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">Invoice Value</th>
                        <th className="py-3 px-3 font-semibold text-black">POS</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">Rate</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">Taxable</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">Central Tax</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">State Tax</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">Integrated Tax</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#dedad2]">
                      {gstr1Data.map((row, idx) => (
                        <tr key={idx} className="hover:bg-[#faf8f5] transition">
                          <td className="py-3 px-3 font-mono text-slate-700 text-xs">{row.gstin}</td>
                          <td className="py-3 px-3 text-black font-medium">{row.customerName}</td>
                          <td className="py-3 px-3 font-semibold text-black">{row.invoiceNumber}</td>
                          <td className="py-3 px-3 text-slate-600 font-normal">{row.invoiceDate}</td>
                          <td className="py-3 px-3 text-right font-bold text-black">
                            ₹{row.invoiceValue.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-slate-700 font-normal">{row.placeOfSupply}</td>
                          <td className="py-3 px-3 text-right text-slate-700">{row.ratePct}%</td>
                          <td className="py-3 px-3 text-right text-slate-800">₹{row.taxableValue.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{row.cgst.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{row.sgst.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{row.igst.toFixed(2)}</td>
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
                  <h3 className="text-base font-bold text-black pb-3 border-b border-[#dedad2]">
                    Current Inventory Balances & ML Days-to-Stockout Predictor
                  </h3>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#dedad2] text-slate-600 bg-[#faf8f5]">
                          <th className="py-3 px-3 font-semibold text-black">Item Code</th>
                          <th className="py-3 px-3 font-semibold text-black">Name</th>
                          <th className="py-3 px-3 font-semibold text-black">Type</th>
                          <th className="py-3 px-3 text-right font-semibold text-black">Current Stock</th>
                          <th className="py-3 px-3 text-right font-semibold text-black">Valuation Rate</th>
                          <th className="py-3 px-3 text-right font-semibold text-black">Total Stock Value</th>
                          <th className="py-3 px-3 text-center font-semibold text-black">ML Days-to-Stockout</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#dedad2]">
                        {stockData.summary.map((it: any) => {
                          const pred = stockoutData.find((so: any) => so.itemId === it.id);
                          return (
                            <tr key={it.id} className="hover:bg-[#faf8f5] transition">
                              <td className="py-3 px-3 font-mono text-slate-600 text-xs">{it.code}</td>
                              <td className="py-3 px-3 font-semibold text-black">{it.name}</td>
                              <td className="py-3 px-3 text-slate-600 font-normal">{it.type}</td>
                              <td className="py-3 px-3 text-right font-bold text-black">
                                {it.currentStock} {it.unit}
                              </td>
                              <td className="py-3 px-3 text-right text-slate-700">₹{it.costPrice.toFixed(2)}</td>
                              <td className="py-3 px-3 text-right font-bold text-black">
                                ₹{it.stockValue.toFixed(2)}
                              </td>
                              <td className="py-3 px-3 text-center">
                                {pred ? (
                                  <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold border ${
                                      pred.urgency === 'CRITICAL'
                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                        : pred.urgency === 'WARNING'
                                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    }`}
                                  >
                                    {pred.daysToStockout} Days Left
                                  </span>
                                ) : (
                                  <span className="text-slate-500 text-xs">Calculating...</span>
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
                  <h3 className="text-base font-bold text-black pb-3 border-b border-[#dedad2]">
                    Immutable Stock Movement Ledger (Audit Trail of Every Event)
                  </h3>
                  <div className="mt-4 overflow-x-auto max-h-80">
                    <table className="w-full text-left text-sm">
                      <thead className="sticky top-0 bg-[#faf8f5] border-b border-[#dedad2] text-slate-600">
                        <tr>
                          <th className="py-3 px-3 font-semibold text-black">Timestamp</th>
                          <th className="py-3 px-3 font-semibold text-black">Item Name</th>
                          <th className="py-3 px-3 font-semibold text-black">Batch Number (FEFO)</th>
                          <th className="py-3 px-3 font-semibold text-black">Movement Type</th>
                          <th className="py-3 px-3 text-right font-semibold text-black">Change Quantity</th>
                          <th className="py-3 px-3 text-right font-semibold text-black">Balance After</th>
                          <th className="py-3 px-3 font-semibold text-black">Source Document Reference</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#dedad2]">
                        {stockData.ledger.map((mov: any) => (
                          <tr key={mov.id} className="hover:bg-[#faf8f5] transition">
                            <td className="py-2.5 px-3 text-slate-600 text-xs">
                              {new Date(mov.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </td>
                            <td className="py-2.5 px-3 font-medium text-black">{mov.item.name}</td>
                            <td className="py-2.5 px-3 font-mono text-slate-600 text-xs">
                              {mov.batchNumber || '-'}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="rounded bg-[#faf8f5] px-2 py-0.5 text-xs font-semibold text-black border border-[#dedad2]">
                                {mov.movementType}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold">
                              <span className={mov.quantity > 0 ? 'text-emerald-700' : 'text-rose-700'}>
                                {mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity} {mov.unit}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold text-black">
                              {mov.balanceAfter} {mov.unit}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 font-mono text-xs">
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
                <h3 className="text-base font-bold text-black pb-3 border-b border-[#dedad2]">
                  Production Variance & Batch Execution Sheet
                </h3>
                {varianceData.map((run) => (
                  <div key={run.id} className="rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4 text-sm">
                    <div className="flex justify-between border-b border-[#dedad2] pb-2">
                      <div>
                        <span className="font-bold text-black text-sm">{run.runNumber}</span>
                        <span className="ml-2 font-mono text-slate-600 text-xs">Batch: {run.batchNumber}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 text-xs">Yield: </span>
                        <span className={`font-bold ${run.isYieldFlagged ? 'text-rose-700' : 'text-emerald-700'}`}>
                          {run.actualOutputQty} pkts (Variance: {run.yieldVariancePct}%)
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="text-slate-600 border-b border-[#dedad2]">
                            <th className="py-2 font-semibold text-black">Raw Ingredient</th>
                            <th className="py-2 text-right font-semibold text-black">Standard BOM</th>
                            <th className="py-2 text-right font-semibold text-black">Actual Issued</th>
                            <th className="py-2 text-right font-semibold text-black">Consumption Variance %</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#dedad2]">
                          {run.actualItems.map((act: any) => (
                            <tr key={act.id}>
                              <td className="py-2 font-medium text-black">{act.rawItem.name}</td>
                              <td className="py-2 text-right text-slate-600">
                                {act.standardQty} {act.unit}
                              </td>
                              <td className="py-2 text-right font-bold text-black">
                                {act.actualQty} {act.unit}
                              </td>
                              <td className="py-2 text-right font-semibold">
                                <span className={act.isConsumptionFlagged ? 'text-rose-700' : 'text-slate-800'}>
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
                <h3 className="text-base font-bold text-black pb-4 border-b border-[#dedad2]">
                  Accounts Receivable & Customer Ageing Breakdown
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#dedad2] text-slate-600 bg-[#faf8f5]">
                        <th className="py-3 px-3 font-semibold text-black">Customer Name</th>
                        <th className="py-3 px-3 font-semibold text-black">State / Region</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">0 - 30 Days</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">31 - 60 Days</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">60+ Days</th>
                        <th className="py-3 px-3 text-right font-semibold text-black">Total Outstanding</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#dedad2]">
                      {receivablesData.map((c) => (
                        <tr key={c.customerId} className="hover:bg-[#faf8f5] transition">
                          <td className="py-3 px-3 font-semibold text-black">{c.customerName}</td>
                          <td className="py-3 px-3 text-slate-600 font-normal">{c.stateName}</td>
                          <td className="py-3 px-3 text-right text-slate-800">₹{c.bucket0to30.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{c.bucket31to60.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{c.bucket60Plus.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right font-bold text-rose-700">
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
