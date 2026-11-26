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
    const current = quantities[itemId] || 0;
    const next = Math.max(0, current + delta);
    setQuantities({ ...quantities, [itemId]: next });
  };

  const calculateTotal = () => {
    return finishedProducts.reduce((sum, p) => {
      const q = quantities[p.id] || 0;
      return sum + q * p.sellingPrice;
    }, 0);
  };

  const handlePlaceOrder = async () => {
    const orderedItems = Object.entries(quantities)
      .filter(([_, qty]) => qty > 0)
      .map(([itemId, quantity]) => ({
        itemId,
        quantity,
      }));

    if (orderedItems.length === 0) {
      alert('Please select order quantities for at least one snack product.');
      return;
    }

    if (!selectedCustomerId) {
      alert('Please select a retailer or distributor.');
      return;
    }

    const orderPayload = {
      customerId: selectedCustomerId,
      items: orderedItems,
      notes: 'Captured via Field Sales Portal',
    };

    // Offline order queue handling
    if (!isOnline) {
      const updatedQueue = [...offlineQueue, { ...orderPayload, createdAt: new Date() }];
      setOfflineQueue(updatedQueue);
      localStorage.setItem('nitt_offline_orders', JSON.stringify(updatedQueue));
      setSuccessMsg('Offline mode: Order saved locally on device. Will auto-sync when online.');
      setQuantities({});
      setTimeout(() => setSuccessMsg(''), 4000);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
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
    <div className="mx-auto max-w-4xl space-y-6 pb-28 text-black font-normal">
      {/* Top Banner */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-medium text-black">
              Field Sales Portal (PWA)
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-medium text-black">Salesman Order Entry Sheet</h2>
          <p className="mt-0.5 text-sm text-slate-700 font-normal">
            Submit orders directly to factory desk without WhatsApp or phone calls.
          </p>
        </div>

        {/* Network Status Toggle */}
        <div className="mt-4 flex items-center space-x-3 sm:mt-0">
          <button
            onClick={() => setIsOnline(!isOnline)}
            title="Click to toggle network state simulation"
            className={`flex items-center space-x-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium border transition ${
              isOnline
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
            <span>{isOnline ? 'Online' : 'Offline Mode'}</span>
          </button>
        </div>
      </div>

      {/* Offline Queue Notification */}
      {offlineQueue.length > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 font-normal">
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-amber-700" />
            <span>{offlineQueue.length} order(s) stored locally on device</span>
          </div>
          {isOnline && (
            <button
              onClick={handleSyncOfflineOrders}
              disabled={isSubmitting}
              className="rounded-lg bg-black px-3.5 py-1.5 text-xs font-medium text-white shadow hover:bg-slate-800"
            >
              Sync to Factory Now
            </button>
          )}
        </div>
      )}

      {successMsg && (
        <div className="flex items-center space-x-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Select Customer Card */}
      <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm">
        <label className="block text-sm font-medium text-black">
          Select Retailer or Distributor:
        </label>
        <select
          value={selectedCustomerId}
          onChange={(e) => setSelectedCustomerId(e.target.value)}
          className="mt-2 w-full rounded-xl border border-[#dedad2] bg-[#fbf9f5] p-3 text-sm font-medium text-black focus:border-black focus:outline-none cursor-pointer"
        >
          {customers.map((c) => (
            <option key={c.id} value={c.id} className="bg-white text-black">
              {c.name} ({c.stateName} - {c.type}) • Code: {c.code}
            </option>
          ))}
        </select>
      </div>

      {/* Products Catalog as Excel-Style Order Table */}
      <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm">
        <h3 className="text-base font-medium text-black border-b border-[#ece8df] pb-3">
          Product Catalog & Order Stepper
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#ece8df] text-slate-700 font-medium">
                <th className="py-3 px-3">Product Description</th>
                <th className="py-3 px-3">HSN Code</th>
                <th className="py-3 px-3 text-right">Factory Stock</th>
                <th className="py-3 px-3 text-right">Unit Price</th>
                <th className="py-3 px-3 text-center">Order Quantity</th>
                <th className="py-3 px-3 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece8df]">
              {finishedProducts.map((p) => {
                const qty = quantities[p.id] || 0;
                const lineTotal = qty * p.sellingPrice;

                return (
                  <tr key={p.id} className="hover:bg-[#fbf9f5] transition">
                    <td className="py-3.5 px-3">
                      <span className="font-medium text-black block">{p.name}</span>
                      <p className="text-xs text-slate-600">GST 5% included</p>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-700">{p.hsnCode}</td>
                    <td className="py-3.5 px-3 text-right font-medium text-slate-800">
                      {p.currentStock} pkts
                    </td>
                    <td className="py-3.5 px-3 text-right font-semibold text-black">
                      ₹{p.sellingPrice.toFixed(2)}
                    </td>

                    {/* Stepper Controls */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleQtyChange(p.id, -10)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dedad2] bg-[#fbf9f5] text-black hover:bg-slate-200 transition"
                        >
                          <Minus className="h-4 w-4" />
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
                          className="h-8 w-20 rounded-lg border border-[#dedad2] bg-white text-center text-sm font-semibold text-black focus:outline-none focus:border-black"
                        />
                        <button
                          onClick={() => handleQtyChange(p.id, 10)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dedad2] bg-[#fbf9f5] text-black hover:bg-slate-200 transition"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right font-medium text-black">
                      ₹{lineTotal.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating Bottom Bar (Warm White) */}
      <div className="fixed bottom-0 left-16 right-0 z-30 border-t border-[#dedad2] bg-white/95 p-4 backdrop-blur shadow-2xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-600 block">Total Taxable Value</span>
            <p className="text-2xl font-medium text-black">₹{calculateTotal().toFixed(2)}</p>
          </div>
          <button
            onClick={handlePlaceOrder}
            disabled={isSubmitting}
            className="inline-flex items-center space-x-2 rounded-xl bg-black px-7 py-3 text-sm font-medium text-white shadow-md hover:bg-slate-800 disabled:opacity-50 transition"
          >
            <Send className="h-4 w-4" />
            <span>{isSubmitting ? 'Submitting...' : 'Submit Order to Factory'}</span>
          </button>
        </div>
      </div>

      {/* Recent Orders Sheet */}
      <div className="rounded-3xl border border-[#dedad2] bg-[#ffffff] p-6 shadow-sm">
        <h3 className="text-base font-medium text-black border-b border-[#ece8df] pb-3">
          My Order History & Real-Time Status
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#ece8df] text-slate-700 font-medium">
                <th className="py-3 px-3">Order Number</th>
                <th className="py-3 px-3">Retailer / Distributor</th>
                <th className="py-3 px-3">Items Ordered</th>
                <th className="py-3 px-3 text-right">Taxable Total</th>
                <th className="py-3 px-3 text-center">Lifecycle Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece8df]">
              {orders.map((ord) => {
                const statusStyles: any = {
                  SUBMITTED: 'bg-blue-50 text-blue-900 border-blue-200',
                  APPROVED: 'bg-amber-50 text-amber-900 border-amber-200',
                  INVOICED: 'bg-purple-50 text-purple-900 border-purple-200',
                  DISPATCHED: 'bg-emerald-50 text-emerald-900 border-emerald-200',
                  REJECTED: 'bg-rose-50 text-rose-900 border-rose-200',
                };

                return (
                  <tr key={ord.id} className="hover:bg-[#fbf9f5] transition">
                    <td className="py-3.5 px-3 font-semibold text-black">{ord.orderNumber}</td>
                    <td className="py-3.5 px-3 font-medium text-slate-800">{ord.customer.name}</td>
                    <td className="py-3.5 px-3 text-slate-700">
                      {ord.items.map((it: any) => `${it.quantity} pkts ${it.item.name}`).join(', ')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-medium text-black">
                      ₹
                      {ord.items
                        .reduce((s: number, it: any) => s + it.taxableAmount, 0)
                        .toFixed(2)}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                          statusStyles[ord.status] || 'bg-slate-100 text-slate-800'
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
