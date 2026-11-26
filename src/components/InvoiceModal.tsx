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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#dedad2] bg-white shadow-2xl text-black">
        {/* Modal Controls */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#dedad2] bg-[#faf8f5] px-6 py-4">
          <div className="flex items-center space-x-2">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
              GST Compliant Tax Invoice
            </span>
            <span className="text-xs font-mono text-slate-600 font-semibold">
              {invoice.invoiceNumber}
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center space-x-1.5 rounded-xl border border-[#dedad2] bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-[#faf8f5] transition"
            >
              <Printer className="h-3.5 w-3.5 text-slate-700" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={handleWhatsAppShare}
              className="inline-flex items-center space-x-1.5 rounded-xl bg-black px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-slate-800 transition"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>WhatsApp Share</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-[#dedad2] hover:text-black transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Tax Invoice Container */}
        <div id="printable-invoice" className="p-8 text-black bg-white">
          {/* Header */}
          <div className="flex justify-between border-b border-[#dedad2] pb-6">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-black">
                SOUTH SNACKS FOOD FACTORY
              </h1>
              <p className="text-xs text-slate-600 font-normal">Traditional Packaged Foods Unit</p>
              <p className="mt-1 text-xs text-slate-600 font-normal">
                Plot 42, SIDCO Industrial Estate, Tiruchirappalli, Tamil Nadu - 620015
              </p>
              <p className="text-xs font-medium text-slate-800">
                GSTIN: 33AAAAA9999A1Z1 | State: 33-Tamil Nadu
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-md bg-slate-100 border border-[#dedad2] px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">
                TAX INVOICE
              </span>
              <p className="mt-2 text-sm font-bold text-black">
                Invoice No: {invoice.invoiceNumber}
              </p>
              <p className="text-xs text-slate-600">
                Date: {new Date(invoice.invoiceDate).toLocaleDateString('en-IN')}
              </p>
              <p className="text-xs text-slate-600">
                Place of Supply: <span className="font-semibold text-black">{invoice.placeOfSupply}</span>
              </p>
            </div>
          </div>

          {/* Bill To */}
          <div className="mt-6 rounded-2xl bg-[#faf8f5] p-4 border border-[#dedad2]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Bill To / Consignee:
            </h3>
            <p className="mt-1 text-sm font-bold text-black">{invoice.customer.name}</p>
            <p className="text-xs text-slate-700 font-normal">{invoice.customer.address}</p>
            <p className="text-xs font-normal text-slate-600">
              State: {invoice.customer.stateName} (Code: {invoice.customer.stateCode})
            </p>
            {invoice.customer.gstin && (
              <p className="text-xs font-semibold text-black mt-1">
                GSTIN: {invoice.customer.gstin}
              </p>
            )}
          </div>

          {/* Items Table */}
          <table className="mt-6 w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#dedad2] text-slate-600 bg-[#faf8f5]">
                <th className="py-2.5 px-3 font-semibold text-black">#</th>
                <th className="py-2.5 px-3 font-semibold text-black">Item Description</th>
                <th className="py-2.5 px-3 font-semibold text-black">HSN</th>
                <th className="py-2.5 px-3 text-right font-semibold text-black">Qty</th>
                <th className="py-2.5 px-3 text-right font-semibold text-black">Rate (₹)</th>
                <th className="py-2.5 px-3 text-right font-semibold text-black">Taxable (₹)</th>
                {!isInterState ? (
                  <>
                    <th className="py-2.5 px-3 text-right font-semibold text-black">CGST (2.5%)</th>
                    <th className="py-2.5 px-3 text-right font-semibold text-black">SGST (2.5%)</th>
                  </>
                ) : (
                  <th className="py-2.5 px-3 text-right font-semibold text-black">IGST (5.0%)</th>
                )}
                <th className="py-2.5 px-3 text-right font-semibold text-black">Total (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dedad2]">
              {invoice.items.map((it: any, idx: number) => (
                <tr key={it.id || idx} className="hover:bg-[#faf8f5]">
                  <td className="py-3 px-3 text-slate-600">{idx + 1}</td>
                  <td className="py-3 px-3 font-semibold text-black">{it.item.name}</td>
                  <td className="py-3 px-3 font-mono text-slate-600 text-xs">{it.hsnCode}</td>
                  <td className="py-3 px-3 text-right font-medium text-black">{it.quantity} pkts</td>
                  <td className="py-3 px-3 text-right text-slate-700">₹{it.unitPrice.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right font-medium text-black">₹{it.taxableValue.toFixed(2)}</td>
                  {!isInterState ? (
                    <>
                      <td className="py-3 px-3 text-right text-slate-600">₹{it.cgstAmount.toFixed(2)}</td>
                      <td className="py-3 px-3 text-right text-slate-600">₹{it.sgstAmount.toFixed(2)}</td>
                    </>
                  ) : (
                    <td className="py-3 px-3 text-right text-slate-600">₹{it.igstAmount.toFixed(2)}</td>
                  )}
                  <td className="py-3 px-3 text-right font-bold text-black">
                    ₹{it.totalAmount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals Summary */}
          <div className="mt-6 flex justify-end">
            <div className="w-72 space-y-2 rounded-2xl bg-[#faf8f5] p-4 border border-[#dedad2] text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Value:</span>
                <span className="font-semibold text-black">₹{invoice.taxableValue.toFixed(2)}</span>
              </div>
              {!isInterState ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST (2.5%):</span>
                    <span className="font-semibold text-black">₹{invoice.cgstAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST (2.5%):</span>
                    <span className="font-semibold text-black">₹{invoice.sgstAmount.toFixed(2)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-slate-600">
                  <span>IGST (5.0%):</span>
                  <span className="font-semibold text-black">₹{invoice.igstAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-[#dedad2] pt-2 flex justify-between text-sm font-bold text-black">
                <span>Total Amount:</span>
                <span className="text-black font-extrabold">₹{invoice.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer Terms */}
          <div className="mt-8 border-t border-[#dedad2] pt-4 text-xs text-slate-500 flex justify-between">
            <p>Terms: Goods once sold will not be taken back. Subject to Tiruchirappalli jurisdiction.</p>
            <p className="font-semibold text-slate-700">Authorized Signatory for South Snacks Food Factory</p>
          </div>
        </div>
      </div>
    </div>
  );
}
