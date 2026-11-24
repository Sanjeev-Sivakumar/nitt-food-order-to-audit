import prisma from './prisma';
import { roundQty, toDecimal } from './decimal';

export interface RecordMovementParams {
  itemId: string;
  quantity: number; // positive for addition, negative for deduction
  movementType:
    | 'OPENING_BALANCE'
    | 'PURCHASE'
    | 'PRODUCTION_ISSUE'
    | 'PRODUCTION_OUTPUT'
    | 'DISPATCH'
    | 'DAMAGE'
    | 'ADJUSTMENT';
  referenceType: 'PO' | 'PROD_RUN' | 'INVOICE' | 'ADJUSTMENT' | 'SEED';
  referenceId?: string;
  batchNumber?: string;
  expiryDate?: Date;
  unitCost?: number;
  notes?: string;
  createdBy?: string;
}

export class LedgerService {
  /**
   * Records an immutable stock ledger movement inside a transaction,
   * updates currentStock on Item, and ensures traceability.
   */
  static async recordMovement(params: RecordMovementParams, tx?: any) {
    const db = tx || prisma;
    const item = await db.item.findUnique({
      where: { id: params.itemId },
    });

    if (!item) {
      throw new Error(`Item with id ${params.itemId} not found`);
    }

    const currentBalance = toDecimal(item.currentStock);
    const changeQty = toDecimal(params.quantity);
    const newBalance = currentBalance.plus(changeQty);

    const balanceAfter = roundQty(newBalance.toNumber());
    const unitCost = params.unitCost || item.costPrice || 0;
    const totalCost = roundQty(toDecimal(Math.abs(params.quantity)).times(unitCost).toNumber());

    // Create the immutable ledger record
    const ledgerEntry = await db.stockLedger.create({
      data: {
        itemId: item.id,
        quantity: roundQty(params.quantity),
        unit: item.unit,
        unitCost,
        totalCost,
        balanceAfter,
        movementType: params.movementType,
        referenceType: params.referenceType,
        referenceId: params.referenceId,
        batchNumber: params.batchNumber,
        expiryDate: params.expiryDate,
        notes: params.notes,
        createdBy: params.createdBy,
      },
    });

    // Update item cached stock
    await db.item.update({
      where: { id: item.id },
      data: {
        currentStock: balanceAfter,
      },
    });

    return ledgerEntry;
  }

  /**
   * Reconciles stock balance for an item from its ledger history.
   * Proves mathematically that currentStock matches the sum of movements.
   */
  static async reconcileStock(itemId: string) {
    const movements = await prisma.stockLedger.findMany({
      where: { itemId },
      orderBy: { timestamp: 'asc' },
    });

    let computedStock = toDecimal(0);
    for (const mov of movements) {
      computedStock = computedStock.plus(toDecimal(mov.quantity));
    }

    const item = await prisma.item.findUnique({ where: { id: itemId } });
    const isReconciled = roundQty(computedStock.toNumber()) === roundQty(item?.currentStock || 0);

    return {
      itemId,
      computedStock: roundQty(computedStock.toNumber()),
      cachedStock: item?.currentStock || 0,
      isReconciled,
      totalMovements: movements.length,
    };
  }

  /**
   * FEFO (First-Expiry-First-Out) batch lookup for finished goods.
   * Returns available batches ordered by earliest expiry date.
   */
  static async getAvailableBatches(itemId: string) {
    const entries = await prisma.stockLedger.findMany({
      where: {
        itemId,
        movementType: { in: ['PRODUCTION_OUTPUT', 'OPENING_BALANCE'] },
        batchNumber: { not: null },
      },
      orderBy: {
        expiryDate: 'asc',
      },
    });

    return entries;
  }
}
