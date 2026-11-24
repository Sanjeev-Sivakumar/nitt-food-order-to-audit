'use client';

import React from 'react';
import { X, Printer, Download, Share2 } from 'lucide-react';

interface InvoiceModalProps {
  invoice: any;
  onClose: () => void;
}

export default function InvoiceModal({ invoice, onClose }: InvoiceModalProps) {
  if (!invoice) return null;

  const isInterState = invoice.igstAmount > 0;

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `Hello ${invoice.customer.name},\nHere is your Tax Invoice ${invoice.invoiceNumber} for ₹${invoice.totalAmount.toFixed(2)}. Thank you for your business!`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
        {/* Modal Controls */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-slate-100 px-6 py-3">
          <div className="flex items-center space-x-2">
            <span className="rounded bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
              GST Compliant Tax Invoice
            </span>
            <span className="text-sm font-medium text-slate-500">
              {invoice.invoiceNumber}
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-slate-500" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={handleWhatsAppShare}
              className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <Share2 className="h-4 w-4" />
              <span>WhatsApp</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Tax Invoice Container */}
        <div id="printable-invoice" className="p-8 text-slate-800">
          {/* Header */}
          <div className="flex justify-between border-b pb-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900">
                SOUTH SNACKS FOOD FACTORY
              </h1>
              <p className="text-xs text-slate-500">Traditional Packaged Foods Unit</p>
              <p className="mt-1 text-xs text-slate-600">
                Plot 42, SIDCO Industrial Estate, Tiruchirappalli, Tamil Nadu - 620015
              </p>
              <p className="text-xs font-semibold text-slate-700">
                GSTIN: 33AAAAA9999A1Z1 | State: 33-Tamil Nadu
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-md bg-slate-900 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                TAX INVOICE
              </span>
              <p className="mt-2 text-sm font-bold text-slate-900">
                Invoice No: {invoice.invoiceNumber}
              </p>
              <p className="text-xs text-slate-500">
                Date: {new Date(invoice.invoiceDate).toLocaleDateString('en-IN')}
              </p>
              <p className="text-xs text-slate-500">
                Place of Supply: <span className="font-semibold text-slate-700">{invoice.placeOfSupply}</span>
              </p>
            </div>
          </div>

          {/* Bill To */}
          <div className="mt-6 rounded-lg bg-slate-50 p-4 border border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Bill To / Consignee:
            </h3>
            <p className="mt-1 text-base font-bold text-slate-900">{invoice.customer.name}</p>
            <p className="text-xs text-slate-600">{invoice.customer.address}</p>
            <p className="text-xs font-medium text-slate-700">
              State: {invoice.customer.stateName} (Code: {invoice.customer.stateCode})
            </p>
            {invoice.customer.gstin && (
              <p className="text-xs font-semibold text-slate-800">
                GSTIN: {invoice.customer.gstin}
              </p>
            )}
          </div>

          {/* Items Table */}
          <table className="mt-6 w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b-2 border-slate-300 bg-slate-100 font-bold text-slate-700">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Item Description</th>
                <th className="py-2.5 px-3">HSN</th>
                <th className="py-2.5 px-3 text-right">Qty</th>
                <th className="py-2.5 px-3 text-right">Rate (₹)</th>
                <th className="py-2.5 px-3 text-right">Taxable (₹)</th>
                {!isInterState ? (
                  <>
                    <th className="py-2.5 px-3 text-right">CGST (2.5%)</th>
                    <th className="py-2.5 px-3 text-right">SGST (2.5%)</th>
                  </>
                ) : (
                  <th className="py-2.5 px-3 text-right">IGST (5.0%)</th>
                )}
                <th className="py-2.5 px-3 text-right">Total (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoice.items.map((it: any, idx: number) => (
                <tr key={it.id || idx}>
                  <td className="py-3 px-3">{idx + 1}</td>
                  <td className="py-3 px-3 font-semibold text-slate-900">{it.item.name}</td>
                  <td className="py-3 px-3 text-slate-500">{it.hsnCode}</td>
                  <td className="py-3 px-3 text-right font-medium">{it.quantity} pkts</td>
                  <td className="py-3 px-3 text-right">₹{it.unitPrice.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right font-medium">₹{it.taxableValue.toFixed(2)}</td>
                  {!isInterState ? (
                    <>
                      <td className="py-3 px-3 text-right text-slate-600">₹{it.cgstAmount.toFixed(2)}</td>
                      <td className="py-3 px-3 text-right text-slate-600">₹{it.sgstAmount.toFixed(2)}</td>
                    </>
                  ) : (
                    <td className="py-3 px-3 text-right text-slate-600">₹{it.igstAmount.toFixed(2)}</td>
                  )}
                  <td className="py-3 px-3 text-right font-bold text-slate-900">
                    ₹{it.totalAmount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals Summary */}
          <div className="mt-6 flex justify-end">
            <div className="w-72 space-y-2 rounded-lg bg-slate-50 p-4 border border-slate-200 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Value:</span>
                <span className="font-semibold text-slate-800">₹{invoice.taxableValue.toFixed(2)}</span>
              </div>
              {!isInterState ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST (2.5%):</span>
                    <span className="font-semibold text-slate-800">₹{invoice.cgstAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST (2.5%):</span>
                    <span className="font-semibold text-slate-800">₹{invoice.sgstAmount.toFixed(2)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-slate-600">
                  <span>IGST (5.0%):</span>
                  <span className="font-semibold text-slate-800">₹{invoice.igstAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-slate-300 pt-2 flex justify-between text-sm font-black text-slate-900">
                <span>Total Amount:</span>
                <span className="text-emerald-700">₹{invoice.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer Terms */}
          <div className="mt-8 border-t pt-4 text-[10px] text-slate-400 flex justify-between">
            <p>Terms: Goods once sold will not be taken back. Subject to Tiruchirappalli jurisdiction.</p>
            <p className="font-semibold text-slate-600">Authorized Signatory for South Snacks Food Factory</p>
          </div>
        </div>
      </div>
    </div>
  );
}
