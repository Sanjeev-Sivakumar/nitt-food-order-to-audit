'use client';

import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Download, ShieldCheck, Database, TrendingDown, Clock, Search } from 'lucide-react';

export default function AuditorView() {
  const [activeTab, setActiveTab] = useState<'sales' | 'gstr1' | 'stock' | 'variance' | 'receivables'>('sales');
  const [salesData, setSalesData] = useState<any>(null);
  const [gstr1Data, setGstr1Data] = useState<any[]>([]);
  const [stockData, setStockData] = useState<any>(null);
  const [varianceData, setVarianceData] = useState<any[]>([]);
  const [receivablesData, setReceivablesData] = useState<any[]>([]);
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
        const res = await fetch('/api/reports?type=stock');
        setStockData(await res.json());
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
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Auditor Header */}
      <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-r from-slate-800 to-slate-900 p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Read-Only Financial & Audit Workspace
            </span>
          </div>
          <h2 className="text-2xl font-black">Monthly Auditor & GST Reports</h2>
          <p className="mt-1 text-xs text-slate-400">
            Export-ready registers, GSTR-1 outward supplies, immutable stock ledger, and Tally ERP sync.
          </p>
        </div>

        {/* Feature 2: Tally-Compatible XML Export */}
        <div className="mt-4 flex flex-wrap gap-2 sm:mt-0">
          <button
            onClick={handleDownloadTallyXML}
            className="inline-flex items-center space-x-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-emerald-700 active:scale-95"
          >
            <Download className="h-4 w-4" />
            <span>Export Tally XML (Vouchers)</span>
          </button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-4 rounded-xl shadow-sm">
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
            className={`border-b-2 py-3 px-4 text-xs font-bold transition ${
              activeTab === tab.key
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {loading ? (
          <div className="py-12 text-center text-sm font-semibold text-slate-500">
            Loading audit records...
          </div>
        ) : (
          <>
            {/* 1. Sales Register */}
            {activeTab === 'sales' && salesData && (
              <div>
                <div className="flex items-center justify-between pb-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Sales Register (GST Outward Supplies)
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
                    className="inline-flex items-center space-x-1 rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download CSV</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b bg-slate-100 font-bold text-slate-700">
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
                    <tbody className="divide-y divide-slate-200">
                      {salesData.invoices.map((inv: any) => (
                        <tr key={inv.id} className="hover:bg-slate-50">
                          <td className="py-3 px-3 font-bold text-slate-900">{inv.invoiceNumber}</td>
                          <td className="py-3 px-3 text-slate-500">
                            {new Date(inv.invoiceDate).toLocaleDateString('en-IN')}
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-semibold text-slate-800">{inv.customer.name}</span>
                            <p className="text-[10px] text-slate-400">{inv.customer.gstin || 'Unregistered'}</p>
                          </td>
                          <td className="py-3 px-3 text-slate-600">{inv.placeOfSupply}</td>
                          <td className="py-3 px-3 text-right font-medium">₹{inv.taxableValue.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{inv.cgstAmount.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{inv.sgstAmount.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{inv.igstAmount.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right font-black text-slate-900">
                            ₹{inv.totalAmount.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-slate-300 bg-slate-100 font-black text-slate-900">
                        <td colSpan={4} className="py-3 px-3">
                          Total Summary:
                        </td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalTaxable.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalCgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalSgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{salesData.summary.totalIgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right text-emerald-800">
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
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 pb-4">
                  GSTR-1 Table 4A: B2B Taxable Outward Supplies
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b bg-slate-100 font-bold text-slate-700">
                        <th className="py-2.5 px-3">Receiver GSTIN</th>
                        <th className="py-2.5 px-3">Customer Name</th>
                        <th className="py-2.5 px-3">Invoice No</th>
                        <th className="py-2.5 px-3">Invoice Date</th>
                        <th className="py-2.5 px-3 text-right">Invoice Value</th>
                        <th className="py-2.5 px-3">POS</th>
                        <th className="py-2.5 px-3 text-right">Rate</th>
                        <th className="py-2.5 px-3 text-right">Taxable Value</th>
                        <th className="py-2.5 px-3 text-right">Central Tax</th>
                        <th className="py-2.5 px-3 text-right">State Tax</th>
                        <th className="py-2.5 px-3 text-right">Integrated Tax</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {gstr1Data.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-3 px-3 font-mono font-semibold">{row.gstin}</td>
                          <td className="py-3 px-3">{row.customerName}</td>
                          <td className="py-3 px-3 font-bold">{row.invoiceNumber}</td>
                          <td className="py-3 px-3 text-slate-500">{row.invoiceDate}</td>
                          <td className="py-3 px-3 text-right font-bold">₹{row.invoiceValue.toFixed(2)}</td>
                          <td className="py-3 px-3">{row.placeOfSupply}</td>
                          <td className="py-3 px-3 text-right">{row.ratePct}%</td>
                          <td className="py-3 px-3 text-right font-medium">₹{row.taxableValue.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right">₹{row.cgst.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right">₹{row.sgst.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right">₹{row.igst.toFixed(2)}</td>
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
                {/* Summary Table */}
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 pb-3">
                    Current Stock Balances & Valuation:
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b bg-slate-100 font-bold text-slate-700">
                          <th className="py-2 px-3">Item Code</th>
                          <th className="py-2 px-3">Name</th>
                          <th className="py-2 px-3">Type</th>
                          <th className="py-2 px-3 text-right">Current Stock</th>
                          <th className="py-2 px-3 text-right">Valuation Rate</th>
                          <th className="py-2 px-3 text-right">Total Stock Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {stockData.summary.map((it: any) => (
                          <tr key={it.id}>
                            <td className="py-2.5 px-3 font-mono text-slate-500">{it.code}</td>
                            <td className="py-2.5 px-3 font-bold text-slate-900">{it.name}</td>
                            <td className="py-2.5 px-3">
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold">
                                {it.type}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-black text-slate-900">
                              {it.currentStock} {it.unit}
                            </td>
                            <td className="py-2.5 px-3 text-right text-slate-600">₹{it.costPrice.toFixed(2)}</td>
                            <td className="py-2.5 px-3 text-right font-bold text-emerald-800">
                              ₹{it.stockValue.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Ledger Audit Trail */}
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 pb-3">
                    Immutable Stock Ledger (Audit Trail of Every Movement):
                  </h3>
                  <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-slate-100">
                        <tr className="border-b font-bold text-slate-700">
                          <th className="py-2 px-3">Timestamp</th>
                          <th className="py-2 px-3">Item</th>
                          <th className="py-2 px-3">Batch #</th>
                          <th className="py-2 px-3">Movement Type</th>
                          <th className="py-2 px-3 text-right">Change Qty</th>
                          <th className="py-2 px-3 text-right">Balance After</th>
                          <th className="py-2 px-3">Reference Doc</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {stockData.ledger.map((mov: any) => (
                          <tr key={mov.id} className="hover:bg-slate-50">
                            <td className="py-2 px-3 text-slate-500">
                              {new Date(mov.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td className="py-2 px-3 font-semibold text-slate-900">{mov.item.name}</td>
                            <td className="py-2 px-3 font-mono text-[11px] text-slate-500">
                              {mov.batchNumber || '-'}
                            </td>
                            <td className="py-2 px-3">
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold">
                                {mov.movementType}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-right font-black">
                              <span className={mov.quantity > 0 ? 'text-emerald-700' : 'text-rose-700'}>
                                {mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity} {mov.unit}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-right font-bold text-slate-900">
                              {mov.balanceAfter} {mov.unit}
                            </td>
                            <td className="py-2 px-3 text-slate-600 font-medium">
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
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 pb-4">
                  Production Runs: Planned vs Actual Yield & Wastage
                </h3>
                <div className="space-y-6">
                  {varianceData.map((run) => (
                    <div key={run.id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex justify-between border-b pb-2">
                        <div>
                          <span className="font-bold text-slate-900">{run.runNumber}</span>
                          <span className="ml-2 font-mono text-xs text-slate-500">
                            Batch: {run.batchNumber}
                          </span>
                        </div>
                        <div className="text-xs">
                          <span className="font-medium text-slate-500">Yield: </span>
                          <span className={`font-bold ${run.isYieldFlagged ? 'text-red-600' : 'text-slate-800'}`}>
                            {run.actualOutputQty} pkts (Variance: {run.yieldVariancePct}%)
                          </span>
                        </div>
                      </div>

                      {/* Consumed items */}
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead>
                            <tr className="text-slate-500 border-b">
                              <th className="py-1">Raw Ingredient</th>
                              <th className="py-1 text-right">Standard Qty</th>
                              <th className="py-1 text-right">Actual Used</th>
                              <th className="py-1 text-right">Consumption Variance</th>
                            </tr>
                          </thead>
                          <tbody>
                            {run.actualItems.map((act: any) => (
                              <tr key={act.id}>
                                <td className="py-1.5 font-medium">{act.rawItem.name}</td>
                                <td className="py-1.5 text-right text-slate-500">
                                  {act.standardQty} {act.unit}
                                </td>
                                <td className="py-1.5 text-right font-bold">
                                  {act.actualQty} {act.unit}
                                </td>
                                <td className="py-1.5 text-right font-bold">
                                  <span className={act.isConsumptionFlagged ? 'text-red-600' : 'text-slate-700'}>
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
              </div>
            )}

            {/* 5. Receivables Ageing */}
            {activeTab === 'receivables' && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 pb-4">
                  Accounts Receivable & Customer Ageing Analysis
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b bg-slate-100 font-bold text-slate-700">
                        <th className="py-2.5 px-3">Customer Name</th>
                        <th className="py-2.5 px-3">Location</th>
                        <th className="py-2.5 px-3 text-right">0 - 30 Days (₹)</th>
                        <th className="py-2.5 px-3 text-right">31 - 60 Days (₹)</th>
                        <th className="py-2.5 px-3 text-right">60+ Days (₹)</th>
                        <th className="py-2.5 px-3 text-right">Total Outstanding (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {receivablesData.map((c) => (
                        <tr key={c.customerId} className="hover:bg-slate-50">
                          <td className="py-3 px-3 font-bold text-slate-900">{c.customerName}</td>
                          <td className="py-3 px-3 text-slate-500">{c.stateName}</td>
                          <td className="py-3 px-3 text-right font-medium">₹{c.bucket0to30.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{c.bucket31to60.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right text-slate-600">₹{c.bucket60Plus.toFixed(2)}</td>
                          <td className="py-3 px-3 text-right font-black text-rose-700">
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
