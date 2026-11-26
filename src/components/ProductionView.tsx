'use client';

import React, { useState, useEffect } from 'react';
import { Factory, AlertTriangle, CheckCircle, Package, Flame, Clock, Languages, BrainCircuit } from 'lucide-react';

interface ProductionViewProps {
  items: any[];
  boms: any[];
  onProductionCompleted: () => void;
}

export default function ProductionView({
  items,
  boms,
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
    <div className="space-y-6 pb-20 text-slate-100">
      {/* Top Banner (Dark Theme with Tamil toggle) */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl sm:flex-row sm:items-center">
        <div>
          <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-400 border border-amber-500/20">
            {t('Floor Tablet Terminal', 'உற்பத்தி தளம்')}
          </span>
          <h2 className="mt-1 text-xl font-bold text-white">
            {t('Production Run & BOM Variance Logger', 'உற்பத்தி மற்றும் மூலப்பொருள் கணக்கீடு')}
          </h2>
          <p className="text-xs text-slate-400">
            {t(
              'Tracks planned vs actual consumption, flags variances beyond 3%, and auto-updates stock ledger.',
              'திட்டமிடப்பட்ட மற்றும் உண்மையான பயன்பாடு, விரய எச்சரிக்கை.'
            )}
          </p>
        </div>

        <button
          onClick={() => setIsTamil(!isTamil)}
          className="mt-4 sm:mt-0 inline-flex items-center space-x-1.5 rounded-xl border border-[#2b3240] bg-[#181c24] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#232834]"
        >
          <Languages className="h-4 w-4 text-indigo-400" />
          <span>{isTamil ? 'Switch to English' : 'தமிழில் மாற்றுக (Tamil)'}</span>
        </button>
      </div>

      {/* Embedded ML Feature 1: Predictive Material Requirements Planning (MRP) */}
      {mrpData && (
        <div className="rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950/20 to-[#12151b] p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-[#222733] pb-3">
            <div className="flex items-center space-x-2">
              <BrainCircuit className="h-4 w-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">
                ML Production Planning: Next-Week Material Requirements (MRP)
              </h3>
            </div>
            <span className="text-xs font-semibold text-emerald-400">
              Demand Forecast: {mrpData.predictedDemandPkts} Packets (+{mrpData.growthFactorPct}%)
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
            {mrpData.requiredRawMaterials.map((mat: any, idx: number) => (
              <div key={idx} className="rounded-2xl border border-[#222733] bg-[#181c24] p-3">
                <span className="text-[10px] text-slate-400 truncate block">{mat.itemName}</span>
                <p className="mt-1 font-bold text-white">
                  {mat.requiredQty} {mat.unit}
                </p>
                <div className="mt-1 flex justify-between text-[10px]">
                  <span className="text-slate-500">In Stock:</span>
                  <span className="font-semibold text-slate-300">{mat.currentStock}</span>
                </div>
                {mat.shortfallQty > 0 ? (
                  <span className="mt-1.5 block rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 text-center">
                    Short: {mat.shortfallQty} {mat.unit}
                  </span>
                ) : (
                  <span className="mt-1.5 block rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300 text-center">
                    Sufficient
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Production Entry Form & Variance Sheet */}
      <div className="rounded-3xl border border-[#222733] bg-[#12151b] p-6 shadow-xl">
        <div className="flex flex-col justify-between border-b border-[#222733] pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-semibold text-slate-400">
              {t('Active Recipe (BOM):', 'சமையல் முறை (BOM):')}
            </span>
            <p className="text-base font-bold text-white">{activeBom?.name}</p>
          </div>
          <div className="mt-2 text-right sm:mt-0">
            <span className="text-xs text-slate-400">
              {t('Standard Batch Yield:', 'நிலையான உற்பத்தி:')}
            </span>
            <p className="text-base font-bold text-emerald-400">
              {activeBom?.batchOutputQty} {t('Packets', 'பாக்கெட்டுகள்')}
            </p>
          </div>
        </div>

        {/* Excel-Style Raw Material Issue vs Standard Recipe Table */}
        <div className="mt-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t('1. Raw Material Issue vs Standard Recipe:', '1. மூலப்பொருள் ஒப்பீடு:')}
          </h3>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#222733] text-slate-400">
                  <th className="py-2.5 px-3">{t('Ingredient Description', 'மூலப்பொருள்')}</th>
                  <th className="py-2.5 px-3 text-right">{t('Standard Recipe', 'நிலையான அளவு')}</th>
                  <th className="py-2.5 px-3 text-right">{t('Actual Issued', 'உண்மையான அளவு')}</th>
                  <th className="py-2.5 px-3 text-right">{t('Variance %', 'வித்தியாசம் %')}</th>
                  <th className="py-2.5 px-3 text-center">{t('Tolerance Status', 'நிலை')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222733]">
                {activeBom?.items.map((bItem: any) => {
                  const actualVal =
                    actualQuantities[bItem.rawItem.code] !== undefined
                      ? actualQuantities[bItem.rawItem.code]
                      : bItem.standardQty;
                  const v = calculateIngredientVariance(actualVal, bItem.standardQty);

                  return (
                    <tr key={bItem.id} className="hover:bg-[#181c24]/50 transition">
                      <td className="py-3 px-3 font-semibold text-white">
                        {isTamil
                          ? bItem.rawItem.code === 'RAW-FLOUR-RICE'
                            ? 'அரிசி மாவு (Flour)'
                            : bItem.rawItem.code === 'RAW-OIL-COOKING'
                            ? 'சமையல் எண்ணெய் (Oil)'
                            : 'மசாலா மற்றும் உப்பு (Spice)'
                          : bItem.rawItem.name}
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-slate-400">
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
                          className="w-24 rounded-lg border border-[#2b3240] bg-[#181c24] p-1.5 text-right font-bold text-white focus:outline-none focus:border-indigo-500"
                        />{' '}
                        <span className="text-slate-400">{bItem.unit}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-bold">
                        <span className={v.pct > 0 ? 'text-amber-400' : 'text-slate-300'}>
                          {v.pct > 0 ? `+${v.pct}%` : `${v.pct}%`}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {v.flagged ? (
                          <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300 border border-rose-500/30">
                            {t('[Tolerance Exceeded > 3%]', '[3% விரயம் தாண்டியது]')}
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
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
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#222733] pt-6 sm:grid-cols-3">
          {/* Actual Packets Produced */}
          <div className="rounded-2xl border border-[#222733] bg-[#181c24] p-4">
            <label className="block text-xs font-semibold text-slate-400">
              {t('Actual Good Packets Produced:', 'உற்பத்தி நல்ல பாக்கெட்டுகள்:')}
            </label>
            <input
              type="number"
              value={actualOutput}
              onChange={(e) => setActualOutput(parseInt(e.target.value) || 0)}
              className="mt-2 w-full rounded-xl border border-[#2b3240] bg-[#12151b] p-2.5 text-lg font-bold text-white"
            />
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-slate-400">{t('Yield Variance:', 'விளைச்சல்:')}</span>
              <span className={`font-bold ${yieldVariance.flagged ? 'text-rose-400' : 'text-slate-300'}`}>
                {yieldVariance.pct}%
              </span>
            </div>
            {yieldVariance.flagged && (
              <p className="mt-1 text-[10px] font-bold text-rose-400">
                {t('Yield loss exceeds 3% benchmark limit', 'எதிர்பார்த்ததை விட 3% குறைவான உற்பத்தி')}
              </p>
            )}
          </div>

          {/* Damaged Pouches */}
          <div className="rounded-2xl border border-[#222733] bg-[#181c24] p-4">
            <label className="block text-xs font-semibold text-slate-400">
              {t('Damaged / Wasted Pouches:', 'சேதமடைந்த பவுச்சுகள்:')}
            </label>
            <input
              type="number"
              value={damagedPouches}
              onChange={(e) => setDamagedPouches(parseInt(e.target.value) || 0)}
              className="mt-2 w-full rounded-xl border border-[#2b3240] bg-[#12151b] p-2.5 text-lg font-bold text-white"
            />
            <p className="mt-2 text-xs text-slate-400">
              {t('Total Pouches Deducted: ', 'மொத்த பவுச்சுகள்: ')}
              <span className="font-bold text-white">{actualOutput + damagedPouches} pcs</span>
            </p>
          </div>

          {/* Cartons Used */}
          <div className="rounded-2xl border border-[#222733] bg-[#181c24] p-4">
            <label className="block text-xs font-semibold text-slate-400">
              {t('Cartons Used (holds 20 pkts):', 'அட்டைப்பெட்டிகள்:')}
            </label>
            <input
              type="number"
              value={cartonsUsed}
              onChange={(e) => setCartonsUsed(parseInt(e.target.value) || 0)}
              className="mt-2 w-full rounded-xl border border-[#2b3240] bg-[#12151b] p-2.5 text-lg font-bold text-white"
            />
            <p className="mt-2 text-xs text-slate-400">
              {t('Standard: 10 cartons | Actual: ', 'நிலையானது: 10 | ')}
              <span className="font-bold text-white">{cartonsUsed} boxes</span>
            </p>
          </div>
        </div>

        {/* Direct Overheads Allocation */}
        <div className="mt-6 rounded-2xl border border-[#222733] bg-[#181c24] p-4">
          <div className="flex items-center space-x-2 text-amber-400">
            <Flame className="h-4 w-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider">
              {t('Batch Overheads Allocation:', 'உற்பத்தி நேரடி செலவுகள்:')}
            </h4>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-400">
                {t('Direct Labour Cost (₹):', 'கூலி செலவு (Labour ₹):')}
              </label>
              <input
                type="number"
                value={labourCost}
                onChange={(e) => setLabourCost(parseFloat(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#12151b] p-2 text-sm font-bold text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400">
                {t('Gas & Electricity Cost (₹):', 'எரிவாயு / மின்சார செலவு (₹):')}
              </label>
              <input
                type="number"
                value={powerGasCost}
                onChange={(e) => setPowerGasCost(parseFloat(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-[#2b3240] bg-[#12151b] p-2 text-sm font-bold text-white"
              />
            </div>
          </div>
        </div>

        {/* Submit Run Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleExecuteRun}
            disabled={isSubmitting}
            className="inline-flex items-center space-x-2 rounded-xl bg-amber-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-amber-600/30 hover:bg-amber-500 active:scale-95 disabled:opacity-50"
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
        <div className="rounded-3xl border border-emerald-500/30 bg-[#12151b] p-6 shadow-xl">
          <div className="flex items-center space-x-2 text-emerald-400">
            <CheckCircle className="h-4 w-4" />
            <h3 className="text-sm font-bold">
              {t('Production Run Successfully Logged!', 'உற்பத்திப் பதிவு வெற்றிகரமாக முடிந்தது!')}
            </h3>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
            <div className="rounded-2xl border border-[#222733] bg-[#181c24] p-3">
              <span className="text-slate-400">Run Number:</span>
              <p className="text-sm font-bold text-white">{lastRunResult.productionRun.runNumber}</p>
            </div>
            <div className="rounded-2xl border border-[#222733] bg-[#181c24] p-3">
              <span className="text-slate-400">Batch Code (FEFO):</span>
              <p className="text-sm font-bold text-white">{lastRunResult.batchNumber}</p>
            </div>
            <div className="rounded-2xl border border-[#222733] bg-[#181c24] p-3">
              <span className="text-slate-400">Total Run Cost:</span>
              <p className="text-sm font-bold text-emerald-400">₹{lastRunResult.totalRunCost.toFixed(2)}</p>
            </div>
            <div className="rounded-2xl border border-[#222733] bg-[#181c24] p-3">
              <span className="text-slate-400">Cost Per Packet:</span>
              <p className="text-base font-black text-white">₹{lastRunResult.costPerPacket.toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
