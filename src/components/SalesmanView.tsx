'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Wifi, WifiOff, Send, CheckCircle2, Clock, Plus, Minus, AlertCircle } from 'lucide-react';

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

  // Finished Goods for ordering
  const finishedProducts = items.filter((it) => it.type === 'FINISHED');

  // Load offline queue from localStorage on mount (Feature 3: Offline Order Capture)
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
      notes: isOnline ? 'Placed via Mobile App' : 'Placed Offline - Synced',
    };

    setIsSubmitting(true);

    if (!isOnline) {
      // Save to Offline Queue (Feature 3)
      const newQueue = [...offlineQueue, { ...payload, id: `OFFLINE-${Date.now()}` }];
      setOfflineQueue(newQueue);
      localStorage.setItem('nitt_offline_orders', JSON.stringify(newQueue));
      setSuccessMsg('⚡ Order saved locally! Will sync automatically when network returns.');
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

      setSuccessMsg('🎉 Order submitted directly to factory desk! No WhatsApp needed.');
      setQuantities({});
      onOrderCreated();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  // Sync Offline Queue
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
      setSuccessMsg('✅ All offline orders successfully synced to factory!');
      onOrderCreated();
    } catch (e: any) {
      alert('Sync error: ' + e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md pb-16">
      {/* Mobile Header */}
      <div className="sticky top-0 z-20 rounded-b-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
              Field Sales Portal (PWA)
            </span>
            <h2 className="text-lg font-black">Salesman Order Entry</h2>
          </div>
          {/* Network Status Toggle / Indicator */}
          <button
            onClick={() => setIsOnline(!isOnline)}
            title="Click to toggle Online/Offline simulation"
            className={`flex items-center space-x-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
              isOnline ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
            }`}
          >
            {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            <span>{isOnline ? 'Online' : 'Offline Mode'}</span>
          </button>
        </div>

        {/* Offline Queue Bar */}
        {offlineQueue.length > 0 && (
          <div className="mt-3 flex items-center justify-between rounded-lg bg-amber-600/90 px-3 py-1.5 text-xs text-white">
            <div className="flex items-center space-x-1.5">
              <Clock className="h-4 w-4" />
              <span>{offlineQueue.length} order(s) stored locally</span>
            </div>
            {isOnline && (
              <button
                onClick={handleSyncOfflineOrders}
                disabled={isSubmitting}
                className="rounded bg-white px-2 py-0.5 font-bold text-amber-800 shadow hover:bg-amber-50"
              >
                Sync Now
              </button>
            )}
          </div>
        )}
      </div>

      {successMsg && (
        <div className="mt-4 flex items-center space-x-2 rounded-xl bg-emerald-100 p-3 text-xs font-semibold text-emerald-800 shadow-sm border border-emerald-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Select Customer Card */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          Select Retailer / Distributor:
        </label>
        <select
          value={selectedCustomerId}
          onChange={(e) => setSelectedCustomerId(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-sm font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
        >
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.stateName} - {c.type})
            </option>
          ))}
        </select>
      </div>

      {/* Products Catalog */}
      <div className="mt-4">
        <h3 className="px-1 text-xs font-bold uppercase tracking-wider text-slate-500">
          Available Products:
        </h3>
        <div className="mt-2 space-y-3">
          {finishedProducts.map((p) => {
            const qty = quantities[p.id] || 0;
            return (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300"
              >
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{p.name}</h4>
                  <p className="text-xs text-slate-500">HSN {p.hsnCode} • GST 5%</p>
                  <p className="mt-1 text-sm font-extrabold text-emerald-700">
                    ₹{p.sellingPrice.toFixed(2)}{' '}
                    <span className="text-[10px] font-normal text-slate-400">/ packet</span>
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">
                    Factory Stock: <span className="font-bold text-slate-700">{p.currentStock}</span> pkts
                  </p>
                </div>

                {/* Stepper Buttons */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleQtyChange(p.id, -10)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    value={qty}
                    onChange={(e) =>
                      setQuantities({ ...quantities, [p.id]: Math.max(0, parseInt(e.target.value) || 0) })
                    }
                    className="h-8 w-16 rounded-lg border border-slate-300 text-center text-sm font-bold text-slate-900"
                  />
                  <button
                    onClick={() => handleQtyChange(p.id, 10)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Bottom Order Summary & Action */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white p-4 shadow-2xl">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Taxable</p>
            <p className="text-lg font-black text-slate-900">₹{calculateTotal().toFixed(2)}</p>
          </div>
          <button
            onClick={handlePlaceOrder}
            disabled={isSubmitting}
            className="inline-flex items-center space-x-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-700 active:scale-95 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{isSubmitting ? 'Placing...' : 'Submit Order'}</span>
          </button>
        </div>
      </div>

      {/* Recent Orders List */}
      <div className="mt-8">
        <h3 className="px-1 text-xs font-bold uppercase tracking-wider text-slate-500">
          My Recent Orders:
        </h3>
        <div className="mt-2 space-y-2">
          {orders.map((ord) => {
            const statusColors: any = {
              SUBMITTED: 'bg-blue-100 text-blue-800',
              APPROVED: 'bg-amber-100 text-amber-800',
              INVOICED: 'bg-purple-100 text-purple-800',
              DISPATCHED: 'bg-emerald-100 text-emerald-800',
              REJECTED: 'bg-red-100 text-red-800',
            };
            return (
              <div key={ord.id} className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{ord.orderNumber}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      statusColors[ord.status] || 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {ord.status}
                  </span>
                </div>
                <p className="mt-1 text-slate-600">{ord.customer.name}</p>
                <div className="mt-2 flex justify-between border-t border-slate-100 pt-1.5 text-slate-500">
                  <span>
                    Items:{' '}
                    {ord.items.map((it: any) => `${it.quantity} pkts ${it.item.name}`).join(', ')}
                  </span>
                  <span className="font-semibold text-slate-700">
                    ₹{ord.items.reduce((s: number, it: any) => s + it.taxableAmount, 0).toFixed(2)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
