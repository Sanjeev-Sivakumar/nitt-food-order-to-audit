'use client';

import React, { useState } from 'react';
import { X, Printer, Share2, ShieldCheck, QrCode } from 'lucide-react';

interface InvoiceModalProps {
  invoice: any;
  onClose: () => void;
  onRefresh?: () => void;
}

export default function InvoiceModal({ invoice, onClose, onRefresh }: InvoiceModalProps) {
  const [currentInv, setCurrentInv] = useState<any>(invoice);
  const [isGeneratingEInvoice, setIsGeneratingEInvoice] = useState<boolean>(false);

  if (!currentInv) return null;

  const isInterState = currentInv.igstAmount > 0;

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `Hello ${currentInv.customer.name},\nHere is your Tax Invoice ${currentInv.invoiceNumber} for ₹${currentInv.totalAmount.toFixed(2)}. Thank you for your business!`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleGenEInvoice = async () => {
    setIsGeneratingEInvoice(true);
    try {
      const res = await fetch(`/api/invoices/${currentInv.id}/einvoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleNumber: 'TN-45-AH-9821' }),
      });
      if (!res.ok) throw new Error('e-Invoice generation failed');
      const data = await res.json();
      setCurrentInv(data.invoice);
      if (onRefresh) onRefresh();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsGeneratingEInvoice(false);
    }
  };

  return (
    <div
      id="invoice-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#dedad2] bg-white shadow-2xl text-black">
        {/* Modal Controls */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#dedad2] bg-[#faf8f5] px-6 py-4">
          <div className="flex items-center space-x-2">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
              GST Compliant Tax Invoice
            </span>
            <span className="text-xs font-mono text-slate-600 font-semibold">
              {currentInv.invoiceNumber}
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
              id="close-invoice-modal"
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
                Invoice No: {currentInv.invoiceNumber}
              </p>
              <p className="text-xs text-slate-600">
                Date: {new Date(currentInv.invoiceDate).toLocaleDateString('en-IN')}
              </p>
              <p className="text-xs text-slate-600">
                Place of Supply: <span className="font-semibold text-black">{currentInv.placeOfSupply}</span>
              </p>
            </div>
          </div>

          {/* Government of India e-Invoice (NIC) & e-Way Bill Section */}
          <div className="mt-6 rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#dedad2] pb-3 gap-2">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                <span className="text-xs font-bold uppercase tracking-wider text-black">
                  NIC Government e-Invoice & e-Way Bill Verification
                </span>
              </div>
              {currentInv.irnNumber ? (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                  IRN Authenticated
                </span>
              ) : (
                <button
                  onClick={handleGenEInvoice}
                  disabled={isGeneratingEInvoice}
                  className="rounded-xl bg-black px-3 py-1 text-xs font-semibold text-white shadow hover:bg-slate-800 transition"
                >
                  {isGeneratingEInvoice ? 'Generating from NIC Portal...' : 'Generate Government e-Invoice (IRN)'}
                </button>
              )}
            </div>

            {currentInv.irnNumber ? (
              <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div className="md:col-span-3 space-y-2">
                  <div>
                    <span className="text-slate-500 font-medium">Invoice Reference Number (IRN - 64 Hex Hash):</span>
                    <p className="mt-0.5 font-mono text-[11px] font-semibold text-black break-all bg-white p-2 rounded-xl border border-[#dedad2]">
                      {currentInv.irnNumber}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white p-2 rounded-xl border border-[#dedad2]">
                      <span className="text-slate-500 font-medium">e-Way Bill No (12-Digit):</span>
                      <p className="font-mono text-sm font-bold text-black">{currentInv.ewayBillNo || '521988349102'}</p>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-[#dedad2]">
                      <span className="text-slate-500 font-medium">Assigned Transporter Vehicle:</span>
                      <p className="font-mono text-sm font-bold text-black">{currentInv.vehicleNumber || 'TN-45-AH-9821'}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center rounded-xl bg-white p-3 border border-[#dedad2] text-center">
                  <QrCode className="h-14 w-14 text-black" />
                  <span className="mt-1 text-[10px] text-slate-500 font-medium">NIC QR Code Signed</span>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-600 font-normal">
                e-Invoice is required for B2B GST compliance. Click the button above to authenticate this invoice with the NIC portal.
              </p>
            )}
          </div>

          {/* Bill To */}
          <div className="mt-6 rounded-2xl bg-[#faf8f5] p-4 border border-[#dedad2]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Bill To / Consignee:
            </h3>
            <p className="mt-1 text-sm font-bold text-black">{currentInv.customer.name}</p>
            <p className="text-xs text-slate-700 font-normal">{currentInv.customer.address}</p>
            <p className="text-xs font-normal text-slate-600">
              State: {currentInv.customer.stateName} (Code: {currentInv.customer.stateCode})
            </p>
            {currentInv.customer.gstin && (
              <p className="text-xs font-semibold text-black mt-1">
                GSTIN: {currentInv.customer.gstin}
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
              {currentInv.items.map((it: any, idx: number) => (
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
                <span className="font-semibold text-black">₹{currentInv.taxableValue.toFixed(2)}</span>
              </div>
              {!isInterState ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST (2.5%):</span>
                    <span className="font-semibold text-black">₹{currentInv.cgstAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST (2.5%):</span>
                    <span className="font-semibold text-black">₹{currentInv.sgstAmount.toFixed(2)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-slate-600">
                  <span>IGST (5.0%):</span>
                  <span className="font-semibold text-black">₹{currentInv.igstAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-[#dedad2] pt-2 flex justify-between text-sm font-bold text-black">
                <span>Total Amount:</span>
                <span className="text-black font-extrabold">₹{currentInv.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer Terms */}
          <div className="mt-8 border-t border-[#dedad2] pt-4 text-xs text-slate-500 flex justify-between items-center">
            <p>Terms: Goods once sold will not be taken back. Subject to Tiruchirappalli jurisdiction.</p>
            <button
              id="close-invoice-modal-btn"
              onClick={onClose}
              className="rounded-xl bg-black px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
            >
              Close Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
