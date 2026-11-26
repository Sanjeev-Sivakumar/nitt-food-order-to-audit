import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

interface MLRecordItem {
  id?: string;
  modelType: string;
  periodLabel: string;
  primaryVal: number;
  secondaryVal?: number | null;
  category?: string | null;
  isAnomaly?: boolean;
  metadata?: string | null;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    // Simulation parameters
    const festivalSurgePct = parseFloat(searchParams.get('festivalSurge') || '20');
    const simulatedBatches = parseFloat(searchParams.get('simBatches') || '2');
    const selectedCustomerId = searchParams.get('customerId') || 'CUST-RET-A';
    const creditDaysTerm = parseFloat(searchParams.get('creditDays') || '30');
    const runRateMultiplier = parseFloat(searchParams.get('runRate') || '1.2');
    const simOilIssue = parseFloat(searchParams.get('oilIssue') || '10.5');
    const simOutputPackets = parseFloat(searchParams.get('outputPackets') || '188');
    const simFlourRate = parseFloat(searchParams.get('flourRate') || '45');
    const simOilRate = parseFloat(searchParams.get('oilRate') || '140');
    const simSellingPrice = parseFloat(searchParams.get('sellingPrice') || '50');

    // Fetch ML records directly from MySQL
    const [mlRecords, customers, items]: [MLRecordItem[], any[], any[]] = await Promise.all([
      (prisma as any).mLHistoricalRecord.findMany(),
      prisma.customer.findMany({ include: { invoices: true, payments: true } }),
      prisma.item.findMany(),
    ]);

    // 1. Demand Forecast Feature (from MySQL historical data + live parameter calculations)
    const demandRecords = mlRecords.filter((r) => r.modelType === 'DEMAND_FORECAST');
    const surgeMultiplier = 1 + festivalSurgePct / 100;
    const baseDailyDemand = 200 * simulatedBatches;

    const demandForecastData = demandRecords.map((r) => {
      const parsedMeta = r.metadata ? JSON.parse(r.metadata) : {};
      const isProjected = r.primaryVal === 0;
      const forecastVal = Math.round(r.secondaryVal! * surgeMultiplier);
      const upperCI = Math.round((parsedMeta.upperCI || r.secondaryVal! * 1.15) * surgeMultiplier);
      const lowerCI = Math.round((parsedMeta.lowerCI || r.secondaryVal! * 0.88) * surgeMultiplier);

      return {
        day: r.periodLabel,
        actual: isProjected ? null : r.primaryVal,
        forecast: forecastVal,
        upperCI,
        lowerCI,
      };
    });

    const dynamicPredictedDemand = Math.round(baseDailyDemand * surgeMultiplier);
    const dynamicFlourReq = Math.round(40 * simulatedBatches * surgeMultiplier);
    const dynamicOilReq = parseFloat((10 * simulatedBatches * surgeMultiplier).toFixed(1));
    const dynamicPouchesReq = Math.round(dynamicPredictedDemand * 1.03);
    const dynamicCartonsReq = Math.ceil(dynamicPredictedDemand / 20);

    // 2. Customer Credit Risk Feature (from MySQL records and real customer database)
    const creditRiskRecords = mlRecords.filter((r) => r.modelType === 'CREDIT_RISK');
    const creditRiskDataset = creditRiskRecords.map((r) => {
      const meta = r.metadata ? JSON.parse(r.metadata) : {};
      return {
        customer: r.periodLabel,
        customerId: meta.customerId,
        riskScore: r.primaryVal,
        outstanding: r.secondaryVal || 0,
        tier: r.category || 'LOW',
        creditLimit: meta.creditLimit || 20000,
      };
    });

    // 3. Stockout Velocity Feature (Multi-line depletion computed from MySQL stock levels)
    const flourItem = items.find((it) => it.code === 'RAW-FLOUR') || { currentStock: 120 };
    const oilItem = items.find((it) => it.code === 'RAW-OIL') || { currentStock: 19.5 };
    const pouchItem = items.find((it) => it.code === 'PKG-POUCH') || { currentStock: 306 };
    const murukkuItem = items.find((it) => it.code === 'FG-MURUKKU-200G') || { currentStock: 88 };

    const initialFlour = flourItem.currentStock || 120;
    const initialOil = oilItem.currentStock || 19.5;
    const initialPouches = pouchItem.currentStock || 306;
    const initialMurukku = murukkuItem.currentStock || 88;

    const days = [0, 2, 4, 6, 8, 10, 12, 14];
    const stockoutTrajectoryData = days.map((d) => {
      return {
        day: `Day ${d}`,
        flour: Math.max(0, Math.round(initialFlour - (d * 8.5) * runRateMultiplier)),
        oil: Math.max(0, parseFloat((initialOil - (d * 1.4) * runRateMultiplier).toFixed(1))),
        pouches: Math.max(0, Math.round(initialPouches - (d * 22) * runRateMultiplier)),
        murukku: Math.max(0, Math.round(initialMurukku - (d * 7) * runRateMultiplier)),
        safetyThreshold: 30,
      };
    });

    // 4. Batch Variance Anomaly Feature (from MySQL historical batch runs + simulated test)
    const varianceRecords = mlRecords.filter((r) => r.modelType === 'BATCH_VARIANCE');
    const currentBatchOilVar = parseFloat((((simOilIssue - 10) / 10) * 100).toFixed(1));
    const currentBatchYieldVar = parseFloat((((simOutputPackets - 200) / 200) * 100).toFixed(1));
    const isCurrentAnomaly = Math.abs(currentBatchOilVar) > 3 || Math.abs(currentBatchYieldVar) > 3;

    const batchVarianceData = varianceRecords.map((r) => ({
      batch: r.periodLabel,
      oilVariance: r.primaryVal,
      yieldVariance: r.secondaryVal || 0,
      isAnomaly: r.isAnomaly,
    }));

    batchVarianceData.push({
      batch: 'Simulated',
      oilVariance: currentBatchOilVar,
      yieldVariance: currentBatchYieldVar,
      isAnomaly: isCurrentAnomaly,
    });

    // 5. Margin Sensitivity Feature (stochastic CVP model)
    const yieldsRange = [160, 170, 180, 188, 195, 200, 205, 215, 220];
    const marginSensitivityData = yieldsRange.map((y) => {
      const rawCost = 40 * simFlourRate + 10 * simOilRate + 1.2 * 200;
      const pkgCost = y * 2.5 + Math.ceil(y / 20) * 15;
      const totalCost = rawCost + pkgCost + 1200 + 600;
      const unitCost = parseFloat((totalCost / y).toFixed(2));
      const grossMarginPct = parseFloat((((simSellingPrice - unitCost) / simSellingPrice) * 100).toFixed(1));
      return {
        yield: `${y} pkts`,
        unitCost,
        grossMarginPct,
        netBatchProfit: Math.round(y * simSellingPrice - totalCost),
      };
    });

    return NextResponse.json({
      success: true,
      source: 'MySQL_DATABASE',
      demand: {
        dataset: demandForecastData,
        predictedDemand: dynamicPredictedDemand,
        flourReq: dynamicFlourReq,
        oilReq: dynamicOilReq,
        pouchesReq: dynamicPouchesReq,
        cartonsReq: dynamicCartonsReq,
      },
      creditRisk: {
        dataset: creditRiskDataset,
        selectedCustomerId,
      },
      stockout: {
        dataset: stockoutTrajectoryData,
        initialFlour,
        initialOil,
        initialPouches,
        initialMurukku,
      },
      variance: {
        dataset: batchVarianceData,
        currentBatchOilVar,
        currentBatchYieldVar,
        isCurrentAnomaly,
      },
      margin: {
        dataset: marginSensitivityData,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
