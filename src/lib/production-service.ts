import prisma from './prisma';
import { LedgerService } from './ledger-service';
import { calculateVariancePct, roundMoney, roundQty, toDecimal } from './decimal';

export interface ConsumedItemInput {
  rawItemId: string;
  actualQty: number;
}

export interface ProductionRunInput {
  bomId: string;
  actualOutputQty: number;       // e.g. 188 packets
  damagedPouchesQty?: number;     // e.g. 6 damaged pouches
  cartonsUsedQty?: number;        // e.g. 9 cartons used
  consumedItems: ConsumedItemInput[]; // flour 40kg, oil 10.5L, spice 1.2kg
  labourCost?: number;            // e.g. 1200
  powerGasCost?: number;          // e.g. 600
  supervisorId?: string;
  notes?: string;
}

export class ProductionService {
  /**
   * Executes a complete Production Run atomically:
   * 1. Validates BOM
   * 2. Computes consumption variance per ingredient & yield variance
   * 3. Writes immutable stock movements (deducts raw + packaging, adds finished goods)
   * 4. Computes FIFO/Batch unit cost per packet
   */
  static async executeProductionRun(input: ProductionRunInput) {
    const bom = await prisma.billOfMaterials.findUnique({
      where: { id: input.bomId },
      include: {
        finishedItem: true,
        items: {
          include: {
            rawItem: true,
          },
        },
      },
    });

    if (!bom) {
      throw new Error(`Bill of Materials with id ${input.bomId} not found`);
    }

    // 1. Yield Variance Calculation
    const expectedOutput = bom.batchOutputQty;
    const { variancePct: yieldVariancePct, isFlagged: isYieldFlagged } = calculateVariancePct(
      input.actualOutputQty,
      expectedOutput
    );

    // 2. Consumption Variance & Costing Calculation
    let totalMaterialCost = toDecimal(0);
    const actualsData: Array<{
      rawItemId: string;
      standardQty: number;
      actualQty: number;
      variancePct: number;
      isConsumptionFlagged: boolean;
      unit: string;
      materialCost: number;
    }> = [];

    // Map consumed items against BOM standard
    for (const bomItem of bom.items) {
      const actualInput = input.consumedItems.find((c) => c.rawItemId === bomItem.rawItemId);
      const actualQty = actualInput ? actualInput.actualQty : bomItem.standardQty;

      const { variancePct, isFlagged } = calculateVariancePct(actualQty, bomItem.standardQty);
      const itemCost = toDecimal(actualQty).times(bomItem.rawItem.costPrice || 0);
      totalMaterialCost = totalMaterialCost.plus(itemCost);

      actualsData.push({
        rawItemId: bomItem.rawItemId,
        standardQty: bomItem.standardQty,
        actualQty,
        variancePct,
        isConsumptionFlagged: isFlagged,
        unit: bomItem.unit,
        materialCost: roundMoney(itemCost.toNumber()),
      });
    }

    // Handle Packaging (Pouches & Cartons)
    const damagedPouches = input.damagedPouchesQty || 0;
    const totalPouchesUsed = input.actualOutputQty + damagedPouches;
    const cartonsUsed = input.cartonsUsedQty || 0;

    // Find pouch & carton items
    const pouchItem = await prisma.item.findFirst({
      where: { code: 'PKG-POUCH-200G' },
    });
    const cartonItem = await prisma.item.findFirst({
      where: { code: 'PKG-CARTON-20PKT' },
    });

    let packagingCost = toDecimal(0);
    if (pouchItem) {
      packagingCost = packagingCost.plus(toDecimal(totalPouchesUsed).times(pouchItem.costPrice));
    }
    if (cartonItem && cartonsUsed > 0) {
      packagingCost = packagingCost.plus(toDecimal(cartonsUsed).times(cartonItem.costPrice));
    }

    totalMaterialCost = totalMaterialCost.plus(packagingCost);

    // Overheads
    const labourCost = input.labourCost || 0;
    const powerGasCost = input.powerGasCost || 0;
    const totalRunCost = totalMaterialCost.plus(labourCost).plus(powerGasCost);

    const costPerPacket =
      input.actualOutputQty > 0
        ? roundMoney(totalRunCost.dividedBy(input.actualOutputQty).toNumber())
        : 0;

    // FEFO: 90 days shelf-life batch
    const now = new Date();
    const expiryDate = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
    const runCount = await prisma.productionRun.count();
    const runNumber = `RUN-${String(runCount + 1).padStart(4, '0')}`;
    const batchNumber = `BATCH-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}-${String(runCount + 1).padStart(3, '0')}`;

    // Execute atomic transaction with extended timeout for cloud databases
    return await prisma.$transaction(
      async (tx) => {
      // 1. Create Production Run record
      const productionRun = await tx.productionRun.create({
        data: {
          runNumber,
          bomId: bom.id,
          finishedItemId: bom.finishedItemId,
          batchNumber,
          expiryDate,
          plannedOutputQty: bom.batchOutputQty,
          actualOutputQty: input.actualOutputQty,
          damagedPouchesQty: damagedPouches,
          cartonsUsedQty: cartonsUsed,
          yieldVariancePct,
          isYieldFlagged,
          labourCost,
          powerGasCost,
          materialCost: roundMoney(totalMaterialCost.toNumber()),
          totalRunCost: roundMoney(totalRunCost.toNumber()),
          costPerPacket,
          supervisorId: input.supervisorId,
        },
      });

      // 2. Record Actual Consumption items
      for (const actual of actualsData) {
        await tx.productionRunActual.create({
          data: {
            productionRunId: productionRun.id,
            rawItemId: actual.rawItemId,
            standardQty: actual.standardQty,
            actualQty: actual.actualQty,
            variancePct: actual.variancePct,
            isConsumptionFlagged: actual.isConsumptionFlagged,
            unit: actual.unit,
          },
        });

        // Deduct raw material stock via immutable ledger
        await LedgerService.recordMovement(
          {
            itemId: actual.rawItemId,
            quantity: -actual.actualQty,
            movementType: 'PRODUCTION_ISSUE',
            referenceType: 'PROD_RUN',
            referenceId: productionRun.runNumber,
            notes: `Issued to Production ${productionRun.runNumber}`,
          },
          tx
        );
      }

      // 3. Deduct packaging stock
      if (pouchItem) {
        await LedgerService.recordMovement(
          {
            itemId: pouchItem.id,
            quantity: -totalPouchesUsed,
            movementType: 'PRODUCTION_ISSUE',
            referenceType: 'PROD_RUN',
            referenceId: productionRun.runNumber,
            notes: `Pouches consumed (${input.actualOutputQty} good + ${damagedPouches} damaged)`,
          },
          tx
        );
      }

      if (cartonItem && cartonsUsed > 0) {
        await LedgerService.recordMovement(
          {
            itemId: cartonItem.id,
            quantity: -cartonsUsed,
            movementType: 'PRODUCTION_ISSUE',
            referenceType: 'PROD_RUN',
            referenceId: productionRun.runNumber,
            notes: `Cartons consumed for packing`,
          },
          tx
        );
      }

      // 4. Increment Finished Goods stock
      await LedgerService.recordMovement(
        {
          itemId: bom.finishedItemId,
          quantity: input.actualOutputQty,
          movementType: 'PRODUCTION_OUTPUT',
          referenceType: 'PROD_RUN',
          referenceId: productionRun.runNumber,
          batchNumber,
          expiryDate,
          unitCost: costPerPacket,
          notes: `Finished goods packed from ${productionRun.runNumber}`,
        },
        tx
      );

      // Update finished item's latest cost price
      await tx.item.update({
        where: { id: bom.finishedItemId },
        data: { costPrice: costPerPacket },
      });

      return {
        productionRun,
        batchNumber,
        expiryDate,
        yieldVariancePct,
        isYieldFlagged,
        actualsData,
        costPerPacket,
        totalRunCost: roundMoney(totalRunCost.toNumber()),
      };
    }, { timeout: 30000, maxWait: 15000 });
  }
}
