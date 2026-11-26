'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Wifi, WifiOff, Send, CheckCircle2, Clock, Plus, Minus } from 'lucide-react';

interface SalesmanViewProps {
  items: any[];
  customers: any[];
  orders: any[];
  onOrderCreated: () => void;
}

export default function SalesmanView({
  items,
  customers,
  orders,
  onOrderCreated,
}: SalesmanViewProps) {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [offlineQueue, setOfflineQueue] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  const finishedProducts = items.filter((it) => it.type === 'FINISHED');

  useEffect(() => {
    const savedQueue = localStorage.getItem('nitt_offline_orders');
    if (savedQueue) {
      try {
        setOfflineQueue(JSON.parse(savedQueue));
      } catch (e) {}
    }

    if (customers.length > 0 && !selectedCustomerId) {
      setSelectedCustomerId(customers[0].id);
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [customers]);

  const handleQtyChange = (itemId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[itemId] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [itemId]: next };
    });
  };

  const calculateTotal = () => {
    return finishedProducts.reduce((sum, it) => {
      const qty = quantities[it.id] || 0;
      return sum + qty * it.sellingPrice;
    }, 0);
  };

  const handlePlaceOrder = async () => {
    if (!selectedCustomerId) {
      alert('Please select a retailer or distributor');
      return;
    }

    const orderItems = finishedProducts
      .filter((it) => (quantities[it.id] || 0) > 0)
      .map((it) => ({
        itemId: it.id,
        quantity: quantities[it.id],
        unitPrice: it.sellingPrice,
      }));

    if (orderItems.length === 0) {
      alert('Please select at least 1 packet to place an order');
      return;
    }

    const payload = {
      customerId: selectedCustomerId,
      items: orderItems,
      notes: isOnline ? 'Placed via Field PWA' : 'Placed Offline - Synced',
    };

    setIsSubmitting(true);

    if (!isOnline) {
      const newQueue = [...offlineQueue, { ...payload, id: `OFFLINE-${Date.now()}` }];
      setOfflineQueue(newQueue);
      localStorage.setItem('nitt_offline_orders', JSON.stringify(newQueue));
      setSuccessMsg('Order saved locally in offline queue. Will sync when network returns.');
      setQuantities({});
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to create order');

      setSuccessMsg('Order submitted directly to factory billing desk.');
      setQuantities({});
      onOrderCreated();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  const handleSyncOfflineOrders = async () => {
    if (offlineQueue.length === 0) return;
    setIsSubmitting(true);

    try {
      for (const order of offlineQueue) {
        await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(order),
        });
      }
      setOfflineQueue([]);
      localStorage.removeItem('nitt_offline_orders');
      setSuccessMsg('All offline orders successfully synced to factory.');
      onOrderCreated();
    } catch (e: any) {
      alert('Sync error: ' + e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-24 text-slate-100">
      {/* Top Banner (Dark Charcoal) */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
              Field Sales Portal (PWA)
            </span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-white">Salesman Order Entry Sheet</h2>
          <p className="text-xs text-slate-400">
            Submit orders directly to factory desk without WhatsApp or phone calls.
          </p>
        </div>

        {/* Network Status Toggle */}
        <div className="mt-4 flex items-center space-x-3 sm:mt-0">
          <button
            onClick={() => setIsOnline(!isOnline)}
            title="Click to toggle network state simulation"
            className={`flex items-center space-x-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
              isOnline
                ? 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400'
                : 'border-amber-500/30 bg-amber-950/40 text-amber-400'
            }`}
          >
            {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            <span>{isOnline ? 'Online' : 'Offline Mode'}</span>
          </button>
        </div>
      </div>

      {/* Offline Queue Notification */}
      {offlineQueue.length > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-amber-500/30 bg-amber-950/30 p-4 text-xs text-amber-200">
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-amber-400" />
            <span>{offlineQueue.length} order(s) stored locally on device</span>
          </div>
          {isOnline && (
            <button
              onClick={handleSyncOfflineOrders}
              disabled={isSubmitting}
              className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-black shadow hover:bg-amber-400"
            >
              Sync to Factory Now
            </button>
          )}
        </div>
      )}

      {successMsg && (
        <div className="flex items-center space-x-2 rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Select Customer Card */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        <label className="block text-xs font-semibold text-slate-400">
          Select Retailer or Distributor:
        </label>
        <select
          value={selectedCustomerId}
          onChange={(e) => setSelectedCustomerId(e.target.value)}
          className="mt-2 w-full rounded-xl border border-[#232834] bg-[#181c24] p-3 text-sm font-medium text-white focus:border-indigo-500 focus:outline-none cursor-pointer"
        >
          {customers.map((c) => (
            <option key={c.id} value={c.id} className="bg-slate-900 text-white">
              {c.name} ({c.stateName} - {c.type}) • Code: {c.code}
            </option>
          ))}
        </select>
      </div>

      {/* Products Catalog as Excel-Style Order Table */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        <h3 className="text-sm font-bold text-white border-b border-[#222733] pb-3">
          Product Catalog & Order Stepper
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#222733] text-slate-400">
                <th className="py-2.5 px-3">Product Description</th>
                <th className="py-2.5 px-3">HSN Code</th>
                <th className="py-2.5 px-3 text-right">Factory Stock</th>
                <th className="py-2.5 px-3 text-right">Unit Price</th>
                <th className="py-2.5 px-3 text-center">Order Quantity</th>
                <th className="py-2.5 px-3 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222733]">
              {finishedProducts.map((p) => {
                const qty = quantities[p.id] || 0;
                const lineTotal = qty * p.sellingPrice;

                return (
                  <tr key={p.id} className="hover:bg-[#181c24]/50 transition">
                    <td className="py-3 px-3">
                      <span className="font-semibold text-white">{p.name}</span>
                      <p className="text-[10px] text-slate-500">GST 5% included</p>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-400">{p.hsnCode}</td>
                    <td className="py-3 px-3 text-right font-medium text-slate-300">
                      {p.currentStock} pkts
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-emerald-400">
                      ₹{p.sellingPrice.toFixed(2)}
                    </td>

                    {/* Stepper Controls */}
                    <td className="py-3 px-3">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleQtyChange(p.id, -10)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#2b3240] bg-[#181c24] text-slate-300 hover:bg-[#232834]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          value={qty}
                          onChange={(e) =>
                            setQuantities({
                              ...quantities,
                              [p.id]: Math.max(0, parseInt(e.target.value) || 0),
                            })
                          }
                          className="h-7 w-16 rounded-lg border border-[#2b3240] bg-[#181c24] text-center text-xs font-bold text-white focus:outline-none focus:border-indigo-500"
                        />
                        <button
                          onClick={() => handleQtyChange(p.id, 10)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#2b3240] bg-[#181c24] text-slate-300 hover:bg-[#232834]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-right font-bold text-white">
                      ₹{lineTotal.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating Bottom Bar (Dark Mode) */}
      <div className="fixed bottom-0 left-16 right-0 z-30 border-t border-[#222733] bg-[#0d0f12]/95 p-4 backdrop-blur shadow-2xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold text-slate-400">Total Taxable Value</span>
            <p className="text-xl font-bold text-white">₹{calculateTotal().toFixed(2)}</p>
          </div>
          <button
            onClick={handlePlaceOrder}
            disabled={isSubmitting}
            className="inline-flex items-center space-x-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{isSubmitting ? 'Submitting...' : 'Submit Order to Factory'}</span>
          </button>
        </div>
      </div>

      {/* Recent Orders Sheet */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        <h3 className="text-sm font-bold text-white border-b border-[#222733] pb-3">
          My Order History & Real-Time Status
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#222733] text-slate-400">
                <th className="py-2.5 px-3">Order Number</th>
                <th className="py-2.5 px-3">Retailer / Distributor</th>
                <th className="py-2.5 px-3">Items Ordered</th>
                <th className="py-2.5 px-3 text-right">Taxable Total</th>
                <th className="py-2.5 px-3 text-center">Lifecycle Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222733]">
              {orders.map((ord) => {
                const statusStyles: any = {
                  SUBMITTED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
                  APPROVED: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
                  INVOICED: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
                  DISPATCHED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                  REJECTED: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
                };

                return (
                  <tr key={ord.id} className="hover:bg-[#181c24]/50 transition">
                    <td className="py-3 px-3 font-semibold text-white">{ord.orderNumber}</td>
                    <td className="py-3 px-3 font-medium text-slate-300">{ord.customer.name}</td>
                    <td className="py-3 px-3 text-slate-400">
                      {ord.items.map((it: any) => `${it.quantity} pkts ${it.item.name}`).join(', ')}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-white">
                      ₹
                      {ord.items
                        .reduce((s: number, it: any) => s + it.taxableAmount, 0)
                        .toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                          statusStyles[ord.status] || 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
