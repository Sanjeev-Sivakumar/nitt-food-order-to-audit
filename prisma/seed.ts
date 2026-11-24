import prisma from '../src/lib/prisma';
import { LedgerService } from '../src/lib/ledger-service';

export async function seedBenchmarkMasterData() {
  console.log('--- Cleaning existing database tables ---');
  await prisma.auditLog.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productionRunActual.deleteMany();
  await prisma.productionRun.deleteMany();
  await prisma.stockLedger.deleteMany();
  await prisma.bOMItem.deleteMany();
  await prisma.billOfMaterials.deleteMany();
  await prisma.item.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  console.log('--- Seeding Users for all Roles ---');
  const salesmanA = await prisma.user.create({
    data: { name: 'Salesman A (Tamil Nadu)', email: 'salesman.a@factory.com', role: 'SALESMAN' },
  });
  const salesmanB = await prisma.user.create({
    data: { name: 'Salesman B (Inter-state)', email: 'salesman.b@factory.com', role: 'SALESMAN' },
  });
  const admin = await prisma.user.create({
    data: { name: 'Factory Admin', email: 'admin@factory.com', role: 'ADMIN' },
  });
  const supervisor = await prisma.user.create({
    data: { name: 'Production Supervisor', email: 'production@factory.com', role: 'PRODUCTION' },
  });
  const auditor = await prisma.user.create({
    data: { name: 'Auditor & Tax Consultant', email: 'auditor@factory.com', role: 'AUDITOR' },
  });
  const owner = await prisma.user.create({
    data: { name: 'Factory Owner', email: 'owner@factory.com', role: 'OWNER' },
  });

  console.log('--- Seeding Customers ---');
  const retailerA = await prisma.customer.create({
    data: {
      code: 'CUST-RET-A',
      name: 'Retailer A (Chennai, TN)',
      type: 'RETAILER',
      stateCode: '33',
      stateName: 'Tamil Nadu',
      gstin: '33AAAAA1234A1Z5',
      address: 'Shop 14, Anna Nagar, Chennai',
      phone: '+91 98401 23456',
    },
  });

  const distributorB = await prisma.customer.create({
    data: {
      code: 'CUST-DIST-B',
      name: 'Distributor B (Bengaluru, KA)',
      type: 'DISTRIBUTOR',
      stateCode: '29',
      stateName: 'Karnataka',
      gstin: '29BBBBB5678B1Z2',
      address: 'Warehouse 8, Peenya Industrial Area, Bengaluru',
      phone: '+91 98801 87654',
    },
  });

  console.log('--- Seeding Raw, Packaging & Finished Goods Masters ---');
  // Raw materials
  const flour = await prisma.item.create({
    data: {
      code: 'RAW-FLOUR-RICE',
      name: 'Flour',
      type: 'RAW',
      unit: 'KG',
      hsnCode: '1102',
      costPrice: 42.0, // Opening rate ₹42
      reorderLevel: 50.0, // Low stock threshold
    },
  });

  const oil = await prisma.item.create({
    data: {
      code: 'RAW-OIL-COOKING',
      name: 'Cooking oil',
      type: 'RAW',
      unit: 'LITRE',
      hsnCode: '1507',
      costPrice: 140.0, // Rate ₹140
      reorderLevel: 15.0,
    },
  });

  const spice = await prisma.item.create({
    data: {
      code: 'RAW-SPICE-MIX',
      name: 'Salt and spice mix',
      type: 'RAW',
      unit: 'KG',
      hsnCode: '0910',
      costPrice: 200.0, // Rate ₹200
      reorderLevel: 2.0,
    },
  });

  // Packaging materials
  const pouch = await prisma.item.create({
    data: {
      code: 'PKG-POUCH-200G',
      name: '200 g pouch',
      type: 'PACKAGING',
      unit: 'PIECE',
      hsnCode: '3923',
      costPrice: 2.5, // Rate ₹2.50
      reorderLevel: 200.0,
    },
  });

  const carton = await prisma.item.create({
    data: {
      code: 'PKG-CARTON-20PKT',
      name: 'Carton (holds 20 packets)',
      type: 'PACKAGING',
      unit: 'PIECE',
      hsnCode: '4819',
      costPrice: 15.0, // Rate ₹15
      reorderLevel: 15.0,
    },
  });

  // Finished Goods
  const murukku = await prisma.item.create({
    data: {
      code: 'FG-MURUKKU-200G',
      name: 'Murukku 200 g',
      type: 'FINISHED',
      unit: 'PACKET',
      hsnCode: '1905',
      gstRatePct: 5.0,
      sellingPrice: 50.0, // Selling price ₹50
      costPrice: 30.9,
      reorderLevel: 100.0,
    },
  });

  console.log('--- Seeding Bill of Materials (BOM) for Murukku 200g ---');
  const bom = await prisma.billOfMaterials.create({
    data: {
      code: 'BOM-MURUKKU-200G',
      name: 'Standard Recipe: Murukku 200g (1 Batch = 200 Packets)',
      finishedItemId: murukku.id,
      batchOutputQty: 200.0,
      tolerancePct: 3.0,
      items: {
        create: [
          { rawItemId: flour.id, standardQty: 40.0, unit: 'KG' },
          { rawItemId: oil.id, standardQty: 10.0, unit: 'LITRE' },
          { rawItemId: spice.id, standardQty: 1.2, unit: 'KG' },
        ],
      },
    },
  });

  console.log('--- Recording Opening Balances in Stock Ledger ---');
  // Opening stock: flour 100 kg, oil 30 L, spice mix 5 kg, pouches 500, cartons 30, finished Murukku 50 pkts
  await LedgerService.recordMovement({
    itemId: flour.id,
    quantity: 100.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 42.0,
    notes: 'Initial opening stock: 100 kg @ ₹42/kg',
  });

  await LedgerService.recordMovement({
    itemId: oil.id,
    quantity: 30.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 140.0,
    notes: 'Initial opening stock: 30 L @ ₹140/L',
  });

  await LedgerService.recordMovement({
    itemId: spice.id,
    quantity: 5.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 200.0,
    notes: 'Initial opening stock: 5 kg @ ₹200/kg',
  });

  await LedgerService.recordMovement({
    itemId: pouch.id,
    quantity: 500.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 2.5,
    notes: 'Initial opening stock: 500 pouches @ ₹2.50',
  });

  await LedgerService.recordMovement({
    itemId: carton.id,
    quantity: 30.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 15.0,
    notes: 'Initial opening stock: 30 cartons @ ₹15',
  });

  await LedgerService.recordMovement({
    itemId: murukku.id,
    quantity: 50.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 30.0,
    batchNumber: 'BATCH-OPENING',
    expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    notes: 'Initial opening stock: 50 packets @ ₹30.00',
  });

  console.log('--- Master Data Seeded Successfully! ---');
  return {
    users: { salesmanA, salesmanB, admin, supervisor, auditor, owner },
    customers: { retailerA, distributorB },
    items: { flour, oil, spice, pouch, carton, murukku },
    bom,
  };
}

// Execute if run directly
if (require.main === module) {
  seedBenchmarkMasterData()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
