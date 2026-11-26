'use client';

import React, { useState, useEffect } from 'react';
import { Factory, AlertTriangle, CheckCircle, Package, Flame, Clock, Languages, BrainCircuit } from 'lucide-react';

interface ProductionViewProps {
  items: any[];
  boms: any[];
  orders?: any[];
  onProductionCompleted: () => void;
}

export default function ProductionView({
  items,
  boms,
  orders = [],
  onProductionCompleted,
}: ProductionViewProps) {
  const [selectedBomId, setSelectedBomId] = useState<string>(boms[0]?.id || '');
  const [actualOutput, setActualOutput] = useState<number>(188);
  const [damagedPouches, setDamagedPouches] = useState<number>(6);
  const [cartonsUsed, setCartonsUsed] = useState<number>(9);
  const [labourCost, setLabourCost] = useState<number>(1200);
  const [powerGasCost, setPowerGasCost] = useState<number>(600);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [lastRunResult, setLastRunResult] = useState<any>(null);
  const [isTamil, setIsTamil] = useState<boolean>(false);
  const [mrpData, setMrpData] = useState<any>(null);

  const activeBom = boms.find((b) => b.id === selectedBomId) || boms[0];

  const [actualQuantities, setActualQuantities] = useState<{ [key: string]: number }>({
    'RAW-FLOUR-RICE': 40.0,
    'RAW-OIL-COOKING': 10.5, // 0.5L over standard (+5%)
    'RAW-SPICE-MIX': 1.2,
  });

  useEffect(() => {
    fetch('/api/ml/predict?type=demand')
      .then((res) => res.json())
      .then((data) => setMrpData(data))
      .catch(console.error);
  }, []);

  const t = (en: string, ta: string) => (isTamil ? ta : en);

  // Stretch Goal: Production Planning from Pending Orders ("to fulfil today's orders, make 2 batches")
  const activeFinishedItem = items.find(
    (it) => it.id === activeBom?.finishedItemId || it.code === activeBom?.finishedItem?.code
  );
  const pendingOrdersForProduct = orders.filter((o) => o.status === 'SUBMITTED' || o.status === 'APPROVED');
  const totalPendingDemand = pendingOrdersForProduct.reduce((acc, ord) => {
    const matching = ord.items?.filter(
      (it: any) => it.itemId === activeBom?.finishedItemId || it.item?.id === activeBom?.finishedItemId
    ) || [];
    return acc + matching.reduce((sum: number, it: any) => sum + it.quantity, 0);
  }, 0);

  const currentFgStock = activeFinishedItem?.currentStock || 0;
  const netShortfall = Math.max(0, totalPendingDemand - currentFgStock);
  const stdBatchYield = activeBom?.batchOutputQty || 200;
  const recommendedBatches = netShortfall > 0 ? Math.ceil(netShortfall / stdBatchYield) : (totalPendingDemand > 0 ? 1 : 1);

  const handleApplyOrderProductionPlan = (numBatches: number) => {
    if (!activeBom) return;
    const scaledQuantities: { [key: string]: number } = {};
    activeBom.items.forEach((bItem: any) => {
      scaledQuantities[bItem.rawItem.code] = parseFloat((bItem.standardQty * numBatches).toFixed(1));
    });
    setActualQuantities(scaledQuantities);
    setActualOutput(stdBatchYield * numBatches);
    setCartonsUsed(Math.ceil((stdBatchYield * numBatches) / 20));
    setLabourCost(1200 * numBatches);
    setPowerGasCost(600 * numBatches);
    setDamagedPouches(Math.max(4, Math.round(3 * numBatches)));
  };

  const calculateIngredientVariance = (actual: number, std: number) => {
    if (!std) return { pct: 0, flagged: false };
    const pct = ((actual - std) / std) * 100;
    return {
      pct: parseFloat(pct.toFixed(1)),
      flagged: Math.abs(pct) > 3.0,
    };
  };

  const expectedOutput = activeBom?.batchOutputQty || 200;
  const yieldVariance = calculateIngredientVariance(actualOutput, expectedOutput);

  const handleExecuteRun = async () => {
    if (!activeBom) return;

    const consumedItems = activeBom.items.map((bItem: any) => ({
      rawItemId: bItem.rawItemId,
      actualQty:
        actualQuantities[bItem.rawItem.code] !== undefined
          ? actualQuantities[bItem.rawItem.code]
          : bItem.standardQty,
    }));

    const payload = {
      bomId: activeBom.id,
      actualOutputQty: Number(actualOutput),
      damagedPouchesQty: Number(damagedPouches),
      cartonsUsedQty: Number(cartonsUsed),
      consumedItems,
      labourCost: Number(labourCost),
      powerGasCost: Number(powerGasCost),
      notes: 'Logged from floor supervisor terminal',
    };

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/production/runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Production run execution failed');

      const data = await res.json();
      setLastRunResult(data);
      onProductionCompleted();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 text-black">
      {/* Top Banner (Warm White Theme with Tamil toggle) */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-black border border-[#dedad2]">
            {t('Floor Tablet Terminal', 'உற்பத்தி தளம்')}
          </span>
          <h2 className="mt-2 text-xl font-bold text-black">
            {t('Production Run & BOM Variance Logger', 'உற்பத்தி மற்றும் மூலப்பொருள் கணக்கீடு')}
          </h2>
          <p className="mt-1 text-sm font-normal text-slate-600">
            {t(
              'Tracks planned vs actual consumption, flags variances beyond 3%, and auto-updates stock ledger.',
              'திட்டமிடப்பட்ட மற்றும் உண்மையான பயன்பாடு, விரய எச்சரிக்கை.'
            )}
          </p>
        </div>

        <button
          onClick={() => setIsTamil(!isTamil)}
          className="mt-4 sm:mt-0 inline-flex items-center space-x-2 rounded-xl border border-[#dedad2] bg-[#faf8f5] px-4 py-2 text-xs font-semibold text-black hover:bg-[#f0ede6] transition"
        >
          <Languages className="h-4 w-4 text-slate-700" />
          <span>{isTamil ? 'Switch to English' : 'Switch to Tamil'}</span>
        </button>
      </div>

      {/* Stretch Goal: Production Planning from Pending Orders */}
      <div className="rounded-3xl border border-[#dedad2] bg-[#faf8f5] p-6 shadow-sm">
        <div className="flex flex-col justify-between sm:flex-row sm:items-center border-b border-[#dedad2] pb-3 gap-2">
          <div className="flex items-center space-x-2">
            <Package className="h-4 w-4 text-black" />
            <h3 className="text-sm font-bold text-black">
              {t(
                "Order-Driven Production Planning Engine",
                "ஆர்டர் சார்ந்த உற்பத்தி திட்டமிடல்"
              )}
            </h3>
          </div>
          <span className="rounded-full bg-white border border-[#dedad2] px-3 py-1 text-xs font-semibold text-black">
            {t(
              `Pending Orders: ${totalPendingDemand} pkts | Warehouse Stock: ${currentFgStock} pkts`,
              `நிலுவை ஆர்டர்கள்: ${totalPendingDemand} | சேமிப்பு: ${currentFgStock}`
            )}
          </span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-black">
              {t(
                `To fulfil today's orders, make ${recommendedBatches} ${recommendedBatches === 1 ? 'batch' : 'batches'} (${recommendedBatches * stdBatchYield} pkts output)`,
                `இன்றைய ஆர்டர்களை பூர்த்தி செய்ய, ${recommendedBatches} தொகுதிகள் (${recommendedBatches * stdBatchYield} பாக்கெட்டுகள்) தயாரிக்கவும்`
              )}
            </p>
            <p className="text-xs text-slate-600 font-normal">
              {t(
                `Net shortfall is ${netShortfall} packets against standard batch yield of ${stdBatchYield} pkts per recipe cycle.`,
                `ஒரு தொகுதிக்கு ${stdBatchYield} பாக்கெட்டுகள் அடிப்படையில் நிகர பற்றாக்குறை ${netShortfall} பாக்கெட்டுகள்.`
              )}
            </p>
          </div>

          <button
            onClick={() => handleApplyOrderProductionPlan(recommendedBatches)}
            className="inline-flex items-center space-x-2 rounded-xl bg-black px-4 py-2.5 text-xs font-semibold text-white shadow hover:bg-slate-800 transition whitespace-nowrap self-start sm:self-auto"
          >
            <Factory className="h-3.5 w-3.5" />
            <span>
              {t(
                `Auto-Load Recipe for ${recommendedBatches} ${recommendedBatches === 1 ? 'Batch' : 'Batches'}`,
                `${recommendedBatches} தொகுதி செய்முறையை ஏற்று`
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Embedded ML Feature 1: Predictive Material Requirements Planning (MRP) */}
      {mrpData && (
        <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#dedad2] pb-3">
            <div className="flex items-center space-x-2">
              <BrainCircuit className="h-4 w-4 text-slate-800" />
              <h3 className="text-sm font-bold text-black">
                ML Production Planning: Next-Week Material Requirements (MRP)
              </h3>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Demand Forecast: {mrpData.predictedDemandPkts} Packets (+{mrpData.growthFactorPct}%)
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
            {mrpData.requiredRawMaterials.map((mat: any, idx: number) => (
              <div key={idx} className="rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-3">
                <span className="text-xs text-slate-600 truncate block font-medium">{mat.itemName}</span>
                <p className="mt-1 text-sm font-bold text-black">
                  {mat.requiredQty} {mat.unit}
                </p>
                <div className="mt-2 flex justify-between text-xs">
                  <span className="text-slate-500 font-normal">In Stock:</span>
                  <span className="font-semibold text-black">{mat.currentStock}</span>
                </div>
                {mat.shortfallQty > 0 ? (
                  <span className="mt-2 block rounded bg-rose-50 border border-rose-200 px-2 py-0.5 text-xs font-bold text-rose-700 text-center">
                    Short: {mat.shortfallQty} {mat.unit}
                  </span>
                ) : (
                  <span className="mt-2 block rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-bold text-emerald-700 text-center">
                    Sufficient
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Production Entry Form & Variance Sheet */}
      <div className="rounded-3xl border border-[#dedad2] bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between border-b border-[#dedad2] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-medium text-slate-500">
              {t('Active Recipe (BOM):', 'சமையல் முறை (BOM):')}
            </span>
            <p className="text-base font-bold text-black">{activeBom?.name}</p>
          </div>
          <div className="mt-2 text-right sm:mt-0">
            <span className="text-xs font-medium text-slate-500">
              {t('Standard Batch Yield:', 'நிலையான உற்பத்தி:')}
            </span>
            <p className="text-base font-bold text-emerald-700">
              {activeBom?.batchOutputQty} {t('Packets', 'பாக்கெட்டுகள்')}
            </p>
          </div>
        </div>

        {/* Excel-Style Raw Material Issue vs Standard Recipe Table */}
        <div className="mt-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-black">
            {t('1. Raw Material Issue vs Standard Recipe:', '1. மூலப்பொருள் ஒப்பீடு:')}
          </h3>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#dedad2] text-slate-600 bg-[#faf8f5]">
                  <th className="py-3 px-3 font-semibold text-black">{t('Ingredient Description', 'மூலப்பொருள்')}</th>
                  <th className="py-3 px-3 text-right font-semibold text-black">{t('Standard Recipe', 'நிலையான அளவு')}</th>
                  <th className="py-3 px-3 text-right font-semibold text-black">{t('Actual Issued', 'உண்மையான அளவு')}</th>
                  <th className="py-3 px-3 text-right font-semibold text-black">{t('Variance %', 'வித்தியாசம் %')}</th>
                  <th className="py-3 px-3 text-center font-semibold text-black">{t('Tolerance Status', 'நிலை')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dedad2]">
                {activeBom?.items.map((bItem: any) => {
                  const actualVal =
                    actualQuantities[bItem.rawItem.code] !== undefined
                      ? actualQuantities[bItem.rawItem.code]
                      : bItem.standardQty;
                  const v = calculateIngredientVariance(actualVal, bItem.standardQty);

                  return (
                    <tr key={bItem.id} className="hover:bg-[#faf8f5] transition">
                      <td className="py-3 px-3 font-medium text-black">
                        {isTamil
                          ? bItem.rawItem.code === 'RAW-FLOUR-RICE'
                            ? 'அரிசி மாவு (Flour)'
                            : bItem.rawItem.code === 'RAW-OIL-COOKING'
                            ? 'சமையல் எண்ணெய் (Oil)'
                            : 'மசாலா மற்றும் உப்பு (Spice)'
                          : bItem.rawItem.name}
                      </td>
                      <td className="py-3 px-3 text-right font-normal text-slate-600">
                        {bItem.standardQty} {bItem.unit}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <input
                          type="number"
                          step="0.1"
                          value={actualVal}
                          onChange={(e) =>
                            setActualQuantities({
                              ...actualQuantities,
                              [bItem.rawItem.code]: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-24 rounded-lg border border-[#dedad2] bg-[#faf8f5] p-1.5 text-right font-semibold text-black focus:outline-none focus:border-black"
                        />{' '}
                        <span className="text-slate-600 text-xs">{bItem.unit}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-semibold">
                        <span className={v.pct > 0 ? 'text-amber-700' : 'text-slate-800'}>
                          {v.pct > 0 ? `+${v.pct}%` : `${v.pct}%`}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {v.flagged ? (
                          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
                            {t('[Tolerance Exceeded > 3%]', '[3% விரயம் தாண்டியது]')}
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                            {t('[Optimal]', '[சரியானது]')}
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

        {/* Output & Packaging Inputs */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#dedad2] pt-6 sm:grid-cols-3">
          {/* Actual Packets Produced */}
          <div className="rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4">
            <label className="block text-xs font-semibold text-slate-700">
              {t('Actual Good Packets Produced:', 'உற்பத்தி நல்ல பாக்கெட்டுகள்:')}
            </label>
            <input
              type="number"
              value={actualOutput}
              onChange={(e) => setActualOutput(parseInt(e.target.value) || 0)}
              className="mt-2 w-full rounded-xl border border-[#dedad2] bg-white p-2.5 text-lg font-bold text-black focus:outline-none focus:border-black"
            />
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-slate-600 font-normal">{t('Yield Variance:', 'விளைச்சல்:')}</span>
              <span className={`font-semibold ${yieldVariance.flagged ? 'text-rose-700' : 'text-slate-800'}`}>
                {yieldVariance.pct}%
              </span>
            </div>
            {yieldVariance.flagged && (
              <p className="mt-1 text-xs font-medium text-rose-700">
                {t('Yield loss exceeds 3% benchmark limit', 'எதிர்பார்த்ததை விட 3% குறைவான உற்பத்தி')}
              </p>
            )}
          </div>

          {/* Damaged Pouches */}
          <div className="rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4">
            <label className="block text-xs font-semibold text-slate-700">
              {t('Damaged / Wasted Pouches:', 'சேதமடைந்த பவுச்சுகள்:')}
            </label>
            <input
              type="number"
              value={damagedPouches}
              onChange={(e) => setDamagedPouches(parseInt(e.target.value) || 0)}
              className="mt-2 w-full rounded-xl border border-[#dedad2] bg-white p-2.5 text-lg font-bold text-black focus:outline-none focus:border-black"
            />
            <p className="mt-2 text-xs font-normal text-slate-600">
              {t('Total Pouches Deducted: ', 'மொத்த பவுச்சுகள்: ')}
              <span className="font-semibold text-black">{actualOutput + damagedPouches} pcs</span>
            </p>
          </div>

          {/* Cartons Used */}
          <div className="rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4">
            <label className="block text-xs font-semibold text-slate-700">
              {t('Cartons Used (holds 20 pkts):', 'அட்டைப்பெட்டிகள்:')}
            </label>
            <input
              type="number"
              value={cartonsUsed}
              onChange={(e) => setCartonsUsed(parseInt(e.target.value) || 0)}
              className="mt-2 w-full rounded-xl border border-[#dedad2] bg-white p-2.5 text-lg font-bold text-black focus:outline-none focus:border-black"
            />
            <p className="mt-2 text-xs font-normal text-slate-600">
              {t('Standard: 10 cartons | Actual: ', 'நிலையானது: 10 | ')}
              <span className="font-semibold text-black">{cartonsUsed} boxes</span>
            </p>
          </div>
        </div>

        {/* Direct Overheads Allocation */}
        <div className="mt-6 rounded-2xl border border-[#dedad2] bg-[#faf8f5] p-4">
          <div className="flex items-center space-x-2 text-amber-800">
            <Flame className="h-4 w-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-black">
              {t('Batch Overheads Allocation:', 'உற்பத்தி நேரடி செலவுகள்:')}
            </h4>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                {t('Direct Labour Cost (₹):', 'கூலி செலவு (Labour ₹):')}
              </label>
              <input
                type="number"
                value={labourCost}
                onChange={(e) => setLabourCost(parseFloat(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-[#dedad2] bg-white p-2.5 text-sm font-semibold text-black focus:outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                {t('Gas & Electricity Cost (₹):', 'எரிவாயு / மின்சார செலவு (₹):')}
              </label>
              <input
                type="number"
                value={powerGasCost}
                onChange={(e) => setPowerGasCost(parseFloat(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-[#dedad2] bg-white p-2.5 text-sm font-semibold text-black focus:outline-none focus:border-black"
              />
            </div>
          </div>
        </div>

        {/* Submit Run Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleExecuteRun}
            disabled={isSubmitting}
            className="inline-flex items-center space-x-2 rounded-xl bg-black px-6 py-3 text-xs font-semibold text-white shadow hover:bg-slate-800 active:scale-95 disabled:opacity-50 transition"
          >
            <Factory className="h-4 w-4" />
            <span>
              {isSubmitting
                ? t('Recording Run...', 'பதிவு செய்யப்படுகிறது...')
                : t('Save Run & Reconcile Stock Ledger', 'உற்பத்தியைப் பதிவு செய்து இருப்பை புதுப்பிக்கவும்')}
            </span>
          </button>
        </div>
      </div>

      {/* Result Card */}
      {lastRunResult && (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/50 p-6 shadow-sm">
          <div className="flex items-center space-x-2 text-emerald-800">
            <CheckCircle className="h-4 w-4" />
            <h3 className="text-sm font-bold">
              {t('Production Run Successfully Logged!', 'உற்பத்திப் பதிவு வெற்றிகரமாக முடிந்தது!')}
            </h3>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
            <div className="rounded-2xl border border-[#dedad2] bg-white p-3">
              <span className="text-slate-600 font-medium">Run Number:</span>
              <p className="text-sm font-bold text-black">{lastRunResult.productionRun.runNumber}</p>
            </div>
            <div className="rounded-2xl border border-[#dedad2] bg-white p-3">
              <span className="text-slate-600 font-medium">Batch Code (FEFO):</span>
              <p className="text-sm font-bold text-black">{lastRunResult.batchNumber}</p>
            </div>
            <div className="rounded-2xl border border-[#dedad2] bg-white p-3">
              <span className="text-slate-600 font-medium">Total Run Cost:</span>
              <p className="text-sm font-bold text-emerald-700">₹{lastRunResult.totalRunCost.toFixed(2)}</p>
            </div>
            <div className="rounded-2xl border border-[#dedad2] bg-white p-3">
              <span className="text-slate-600 font-medium">Cost Per Packet:</span>
              <p className="text-base font-bold text-black">₹{lastRunResult.costPerPacket.toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
