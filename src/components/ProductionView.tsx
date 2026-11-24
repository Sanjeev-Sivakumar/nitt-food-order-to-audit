'use client';

import React, { useState } from 'react';
import { Factory, AlertTriangle, CheckCircle, Package, Flame, Clock, Languages } from 'lucide-react';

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

  const activeBom = boms.find((b) => b.id === selectedBomId) || boms[0];

  // Specific actual inputs (defaults matching Section 5 benchmark)
  const [actualQuantities, setActualQuantities] = useState<{ [key: string]: number }>({
    'RAW-FLOUR-RICE': 40.0,
    'RAW-OIL-COOKING': 10.5, // 0.5L over standard (+5%)
    'RAW-SPICE-MIX': 1.2,
  });

  // Tamil dictionary for floor workers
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
      actualQty: actualQuantities[bItem.rawItem.code] !== undefined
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
      notes: 'Logged from supervisor tablet',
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
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Top Banner with Tamil Language Toggle */}
      <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-r from-amber-600 to-orange-700 p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
            {t('Floor Tablet Terminal', 'தொழிற்சாலை உற்பத்தி தளம்')}
          </span>
          <h2 className="text-2xl font-black">
            {t('Daily Production & BOM Variance Logger', 'தினசரி உற்பத்தி மற்றும் மூலப்பொருள் கணக்கீடு')}
          </h2>
          <p className="mt-1 text-xs text-amber-100">
            {t('Tracks planned vs actual consumption, yield variance, and auto-updates stock ledger', 'திட்டமிடப்பட்ட மற்றும் உண்மையான பயன்பாடு, விரய எச்சரிக்கை')}
          </p>
        </div>

        {/* Tamil Language Switcher (Bonus Feature) */}
        <button
          onClick={() => setIsTamil(!isTamil)}
          className="mt-4 sm:mt-0 inline-flex items-center space-x-2 rounded-xl bg-white/20 px-3.5 py-2 text-xs font-bold text-white backdrop-blur hover:bg-white/30"
        >
          <Languages className="h-4 w-4" />
          <span>{isTamil ? 'Switch to English' : 'தமிழில் மாற்றுக (Tamil)'}</span>
        </button>
      </div>

      {/* Main Production Entry Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between border-b pb-4 sm:flex-row sm:items-center">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('Selected Recipe / BOM:', 'தேர்ந்தெடுக்கப்பட்ட சமையல் முறை (BOM):')}
            </label>
            <p className="text-base font-bold text-slate-900">{activeBom?.name}</p>
          </div>
          <div className="mt-2 text-right sm:mt-0">
            <span className="text-xs font-medium text-slate-500">
              {t('Standard Batch Yield:', 'நிலையான உற்பத்தி அளவு:')}
            </span>
            <span className="ml-1 text-base font-black text-emerald-700">
              {activeBom?.batchOutputQty} {t('Packets', 'பாக்கெட்டுகள்')}
            </span>
          </div>
        </div>

        {/* Raw Material Consumption Grid */}
        <div className="mt-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {t('1. Raw Material Issue vs Standard Recipe:', '1. மூலப்பொருள் வழங்கல் மற்றும் ஒப்பீடு:')}
          </h3>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b bg-slate-100 font-bold text-slate-700">
                  <th className="py-2.5 px-3">{t('Ingredient', 'மூலப்பொருள்')}</th>
                  <th className="py-2.5 px-3 text-right">{t('Standard Recipe', 'நிலையான அளவு')}</th>
                  <th className="py-2.5 px-3 text-right">{t('Actual Issued', 'உண்மையில் வழங்கியது')}</th>
                  <th className="py-2.5 px-3 text-right">{t('Variance %', 'வித்தியாசம் %')}</th>
                  <th className="py-2.5 px-3 text-center">{t('Status', 'நிலை')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {activeBom?.items.map((bItem: any) => {
                  const actualVal =
                    actualQuantities[bItem.rawItem.code] !== undefined
                      ? actualQuantities[bItem.rawItem.code]
                      : bItem.standardQty;
                  const v = calculateIngredientVariance(actualVal, bItem.standardQty);

                  return (
                    <tr key={bItem.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        {isTamil
                          ? bItem.rawItem.code === 'RAW-FLOUR-RICE'
                            ? 'அரிசி மாவு (Flour)'
                            : bItem.rawItem.code === 'RAW-OIL-COOKING'
                            ? 'சமையல் எண்ணெய் (Oil)'
                            : 'மசாலா மற்றும் உப்பு (Spice)'
                          : bItem.rawItem.name}
                      </td>
                      <td className="py-3 px-3 text-right text-slate-600">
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
                          className="w-24 rounded-lg border border-slate-300 p-1.5 text-right font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
                        />{' '}
                        <span className="text-slate-500">{bItem.unit}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-bold">
                        <span className={v.pct > 0 ? 'text-amber-700' : 'text-slate-700'}>
                          {v.pct > 0 ? `+${v.pct}%` : `${v.pct}%`}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {v.flagged ? (
                          <span className="inline-flex items-center space-x-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                            <AlertTriangle className="h-3 w-3" />
                            <span>{t('Over 3% Tolerance!', '3% மேல் விரயம்!')}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <CheckCircle className="h-3 w-3" />
                            <span>{t('Optimal', 'சரியானது')}</span>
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

        {/* Actual Output & Packaging Usage */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-3">
          {/* Actual Finished Packets */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('Actual Good Packets Produced:', 'உற்பத்தி செய்யப்பட்ட நல்ல பாக்கெட்டுகள்:')}
            </label>
            <input
              type="number"
              value={actualOutput}
              onChange={(e) => setActualOutput(parseInt(e.target.value) || 0)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-lg font-black text-slate-900"
            />
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-slate-500">{t('Yield Variance:', 'விளைச்சல் வித்தியாசம்:')}</span>
              <span className={`font-bold ${yieldVariance.flagged ? 'text-red-600' : 'text-slate-700'}`}>
                {yieldVariance.pct}%
              </span>
            </div>
            {yieldVariance.flagged && (
              <p className="mt-1 text-[10px] font-bold text-red-600">
                ⚠️ {t('Yield loss exceeds 3% benchmark limit', 'எதிர்பார்த்ததை விட 3% குறைவான உற்பத்தி')}
              </p>
            )}
          </div>

          {/* Damaged Pouches */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('Damaged / Wasted Pouches:', 'சேதமடைந்த பவுச்சுகள்:')}
            </label>
            <input
              type="number"
              value={damagedPouches}
              onChange={(e) => setDamagedPouches(parseInt(e.target.value) || 0)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-lg font-black text-slate-900"
            />
            <p className="mt-2 text-xs text-slate-500">
              {t('Total Pouches Deducted: ', 'மொத்த பவுச்சுகள் கழிவு: ')}
              <span className="font-bold text-slate-800">{actualOutput + damagedPouches} pcs</span>
            </p>
          </div>

          {/* Cartons Used */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('Cartons Used (holds 20 pkts):', 'பயன்படுத்திய அட்டைப்பெட்டிகள்:')}
            </label>
            <input
              type="number"
              value={cartonsUsed}
              onChange={(e) => setCartonsUsed(parseInt(e.target.value) || 0)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-lg font-black text-slate-900"
            />
            <p className="mt-2 text-xs text-slate-500">
              {t('Standard: 10 cartons | Actual: ', 'நிலையானது: 10 | பயன்படுத்தியது: ')}
              <span className="font-bold text-slate-800">{cartonsUsed} boxes</span>
            </p>
          </div>
        </div>

        {/* Direct Overheads (Step 8 of Benchmark) */}
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
          <div className="flex items-center space-x-2 text-amber-800">
            <Flame className="h-4 w-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider">
              {t('Batch Overheads Allocation (For Costing Engine):', 'உற்பத்தி செலவுகள் (ஆட்கள் மற்றும் மின்சாரம்/எரிவாயு):')}
            </h4>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {t('Direct Labour Cost (₹):', 'கூலி செலவு (Labour ₹):')}
              </label>
              <input
                type="number"
                value={labourCost}
                onChange={(e) => setLabourCost(parseFloat(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-bold text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {t('Gas & Electricity Cost (₹):', 'எரிவாயு மற்றும் மின்சார செலவு (₹):')}
              </label>
              <input
                type="number"
                value={powerGasCost}
                onChange={(e) => setPowerGasCost(parseFloat(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-bold text-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Submit Run Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleExecuteRun}
            disabled={isSubmitting}
            className="inline-flex items-center space-x-2 rounded-xl bg-amber-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-amber-600/30 hover:bg-amber-700 active:scale-95 disabled:opacity-50"
          >
            <Factory className="h-4 w-4" />
            <span>
              {isSubmitting
                ? t('Recording...', 'பதிவு செய்யப்படுகிறது...')
                : t('Save Production Run & Update Stock Ledger', 'உற்பத்தியைப் பதிவு செய்து இருப்பை புதுப்பிக்கவும்')}
            </span>
          </button>
        </div>
      </div>

      {/* Result Card after Run */}
      {lastRunResult && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 shadow-sm">
          <div className="flex items-center space-x-2 text-emerald-800">
            <CheckCircle className="h-5 w-5" />
            <h3 className="text-base font-bold">
              {t('Production Run Successfully Logged!', 'உற்பத்திப் பதிவு வெற்றிகரமாக முடிந்தது!')}
            </h3>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
            <div className="rounded-lg bg-white p-3 border border-emerald-100">
              <span className="text-slate-500">Run Number:</span>
              <p className="text-sm font-bold text-slate-900">{lastRunResult.productionRun.runNumber}</p>
            </div>
            <div className="rounded-lg bg-white p-3 border border-emerald-100">
              <span className="text-slate-500">Batch Code (FEFO):</span>
              <p className="text-sm font-bold text-slate-900">{lastRunResult.batchNumber}</p>
            </div>
            <div className="rounded-lg bg-white p-3 border border-emerald-100">
              <span className="text-slate-500">Total Run Cost:</span>
              <p className="text-sm font-bold text-emerald-700">₹{lastRunResult.totalRunCost.toFixed(2)}</p>
            </div>
            <div className="rounded-lg bg-white p-3 border border-emerald-100">
              <span className="text-slate-500">Cost Per Packet:</span>
              <p className="text-base font-black text-slate-900">₹{lastRunResult.costPerPacket.toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
