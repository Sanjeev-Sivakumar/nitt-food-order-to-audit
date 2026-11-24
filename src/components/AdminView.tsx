'use client';

import React, { useState } from 'react';
import { CheckCircle, AlertOctagon, FileText, Truck, CreditCard, Eye, DollarSign } from 'lucide-react';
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
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Payment recording state
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [paymentCustomerId, setPaymentCustomerId] = useState<string>(customers[0]?.id || '');
  const [paymentAmount, setPaymentAmount] = useState<number>(4000);
  const [paymentInvoiceId, setPaymentInvoiceId] = useState<string>('');
  const [customerBalances, setCustomerBalances] = useState<{ [key: string]: any }>({});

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
      alert('✅ Dispatch recorded! Finished goods inventory decremented in stock ledger.');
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
      alert('✅ Payment of ₹' + paymentAmount + ' recorded successfully!');
      setShowPaymentModal(false);
      onRefresh();
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-16">
      {/* Admin Desk Header */}
      <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-800 p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
            Factory Administration & Billing Desk
          </span>
          <h2 className="text-2xl font-black">Orders, Invoicing & Dispatch Desk</h2>
          <p className="mt-1 text-xs text-blue-100">
            Verify stock availability, generate GST tax invoices, record dispatch, and track collections.
          </p>
        </div>

        <button
          onClick={() => setShowPaymentModal(true)}
          className="mt-4 sm:mt-0 inline-flex items-center space-x-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-900 shadow-md hover:bg-blue-50 active:scale-95"
        >
          <CreditCard className="h-4 w-4 text-blue-700" />
          <span>Record Customer Payment</span>
        </button>
      </div>

      {/* Incoming Orders Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Incoming Orders from Field Salesmen:
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b bg-slate-100 font-bold text-slate-700">
                <th className="py-3 px-3">Order #</th>
                <th className="py-3 px-3">Customer & Location</th>
                <th className="py-3 px-3">Ordered Items</th>
                <th className="py-3 px-3 text-right">Taxable Amount</th>
                <th className="py-3 px-3 text-center">Stock Coverage Check</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.map((ord) => {
                const stockStatus = stockCheckMap[ord.id];

                return (
                  <tr key={ord.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-bold text-slate-900">{ord.orderNumber}</td>
                    <td className="py-3 px-3">
                      <span className="font-semibold text-slate-800">{ord.customer.name}</span>
                      <p className="text-[11px] text-slate-500">
                        {ord.customer.stateName} (State Code: {ord.customer.stateCode})
                      </p>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-700">
                      {ord.items.map((it: any) => `${it.quantity} pkts ${it.item.name}`).join(', ')}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900">
                      ₹
                      {ord.items
                        .reduce((sum: number, it: any) => sum + it.taxableAmount, 0)
                        .toFixed(2)}
                    </td>

                    {/* Live Stock Check Column */}
                    <td className="py-3 px-3 text-center">
                      {stockStatus ? (
                        stockStatus.canFulfill ? (
                          <span className="inline-flex items-center space-x-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Stock Covered ({stockStatus.checks[0]?.availableQty} avail)</span>
                          </span>
                        ) : (
                          <div className="inline-flex flex-col items-center">
                            <span className="inline-flex items-center space-x-1 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-800">
                              <AlertOctagon className="h-3.5 w-3.5" />
                              <span>Shortage: {stockStatus.checks[0]?.shortageQty} pkts!</span>
                            </span>
                            <span className="text-[10px] text-slate-500">
                              Avail: {stockStatus.checks[0]?.availableQty} | Req: {stockStatus.checks[0]?.requestedQty}
                            </span>
                          </div>
                        )
                      ) : (
                        <button
                          onClick={() => handleCheckStock(ord.id)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Check Stock
                        </button>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-right">
                      {ord.status === 'SUBMITTED' ? (
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleCheckStock(ord.id)}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Verify
                          </button>
                          <button
                            onClick={() => handleApproveAndInvoice(ord.id)}
                            disabled={isProcessing}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm hover:bg-emerald-700"
                          >
                            Approve & Raise GST Invoice
                          </button>
                        </div>
                      ) : ord.status === 'INVOICED' ? (
                        <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800">
                          Invoiced
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-800">
                          {ord.status}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tax Invoices Desk */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Generated GST Tax Invoices:
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b bg-slate-100 font-bold text-slate-700">
                <th className="py-3 px-3">Invoice #</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3 text-right">Taxable</th>
                <th className="py-3 px-3 text-right">CGST</th>
                <th className="py-3 px-3 text-right">SGST</th>
                <th className="py-3 px-3 text-right">IGST</th>
                <th className="py-3 px-3 text-right">Total Amount</th>
                <th className="py-3 px-3 text-center">Dispatch Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-bold text-slate-900">{inv.invoiceNumber}</td>
                  <td className="py-3 px-3 text-slate-500">
                    {new Date(inv.invoiceDate).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-800">{inv.customer.name}</td>
                  <td className="py-3 px-3 text-right">₹{inv.taxableValue.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right text-slate-600">₹{inv.cgstAmount.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right text-slate-600">₹{inv.sgstAmount.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right text-slate-600">₹{inv.igstAmount.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right font-black text-emerald-700">
                    ₹{inv.totalAmount.toFixed(2)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {inv.order?.status === 'DISPATCHED' ? (
                      <span className="inline-flex items-center space-x-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        <Truck className="h-3 w-3" />
                        <span>Dispatched</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleDispatch(inv.id)}
                        disabled={isProcessing}
                        className="inline-flex items-center space-x-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-700"
                      >
                        <Truck className="h-3 w-3" />
                        <span>Dispatch Goods</span>
                      </button>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="inline-flex items-center space-x-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Eye className="h-3 w-3" />
                      <span>View Invoice</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Recording Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-black text-slate-900">Record Customer Payment</h3>
            <p className="mt-1 text-xs text-slate-500">
              Payments automatically update customer outstanding balance.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700">Customer:</label>
                <select
                  value={paymentCustomerId}
                  onChange={(e) => setPaymentCustomerId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-xs font-medium"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Payment Amount (₹):</label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm font-black text-emerald-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Payment Mode:</label>
                <select className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-xs">
                  <option>BANK_TRANSFER (NEFT/RTGS)</option>
                  <option>UPI / QR</option>
                  <option>CASH</option>
                  <option>CHEQUE</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRecordPayment}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700"
                >
                  Save Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Viewer Modal */}
      {selectedInvoice && (
        <InvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      )}
    </div>
  );
}
