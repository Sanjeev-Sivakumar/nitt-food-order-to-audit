'use client';

import React, { useState, useEffect } from 'react';
import {
  CheckCircle,
  AlertOctagon,
  FileText,
  Truck,
  CreditCard,
  Eye,
  PlusCircle,
  ShoppingBag,
} from 'lucide-react';
import InvoiceModal from './InvoiceModal';

interface AdminViewProps {
  orders: any[];
  invoices: any[];
  items: any[];
  customers: any[];
  onRefresh: () => void;
}

export default function AdminView({
  orders,
  invoices,
  items,
  customers,
  onRefresh,
}: AdminViewProps) {
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [stockCheckMap, setStockCheckMap] = useState<{ [key: string]: any }>({});
  const [creditRiskMap, setCreditRiskMap] = useState<{ [key: string]: any }>({});
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Payment recording state
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [paymentCustomerId, setPaymentCustomerId] = useState<string>(customers[0]?.id || '');
  const [paymentAmount, setPaymentAmount] = useState<number>(4000);
  const [paymentInvoiceId, setPaymentInvoiceId] = useState<string>('');

  // Dynamic Raw Material Purchase state
  const [showPurchaseModal, setShowPurchaseModal] = useState<boolean>(false);
  const [purchaseItemId, setPurchaseItemId] = useState<string>(
    items.find((i) => i.type === 'RAW')?.id || ''
  );
  const [purchaseQty, setPurchaseQty] = useState<number>(60);
  const [purchaseRate, setPurchaseRate] = useState<number>(45);
  const [purchaseSupplier, setPurchaseSupplier] = useState<string>('Standard Flour Mills, Trichy');
  const [purchaseRef, setPurchaseRef] = useState<string>('PO-2026-001');

  useEffect(() => {
    fetch('/api/ml/predict?type=credit')
      .then((res) => res.json())
      .then((data) => {
        const map: any = {};
        if (Array.isArray(data)) {
          data.forEach((c: any) => {
            map[c.customerId] = c;
          });
        }
        setCreditRiskMap(map);
      })
      .catch(console.error);

    if (items.length > 0 && !purchaseItemId) {
      const raw = items.find((i) => i.type === 'RAW');
      if (raw) setPurchaseItemId(raw.id);
    }
  }, [items]);

  const handleCheckStock = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/check-stock`);
      const data = await res.json();
      setStockCheckMap((prev) => ({ ...prev, [orderId]: data }));
    } catch (e: any) {
      alert('Error checking stock: ' + e.message);
    }
  };

  const handleApproveAndInvoice = async (orderId: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/approve`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to approve and invoice');
      const invoice = await res.json();
      setSelectedInvoice(invoice);
      onRefresh();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDispatch = async (invoiceId: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/invoices/${invoiceId}/dispatch`, { method: 'POST' });
      if (!res.ok) throw new Error('Dispatch failed');
      alert('Dispatch recorded. Finished goods inventory decremented in stock ledger.');
      onRefresh();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRecordPayment = async () => {
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: paymentCustomerId,
          invoiceId: paymentInvoiceId || undefined,
          amount: Number(paymentAmount),
          paymentMode: 'BANK_TRANSFER',
          referenceNo: 'NEFT-889922',
          notes: 'Customer collection payment',
        }),
      });

      if (!res.ok) throw new Error('Payment recording failed');
      alert('Payment of ₹' + paymentAmount + ' recorded successfully.');
      setShowPaymentModal(false);
      onRefresh();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleRecordPurchase = async () => {
    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId: purchaseItemId,
          quantity: Number(purchaseQty),
          unitRate: Number(purchaseRate),
          supplierName: purchaseSupplier,
          invoiceRef: purchaseRef,
          notes: `Purchase recorded dynamically by admin`,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to record purchase');

      alert(data.message);
      setShowPurchaseModal(false);
      onRefresh();
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="space-y-6 pb-20 text-slate-100">
      {/* Top Banner with Dynamic Actions */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl sm:flex-row sm:items-center">
        <div>
          <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-blue-400 border border-blue-500/20">
            Factory Administration & Billing Desk
          </span>
          <h2 className="mt-1 text-xl font-bold text-white">Orders, Purchases & Billing Desk</h2>
          <p className="text-xs text-slate-400">
            Record raw material purchases, verify stock sufficiency, raise GST invoices, and log dispatch.
          </p>
        </div>

        {/* Dynamic Input Buttons */}
        <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-0">
          <button
            onClick={() => setShowPurchaseModal(true)}
            className="inline-flex items-center space-x-1.5 rounded-xl border border-indigo-500/40 bg-indigo-950/40 px-3.5 py-2 text-xs font-semibold text-indigo-300 hover:bg-indigo-900/60"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Record Raw Material Purchase</span>
          </button>

          <button
            onClick={() => setShowPaymentModal(true)}
            className="inline-flex items-center space-x-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-indigo-500"
          >
            <CreditCard className="h-4 w-4" />
            <span>Record Customer Payment</span>
          </button>
        </div>
      </div>

      {/* Incoming Orders Section */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        <h3 className="text-sm font-bold text-white border-b border-[#222733] pb-3">
          Incoming Field Sales Orders (Verification & Approval Desk)
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#222733] text-slate-400">
                <th className="py-2.5 px-3">Order Number</th>
                <th className="py-2.5 px-3">Customer & Location</th>
                <th className="py-2.5 px-3">Ordered Items</th>
                <th className="py-2.5 px-3 text-right">Taxable Total</th>
                <th className="py-2.5 px-3 text-center">Stock Coverage Check</th>
                <th className="py-2.5 px-3 text-center">ML Credit Risk Assessment</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222733]">
              {orders.length > 0 ? (
                orders.map((ord) => {
                  const stockStatus = stockCheckMap[ord.id];
                  const risk = creditRiskMap[ord.customerId];

                  return (
                    <tr key={ord.id} className="hover:bg-[#181c24]/50 transition">
                      <td className="py-3 px-3 font-semibold text-white">{ord.orderNumber}</td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-white">{ord.customer.name}</span>
                        <p className="text-[10px] text-slate-500">
                          {ord.customer.stateName} (State: {ord.customer.stateCode})
                        </p>
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        {ord.items.map((it: any) => `${it.quantity} pkts ${it.item.name}`).join(', ')}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-white">
                        ₹
                        {ord.items
                          .reduce((sum: number, it: any) => sum + it.taxableAmount, 0)
                          .toFixed(2)}
                      </td>

                      {/* Real-Time Stock Check */}
                      <td className="py-3 px-3 text-center">
                        {stockStatus ? (
                          stockStatus.canFulfill ? (
                            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                              [Covered: {stockStatus.checks[0]?.availableQty} avail]
                            </span>
                          ) : (
                            <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-400 border border-rose-500/30">
                              [Shortage: {stockStatus.checks[0]?.shortageQty} pkts]
                            </span>
                          )
                        ) : (
                          <button
                            onClick={() => handleCheckStock(ord.id)}
                            className="rounded-lg border border-[#2b3240] bg-[#181c24] px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-[#232834]"
                          >
                            Check Stock
                          </button>
                        )}
                      </td>

                      {/* Integrated ML Credit Risk */}
                      <td className="py-3 px-3 text-center">
                        {risk ? (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                              risk.riskCategory === 'LOW_RISK'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}
                          >
                            {risk.riskCategory} (Score {risk.creditRiskScore})
                          </span>
                        ) : (
                          <span className="text-slate-500 text-[10px]">Evaluating...</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right">
                        {ord.status === 'SUBMITTED' ? (
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleCheckStock(ord.id)}
                              className="rounded-lg border border-[#2b3240] bg-[#181c24] px-2 py-1 text-[11px] text-slate-300 hover:bg-[#232834]"
                            >
                              Verify
                            </button>
                            <button
                              onClick={() => handleApproveAndInvoice(ord.id)}
                              disabled={isProcessing}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow hover:bg-emerald-500"
                            >
                              Approve & Raise Invoice
                            </button>
                          </div>
                        ) : ord.status === 'INVOICED' ? (
                          <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold text-purple-400 border border-purple-500/30">
                            Invoiced
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-medium text-slate-400">
                            {ord.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No orders in database. Click "Run Benchmark Scenario" in the top header to populate live orders.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generated GST Invoices */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        <h3 className="text-sm font-bold text-white border-b border-[#222733] pb-3">
          Generated GST Tax Invoices & Physical Dispatch Log
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#222733] text-slate-400">
                <th className="py-2.5 px-3">Invoice Number</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3 text-right">Taxable</th>
                <th className="py-2.5 px-3 text-right">CGST</th>
                <th className="py-2.5 px-3 text-right">SGST</th>
                <th className="py-2.5 px-3 text-right">IGST</th>
                <th className="py-2.5 px-3 text-right">Total Amount</th>
                <th className="py-2.5 px-3 text-center">Dispatch Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222733]">
              {invoices.length > 0 ? (
                invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#181c24]/50 transition">
                    <td className="py-3 px-3 font-semibold text-white">{inv.invoiceNumber}</td>
                    <td className="py-3 px-3 text-slate-400">
                      {new Date(inv.invoiceDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-200">{inv.customer.name}</td>
                    <td className="py-3 px-3 text-right text-slate-300">₹{inv.taxableValue.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right text-slate-400">₹{inv.cgstAmount.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right text-slate-400">₹{inv.sgstAmount.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right text-slate-400">₹{inv.igstAmount.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-400">
                      ₹{inv.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {inv.order?.status === 'DISPATCHED' ? (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                          Dispatched
                        </span>
                      ) : (
                        <button
                          onClick={() => handleDispatch(inv.id)}
                          disabled={isProcessing}
                          className="inline-flex items-center space-x-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-500"
                        >
                          <Truck className="h-3 w-3" />
                          <span>Dispatch Goods</span>
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => setSelectedInvoice(inv)}
                        className="inline-flex items-center space-x-1 rounded-lg border border-[#2b3240] bg-[#181c24] px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-[#232834]"
                      >
                        <Eye className="h-3 w-3" />
                        <span>View Tax Invoice</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500">
                    No invoices generated yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dynamic Raw Material Purchase Modal */}
      {showPurchaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-2xl text-white">
            <h3 className="text-base font-bold text-white">Record Raw Material Purchase</h3>
            <p className="mt-1 text-xs text-slate-400">
              Purchases update stock ledger and raw material cost price automatically.
            </p>

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-400">Item to Purchase:</label>
                <select
                  value={purchaseItemId}
                  onChange={(e) => setPurchaseItemId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#181c24] p-2.5 text-xs text-white"
                >
                  {items
                    .filter((it) => it.type === 'RAW' || it.type === 'PACKAGING')
                    .map((it) => (
                      <option key={it.id} value={it.id} className="bg-slate-900 text-white">
                        {it.name} ({it.unit}) • Current Stock: {it.currentStock}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400">Quantity:</label>
                  <input
                    type="number"
                    value={purchaseQty}
                    onChange={(e) => setPurchaseQty(parseFloat(e.target.value) || 0)}
                    className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#181c24] p-2 text-sm font-bold text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400">Unit Rate (₹):</label>
                  <input
                    type="number"
                    value={purchaseRate}
                    onChange={(e) => setPurchaseRate(parseFloat(e.target.value) || 0)}
                    className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#181c24] p-2 text-sm font-bold text-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400">Supplier Name:</label>
                <input
                  type="text"
                  value={purchaseSupplier}
                  onChange={(e) => setPurchaseSupplier(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#181c24] p-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400">PO / Reference #:</label>
                <input
                  type="text"
                  value={purchaseRef}
                  onChange={(e) => setPurchaseRef(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#181c24] p-2 text-xs text-white font-mono"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <button
                  onClick={() => setShowPurchaseModal(false)}
                  className="rounded-xl border border-[#2b3240] px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-[#181c24]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRecordPurchase}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-indigo-500"
                >
                  Record Purchase
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Payment Recording Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-2xl text-white">
            <h3 className="text-base font-bold text-white">Record Customer Payment</h3>
            <p className="mt-1 text-xs text-slate-400">
              Payments dynamically update customer outstanding balances.
            </p>

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-400">Customer:</label>
                <select
                  value={paymentCustomerId}
                  onChange={(e) => setPaymentCustomerId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#181c24] p-2.5 text-xs text-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400">Payment Amount (₹):</label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#181c24] p-2 text-sm font-bold text-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400">Payment Mode:</label>
                <select className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#181c24] p-2 text-xs text-white">
                  <option>BANK_TRANSFER (NEFT / RTGS)</option>
                  <option>UPI / QR Payment</option>
                  <option>CASH</option>
                  <option>CHEQUE</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="rounded-xl border border-[#2b3240] px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-[#181c24]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRecordPayment}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-indigo-500"
                >
                  Save Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedInvoice && (
        <InvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      )}
    </div>
  );
}
