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
  const [purchaseQty, setPurchaseQty] = useState<number | ''>('');
  const [purchaseRate, setPurchaseRate] = useState<number | ''>('');
  const [purchaseSupplier, setPurchaseSupplier] = useState<string>('');
  const [purchaseRef, setPurchaseRef] = useState<string>('');

  const lowStockItems = items.filter(
    (it) => (it.type === 'RAW' || it.type === 'PACKAGING') && it.currentStock <= (it.reorderLevel || 20)
  );

  const handleGenerateEInvoice = async (invoiceId: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/invoices/${invoiceId}/einvoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleNumber: 'TN-45-AH-9821' }),
      });
      if (!res.ok) throw new Error('e-Invoice / e-Way Bill generation failed');
      const data = await res.json();
      alert(`e-Invoice & e-Way Bill generated successfully!\nIRN: ${data.invoice.irnNumber}\ne-Way Bill No: ${data.invoice.ewayBillNo}`);
      onRefresh();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsProcessing(false);
    }
  };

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
      const flour = items.find((i) => i.name.toLowerCase().includes('flour'));
      if (flour) setPurchaseItemId(flour.id);
      else {
        const raw = items.find((i) => i.type === 'RAW');
        if (raw) setPurchaseItemId(raw.id);
      }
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
    <div className="space-y-6 pb-20 text-black">
      {/* Top Banner with Dynamic Actions */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
            Factory Administration & Billing Desk
          </span>
          <h2 className="mt-2 text-xl font-bold text-black">Orders, Purchases & Billing Desk</h2>
          <p className="mt-1 text-sm font-normal text-slate-600">
            Record raw material purchases, verify stock sufficiency, raise GST invoices, and log dispatch.
          </p>
        </div>

        {/* Dynamic Input Buttons */}
        <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-0">
          <button
            onClick={() => setShowPurchaseModal(true)}
            className="inline-flex items-center space-x-2 rounded-xl border border-[#dedad2] bg-[#faf8f5] px-4 py-2 text-xs font-semibold text-black hover:bg-[#f0ede6] transition"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Record Raw Material Purchase</span>
          </button>

          <button
            onClick={() => setShowPaymentModal(true)}
            className="inline-flex items-center space-x-2 rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white shadow hover:bg-slate-800 transition"
          >
            <CreditCard className="h-4 w-4" />
            <span>Record Customer Payment</span>
          </button>
        </div>
      </div>

      {/* Stretch Goal: Reorder Levels & Low-Stock Alerts for Raw Materials */}
      {lowStockItems.length > 0 && (
        <div className="rounded-3xl border border-amber-300 bg-amber-50/60 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-amber-200 pb-3 gap-2">
            <div className="flex items-center space-x-2">
              <AlertOctagon className="h-4 w-4 text-amber-700" />
              <h3 className="text-sm font-bold text-amber-900">
                Raw Material Safety Stock & Reorder Alert ({lowStockItems.length} {lowStockItems.length === 1 ? 'item' : 'items'} below reorder threshold)
              </h3>
            </div>
            <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-300">
              Immediate Procurement Action Required
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {lowStockItems.map((item) => (
              <div key={item.id} className="rounded-2xl border border-amber-200 bg-white p-3.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-black">{item.name}</span>
                    <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
                      Low Stock
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 font-normal">
                    Current: <strong className="text-black font-semibold">{item.currentStock} {item.unit}</strong> | Threshold: {item.reorderLevel || 20} {item.unit}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setPurchaseItemId(item.id);
                    setShowPurchaseModal(true);
                  }}
                  className="mt-3 inline-flex items-center justify-center rounded-xl bg-black px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-slate-800 transition"
                >
                  Quick Reorder
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Incoming Orders Section */}
      <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm">
        <h3 className="text-base font-bold text-black border-b border-[#dedad2] pb-3">
          Incoming Field Sales Orders (Verification & Approval Desk)
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#dedad2] text-slate-600 bg-[#faf8f5]">
                <th className="py-3 px-3 font-semibold text-black">Order Number</th>
                <th className="py-3 px-3 font-semibold text-black">Customer & Location</th>
                <th className="py-3 px-3 font-semibold text-black">Ordered Items</th>
                <th className="py-3 px-3 text-right font-semibold text-black">Taxable Total</th>
                <th className="py-3 px-3 text-center font-semibold text-black">Stock Coverage Check</th>
                <th className="py-3 px-3 text-center font-semibold text-black">ML Credit Risk Assessment</th>
                <th className="py-3 px-3 text-right font-semibold text-black">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dedad2]">
              {orders.length > 0 ? (
                orders.map((ord) => {
                  const stockStatus = stockCheckMap[ord.id];
                  const risk = creditRiskMap[ord.customerId];

                  return (
                    <tr key={ord.id} className="hover:bg-[#faf8f5] transition">
                      <td className="py-3 px-3 font-semibold text-black">{ord.orderNumber}</td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-black">{ord.customer.name}</span>
                        <p className="text-xs text-slate-500 font-normal">
                          {ord.customer.stateName} (State: {ord.customer.stateCode})
                        </p>
                      </td>
                      <td className="py-3 px-3 text-slate-700 font-normal">
                        {ord.items.map((it: any) => `${it.quantity} pkts ${it.item.name}`).join(', ')}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-black">
                        ₹
                        {ord.items
                          .reduce((sum: number, it: any) => sum + it.taxableAmount, 0)
                          .toFixed(2)}
                      </td>

                      {/* Real-Time Stock Check */}
                      <td className="py-3 px-3 text-center">
                        {stockStatus ? (
                          stockStatus.canFulfill ? (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                              [Covered: {stockStatus.checks[0]?.availableQty} avail]
                            </span>
                          ) : (
                            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
                              [Shortage: {stockStatus.checks[0]?.shortageQty} pkts]
                            </span>
                          )
                        ) : (
                          <button
                            onClick={() => handleCheckStock(ord.id)}
                            className="rounded-lg border border-[#dedad2] bg-[#faf8f5] px-2.5 py-1 text-xs font-medium text-black hover:bg-[#f0ede6] transition"
                          >
                            Check Stock
                          </button>
                        )}
                      </td>

                      {/* Integrated ML Credit Risk */}
                      <td className="py-3 px-3 text-center">
                        {risk ? (
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold border ${
                              risk.riskCategory === 'LOW_RISK'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {risk.riskCategory} (Score {risk.creditRiskScore})
                          </span>
                        ) : (
                          <span className="text-slate-500 text-xs">Evaluating...</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right">
                        {ord.status === 'SUBMITTED' ? (
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleCheckStock(ord.id)}
                              className="rounded-lg border border-[#dedad2] bg-[#faf8f5] px-2.5 py-1 text-xs font-medium text-black hover:bg-[#f0ede6]"
                            >
                              Verify
                            </button>
                            <button
                              onClick={() => handleApproveAndInvoice(ord.id)}
                              disabled={isProcessing}
                              className="rounded-lg bg-black px-3 py-1 text-xs font-semibold text-white shadow hover:bg-slate-800 transition"
                            >
                              Approve & Raise Invoice
                            </button>
                          </div>
                        ) : ord.status === 'INVOICED' ? (
                          <span className="rounded-full bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700 border border-purple-200">
                            Invoiced
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 border border-[#dedad2]">
                            {ord.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-normal">
                    No orders in database. Click &quot;Run Benchmark Scenario&quot; in the top header to populate live orders.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generated GST Invoices */}
      <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm">
        <h3 className="text-base font-bold text-black border-b border-[#dedad2] pb-3">
          Generated GST Tax Invoices & Physical Dispatch Log
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#dedad2] text-slate-600 bg-[#faf8f5]">
                <th className="py-3 px-3 font-semibold text-black">Invoice Number</th>
                <th className="py-3 px-3 font-semibold text-black">Date</th>
                <th className="py-3 px-3 font-semibold text-black">Customer</th>
                <th className="py-3 px-3 text-right font-semibold text-black">Taxable</th>
                <th className="py-3 px-3 text-right font-semibold text-black">CGST</th>
                <th className="py-3 px-3 text-right font-semibold text-black">SGST</th>
                <th className="py-3 px-3 text-right font-semibold text-black">IGST</th>
                <th className="py-3 px-3 text-right font-semibold text-black">Total Amount</th>
                <th className="py-3 px-3 text-center font-semibold text-black">Dispatch Status</th>
                <th className="py-3 px-3 text-right font-semibold text-black">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dedad2]">
              {invoices.length > 0 ? (
                invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#faf8f5] transition">
                    <td className="py-3 px-3 font-semibold text-black">{inv.invoiceNumber}</td>
                    <td className="py-3 px-3 text-slate-600 font-normal">
                      {new Date(inv.invoiceDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3 px-3 font-medium text-black">{inv.customer.name}</td>
                    <td className="py-3 px-3 text-right text-slate-700">₹{inv.taxableValue.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right text-slate-600">₹{inv.cgstAmount.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right text-slate-600">₹{inv.sgstAmount.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right text-slate-600">₹{inv.igstAmount.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right font-bold text-black">
                      ₹{inv.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {inv.order?.status === 'DISPATCHED' ? (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                          Dispatched
                        </span>
                      ) : (
                        <button
                          onClick={() => handleDispatch(inv.id)}
                          disabled={isProcessing}
                          className="inline-flex items-center space-x-1.5 rounded-lg bg-black px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
                        >
                          <Truck className="h-3 w-3" />
                          <span>Dispatch Goods</span>
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {inv.irnNumber ? (
                          <span
                            title={`IRN: ${inv.irnNumber} | e-Way Bill: ${inv.ewayBillNo}`}
                            className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200"
                          >
                            NIC e-Invoice
                          </span>
                        ) : (
                          <button
                            onClick={() => handleGenerateEInvoice(inv.id)}
                            disabled={isProcessing}
                            className="inline-flex items-center space-x-1 rounded-lg border border-[#dedad2] bg-[#faf8f5] px-2.5 py-1 text-xs font-semibold text-black hover:bg-[#f0ede6] transition"
                          >
                            <span>Gen e-Invoice</span>
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className="inline-flex items-center space-x-1.5 rounded-lg border border-[#dedad2] bg-white px-2.5 py-1 text-xs font-medium text-black hover:bg-[#faf8f5] transition"
                        >
                          <Eye className="h-3 w-3" />
                          <span>View Invoice</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500 font-normal">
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
        <div
          id="purchase-modal-backdrop"
          onClick={(e) => { if (e.target === e.currentTarget) setShowPurchaseModal(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#dedad2] bg-white p-6 shadow-2xl text-black">
            <h3 className="text-lg font-bold text-black">Record Raw Material Purchase</h3>
            <p className="mt-1 text-xs text-slate-600 font-normal">
              Purchases update stock ledger and raw material cost price automatically.
            </p>

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Item to Purchase:</label>
                <select
                  value={purchaseItemId}
                  onChange={(e) => setPurchaseItemId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dedad2] bg-[#faf8f5] p-2.5 text-sm text-black focus:outline-none focus:border-black"
                >
                  {items
                    .filter((it) => it.type === 'RAW' || it.type === 'PACKAGING')
                    .map((it) => (
                      <option key={it.id} value={it.id} className="bg-white text-black">
                        {it.name} ({it.unit}) • Current Stock: {it.currentStock}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Quantity:</label>
                  <input
                    type="number"
                    value={purchaseQty}
                    placeholder="e.g. 60"
                    onChange={(e) => setPurchaseQty(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#dedad2] bg-white p-2 text-sm font-semibold text-black focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Unit Rate (₹):</label>
                  <input
                    type="number"
                    value={purchaseRate}
                    placeholder="e.g. 45"
                    onChange={(e) => setPurchaseRate(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#dedad2] bg-white p-2 text-sm font-semibold text-emerald-700 focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Supplier Name:</label>
                <input
                  type="text"
                  value={purchaseSupplier}
                  placeholder="e.g. Standard Flour Mills, Trichy"
                  onChange={(e) => setPurchaseSupplier(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dedad2] bg-white p-2 text-sm text-black focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">PO / Reference #:</label>
                <input
                  type="text"
                  value={purchaseRef}
                  placeholder="e.g. PO-2026-088"
                  onChange={(e) => setPurchaseRef(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dedad2] bg-white p-2 text-sm text-black font-mono focus:outline-none focus:border-black"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <button
                  onClick={() => setShowPurchaseModal(false)}
                  className="rounded-xl border border-[#dedad2] bg-[#faf8f5] px-4 py-2 text-xs font-semibold text-black hover:bg-[#f0ede6]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRecordPurchase}
                  className="rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white shadow hover:bg-slate-800 transition"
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
        <div
          id="payment-modal-backdrop"
          onClick={(e) => { if (e.target === e.currentTarget) setShowPaymentModal(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#dedad2] bg-white p-6 shadow-2xl text-black">
            <h3 className="text-lg font-bold text-black">Record Customer Payment</h3>
            <p className="mt-1 text-xs text-slate-600 font-normal">
              Payments dynamically update customer outstanding balances.
            </p>

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Customer:</label>
                <select
                  value={paymentCustomerId}
                  onChange={(e) => setPaymentCustomerId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dedad2] bg-[#faf8f5] p-2.5 text-sm text-black focus:outline-none focus:border-black"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id} className="bg-white text-black">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Payment Amount (₹):</label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-[#dedad2] bg-white p-2 text-sm font-semibold text-emerald-700 focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Payment Mode:</label>
                <select className="mt-1 w-full rounded-xl border border-[#dedad2] bg-[#faf8f5] p-2 text-sm text-black focus:outline-none focus:border-black">
                  <option>BANK_TRANSFER (NEFT / RTGS)</option>
                  <option>UPI / QR Payment</option>
                  <option>CASH</option>
                  <option>CHEQUE</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="rounded-xl border border-[#dedad2] bg-[#faf8f5] px-4 py-2 text-xs font-semibold text-black hover:bg-[#f0ede6]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRecordPayment}
                  className="rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white shadow hover:bg-slate-800 transition"
                >
                  Save Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedInvoice && (
        <InvoiceModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          onRefresh={onRefresh}
        />
      )}
    </div>
  );
}
