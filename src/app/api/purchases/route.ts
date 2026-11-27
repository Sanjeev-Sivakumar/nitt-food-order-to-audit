import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { LedgerService } from '@/lib/ledger-service';
import { roundMoney, roundQty } from '@/lib/decimal';

export const dynamic = 'force-dynamic';


export async function POST(req: Request) {
  try {
    const { itemId, quantity, unitRate, supplierName, invoiceRef, notes } = await req.json();

    if (!itemId || !quantity || !unitRate) {
      return NextResponse.json(
        { error: 'Item, quantity, and unit rate are required.' },
        { status: 400 }
      );
    }

    const item = await prisma.item.findUnique({ where: { id: itemId } });
    if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 });

    const qty = roundQty(Number(quantity));
    const rate = roundMoney(Number(unitRate));
    const ref = invoiceRef || `PO-${Date.now().toString().slice(-4)}`;

    const movement = await LedgerService.recordMovement({
      itemId: item.id,
      quantity: qty,
      movementType: 'PURCHASE',
      referenceType: 'PO',
      referenceId: ref,
      unitCost: rate,
      notes: notes || `Purchased from ${supplierName || 'Local Supplier'}`,
    });

    // Update item cost price to latest purchase rate
    await prisma.item.update({
      where: { id: item.id },
      data: { costPrice: rate },
    });

    return NextResponse.json({
      success: true,
      movement,
      message: `Recorded purchase of ${qty} ${item.unit} ${item.name} at ₹${rate}/${item.unit}`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
