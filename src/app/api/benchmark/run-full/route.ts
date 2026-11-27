import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { seedBenchmarkMasterData } from '../../../../../prisma/seed';
import { LedgerService } from '@/lib/ledger-service';
import { ProductionService } from '@/lib/production-service';
import { SalesService } from '@/lib/sales-service';

export const dynamic = 'force-dynamic';


export async function POST() {
  try {
    // 0. Seed
    const seed = await seedBenchmarkMasterData();
    const { flour, oil, spice, pouch, carton, murukku } = seed.items;
    const { retailerA, distributorB, customerC, customerD, customerE } = seed.customers;
    const { bom } = seed;

    // 1. Purchase 60 kg flour @ ₹45/kg
    await LedgerService.recordMovement({
      itemId: flour.id,
      quantity: 60.0,
      movementType: 'PURCHASE',
      referenceType: 'PO',
      referenceId: 'PO-2026-001',
      unitCost: 45.0,
      notes: 'Purchase of 60 kg flour at ₹45/kg',
    });
    await prisma.item.update({
      where: { id: flour.id },
      data: { costPrice: 45.0 },
    });

    // 2 & 3. Production Run (188 good packets, 6 damaged pouches, 9 cartons used)
    await ProductionService.executeProductionRun({
      bomId: bom.id,
      actualOutputQty: 188.0,
      damagedPouchesQty: 6.0,
      cartonsUsedQty: 9.0,
      consumedItems: [
        { rawItemId: flour.id, actualQty: 40.0 },
        { rawItemId: oil.id, actualQty: 10.5 },
        { rawItemId: spice.id, actualQty: 1.2 },
      ],
      labourCost: 1200.0,
      powerGasCost: 600.0,
      notes: 'Benchmark Run 1 (Murukku 200g)',
    });

    // 4 & 5. Retailer A order (150 pkts), approve, GST invoice, dispatch
    const orderA = await SalesService.createOrder({
      customerId: retailerA.id,
      items: [{ itemId: murukku.id, quantity: 150.0 }],
      notes: 'Weekly store replenishment order',
    });
    const invA = await SalesService.approveAndGenerateInvoice(orderA.id);
    await SalesService.recordDispatch(invA.id);

    // 6. Distributor B order (120 pkts, shortage of 32 flagged)
    await SalesService.createOrder({
      customerId: distributorB.id,
      items: [{ itemId: murukku.id, quantity: 120.0 }],
      notes: 'Interstate bulk order',
    });

    // 7. Payment from Retailer A (₹4,000)
    await SalesService.recordPayment({
      customerId: retailerA.id,
      invoiceId: invA.id,
      amount: 4000.0,
      paymentMode: 'BANK_TRANSFER',
      referenceNo: 'NEFT-889922',
      notes: 'Part collection against invoice',
    });

    // Extra realistic transaction: Murugan Sweets order
    const orderC = await SalesService.createOrder({
      customerId: customerC.id,
      items: [{ itemId: murukku.id, quantity: 40.0 }],
      notes: 'Madurai festival order',
    });

    return NextResponse.json({
      success: true,
      message: 'Benchmark scenario and rich transactions populated successfully.',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
