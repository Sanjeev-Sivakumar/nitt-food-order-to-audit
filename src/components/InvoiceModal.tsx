'use client';

import React from 'react';
import { X, Printer, Share2 } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#222733] bg-[#12151b] shadow-2xl text-slate-100">
        {/* Modal Controls */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#222733] bg-[#161a22] px-6 py-4">
          <div className="flex items-center space-x-2">
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
              GST Compliant Tax Invoice
            </span>
            <span className="text-xs font-mono text-slate-400">
              {invoice.invoiceNumber}
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center space-x-1.5 rounded-xl border border-[#2b3240] bg-[#181c24] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-[#232834]"
            >
              <Printer className="h-3.5 w-3.5 text-slate-400" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={handleWhatsAppShare}
              className="inline-flex items-center space-x-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-emerald-500"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>WhatsApp Share</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-[#181c24] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Tax Invoice Container */}
        <div id="printable-invoice" className="p-8 text-slate-200">
          {/* Header */}
          <div className="flex justify-between border-b border-[#222733] pb-6">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                SOUTH SNACKS FOOD FACTORY
              </h1>
              <p className="text-xs text-slate-400">Traditional Packaged Foods Unit</p>
              <p className="mt-1 text-xs text-slate-400">
                Plot 42, SIDCO Industrial Estate, Tiruchirappalli, Tamil Nadu - 620015
              </p>
              <p className="text-xs font-semibold text-slate-300">
                GSTIN: 33AAAAA9999A1Z1 | State: 33-Tamil Nadu
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-md bg-indigo-600/30 border border-indigo-500/40 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-300">
                TAX INVOICE
              </span>
              <p className="mt-2 text-sm font-bold text-white">
                Invoice No: {invoice.invoiceNumber}
              </p>
              <p className="text-xs text-slate-400">
                Date: {new Date(invoice.invoiceDate).toLocaleDateString('en-IN')}
              </p>
              <p className="text-xs text-slate-400">
                Place of Supply: <span className="font-semibold text-slate-200">{invoice.placeOfSupply}</span>
              </p>
            </div>
          </div>

          {/* Bill To */}
          <div className="mt-6 rounded-2xl bg-[#181c24] p-4 border border-[#222733]">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Bill To / Consignee:
            </h3>
            <p className="mt-1 text-sm font-bold text-white">{invoice.customer.name}</p>
            <p className="text-xs text-slate-300">{invoice.customer.address}</p>
            <p className="text-xs font-medium text-slate-400">
              State: {invoice.customer.stateName} (Code: {invoice.customer.stateCode})
            </p>
            {invoice.customer.gstin && (
              <p className="text-xs font-semibold text-indigo-300">
                GSTIN: {invoice.customer.gstin}
              </p>
            )}
          </div>

          {/* Items Table */}
          <table className="mt-6 w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#222733] text-slate-400">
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
            <tbody className="divide-y divide-[#222733]">
              {invoice.items.map((it: any, idx: number) => (
                <tr key={it.id || idx}>
                  <td className="py-3 px-3 text-slate-400">{idx + 1}</td>
                  <td className="py-3 px-3 font-semibold text-white">{it.item.name}</td>
                  <td className="py-3 px-3 font-mono text-slate-400">{it.hsnCode}</td>
                  <td className="py-3 px-3 text-right font-medium">{it.quantity} pkts</td>
                  <td className="py-3 px-3 text-right">₹{it.unitPrice.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right font-medium">₹{it.taxableValue.toFixed(2)}</td>
                  {!isInterState ? (
                    <>
                      <td className="py-3 px-3 text-right text-slate-400">₹{it.cgstAmount.toFixed(2)}</td>
                      <td className="py-3 px-3 text-right text-slate-400">₹{it.sgstAmount.toFixed(2)}</td>
                    </>
                  ) : (
                    <td className="py-3 px-3 text-right text-slate-400">₹{it.igstAmount.toFixed(2)}</td>
                  )}
                  <td className="py-3 px-3 text-right font-bold text-white">
                    ₹{it.totalAmount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals Summary */}
          <div className="mt-6 flex justify-end">
            <div className="w-72 space-y-2 rounded-2xl bg-[#181c24] p-4 border border-[#222733] text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Taxable Value:</span>
                <span className="font-semibold text-white">₹{invoice.taxableValue.toFixed(2)}</span>
              </div>
              {!isInterState ? (
                <>
                  <div className="flex justify-between text-slate-400">
                    <span>CGST (2.5%):</span>
                    <span className="font-semibold text-white">₹{invoice.cgstAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>SGST (2.5%):</span>
                    <span className="font-semibold text-white">₹{invoice.sgstAmount.toFixed(2)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-slate-400">
                  <span>IGST (5.0%):</span>
                  <span className="font-semibold text-white">₹{invoice.igstAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-[#2b3240] pt-2 flex justify-between text-sm font-bold text-white">
                <span>Total Amount:</span>
                <span className="text-emerald-400">₹{invoice.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer Terms */}
          <div className="mt-8 border-t border-[#222733] pt-4 text-[10px] text-slate-500 flex justify-between">
            <p>Terms: Goods once sold will not be taken back. Subject to Tiruchirappalli jurisdiction.</p>
            <p className="font-semibold text-slate-400">Authorized Signatory for South Snacks Food Factory</p>
          </div>
        </div>
      </div>
    </div>
  );
}
