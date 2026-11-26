import prisma from '../src/lib/prisma';
import { LedgerService } from '../src/lib/ledger-service';

export async function seedBenchmarkMasterData() {
  console.log('--- Cleaning existing database tables ---');
  await prisma.analyticsMetric.deleteMany();
  await prisma.mLHistoricalRecord.deleteMany();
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
    data: { name: 'Salesman A (Tamil Nadu)', email: 'salesman.a@factory.com', password: 'sales123', role: 'SALESMAN' },
  });
  const salesmanB = await prisma.user.create({
    data: { name: 'Salesman B (Inter-state)', email: 'salesman.b@factory.com', password: 'sales123', role: 'SALESMAN' },
  });
  const admin = await prisma.user.create({
    data: { name: 'Factory Admin', email: 'admin@factory.com', password: 'admin123', role: 'ADMIN' },
  });
  const supervisor = await prisma.user.create({
    data: { name: 'Production Supervisor', email: 'production@factory.com', password: 'prod123', role: 'PRODUCTION' },
  });
  const auditor = await prisma.user.create({
    data: { name: 'Auditor & Tax Consultant', email: 'auditor@factory.com', password: 'audit123', role: 'AUDITOR' },
  });
  const owner = await prisma.user.create({
    data: { name: 'Factory Owner', email: 'owner@factory.com', password: 'owner123', role: 'OWNER' },
  });

  console.log('--- Seeding Rich Customer Base ---');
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

  const customerC = await prisma.customer.create({
    data: {
      code: 'CUST-RET-C',
      name: 'Murugan Sweets & Snacks (Madurai, TN)',
      type: 'RETAILER',
      stateCode: '33',
      stateName: 'Tamil Nadu',
      gstin: '33CCCCM9876C1Z8',
      address: '12 West Masi Street, Madurai',
      phone: '+91 94432 11223',
    },
  });

  const customerD = await prisma.customer.create({
    data: {
      code: 'CUST-RET-D',
      name: 'Krishna Departmental Store (Trichy, TN)',
      type: 'RETAILER',
      stateCode: '33',
      stateName: 'Tamil Nadu',
      gstin: '33DDDD9988D1Z4',
      address: 'Main Bazaar, Thillai Nagar, Tiruchirappalli',
      phone: '+91 94431 55667',
    },
  });

  const customerE = await prisma.customer.create({
    data: {
      code: 'CUST-DIST-E',
      name: 'Annapoorna Distributors (Coimbatore, TN)',
      type: 'DISTRIBUTOR',
      stateCode: '33',
      stateName: 'Tamil Nadu',
      gstin: '33EEEEE4433E1Z1',
      address: 'Industrial Estate, Gandhipuram, Coimbatore',
      phone: '+91 98941 77889',
    },
  });

  console.log('--- Seeding Raw, Packaging & Finished Goods Masters ---');
  const flour = await prisma.item.create({
    data: {
      code: 'RAW-FLOUR-RICE',
      name: 'Flour',
      type: 'RAW',
      unit: 'KG',
      hsnCode: '1102',
      costPrice: 42.0, // Opening rate ₹42
      reorderLevel: 50.0,
    },
  });

  const oil = await prisma.item.create({
    data: {
      code: 'RAW-OIL-COOKING',
      name: 'Cooking oil',
      type: 'RAW',
      unit: 'LITRE',
      hsnCode: '1507',
      costPrice: 140.0,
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
      costPrice: 200.0,
      reorderLevel: 2.0,
    },
  });

  const pouch = await prisma.item.create({
    data: {
      code: 'PKG-POUCH-200G',
      name: '200 g pouch',
      type: 'PACKAGING',
      unit: 'PIECE',
      hsnCode: '3923',
      costPrice: 2.5,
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
      costPrice: 15.0,
      reorderLevel: 15.0,
    },
  });

  // Finished Goods (Murukku 200 g - Benchmark Item)
  const murukku = await prisma.item.create({
    data: {
      code: 'FG-MURUKKU-200G',
      name: 'Murukku 200 g',
      type: 'FINISHED',
      unit: 'PACKET',
      hsnCode: '1905',
      gstRatePct: 5.0,
      sellingPrice: 50.0,
      costPrice: 31.54,
      reorderLevel: 100.0,
    },
  });

  // Finished Goods 2: Madras Mixture 250 g
  const mixture = await prisma.item.create({
    data: {
      code: 'FG-MIXTURE-250G',
      name: 'Madras Mixture 250 g',
      type: 'FINISHED',
      unit: 'PACKET',
      hsnCode: '1905',
      gstRatePct: 5.0,
      sellingPrice: 65.0,
      costPrice: 38.0,
      reorderLevel: 80.0,
    },
  });

  // Finished Goods 3: Special Ribbon Pakoda 200 g
  const pakoda = await prisma.item.create({
    data: {
      code: 'FG-PAKODA-200G',
      name: 'Special Ribbon Pakoda 200 g',
      type: 'FINISHED',
      unit: 'PACKET',
      hsnCode: '1905',
      gstRatePct: 5.0,
      sellingPrice: 55.0,
      costPrice: 33.0,
      reorderLevel: 60.0,
    },
  });

  // Finished Goods 4: Kara Boondi 200 g
  const boondi = await prisma.item.create({
    data: {
      code: 'FG-BOONDI-200G',
      name: 'Kara Boondi 200 g',
      type: 'FINISHED',
      unit: 'PACKET',
      hsnCode: '1905',
      gstRatePct: 5.0,
      sellingPrice: 45.0,
      costPrice: 28.0,
      reorderLevel: 50.0,
    },
  });

  // Finished Goods 5: Traditional Mysore Pak 250 g
  const mysorepak = await prisma.item.create({
    data: {
      code: 'FG-MYSOREPAK-250G',
      name: 'Traditional Mysore Pak 250 g',
      type: 'FINISHED',
      unit: 'PACKET',
      hsnCode: '2106',
      gstRatePct: 5.0,
      sellingPrice: 90.0,
      costPrice: 54.0,
      reorderLevel: 40.0,
    },
  });

  // Finished Goods 6: Kerala Banana Chips 200 g
  const bananachips = await prisma.item.create({
    data: {
      code: 'FG-BANANACHIPS-200G',
      name: 'Kerala Banana Chips 200 g',
      type: 'FINISHED',
      unit: 'PACKET',
      hsnCode: '2008',
      gstRatePct: 5.0,
      sellingPrice: 60.0,
      costPrice: 36.0,
      reorderLevel: 50.0,
    },
  });

  console.log('--- Seeding BOM for Murukku 200g ---');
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

  await LedgerService.recordMovement({
    itemId: mixture.id,
    quantity: 120.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 38.0,
    batchNumber: 'BATCH-MIX-01',
    expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    notes: 'Initial opening stock: 120 packets @ ₹38.00',
  });

  await LedgerService.recordMovement({
    itemId: pakoda.id,
    quantity: 95.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 33.0,
    batchNumber: 'BATCH-PAK-01',
    expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    notes: 'Initial opening stock: 95 packets @ ₹33.00',
  });

  await LedgerService.recordMovement({
    itemId: boondi.id,
    quantity: 110.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 28.0,
    batchNumber: 'BATCH-BOON-01',
    expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    notes: 'Initial opening stock: 110 packets @ ₹28.00',
  });

  await LedgerService.recordMovement({
    itemId: mysorepak.id,
    quantity: 60.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 54.0,
    batchNumber: 'BATCH-MYS-01',
    expiryDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    notes: 'Initial opening stock: 60 packets @ ₹54.00',
  });

  await LedgerService.recordMovement({
    itemId: bananachips.id,
    quantity: 75.0,
    movementType: 'OPENING_BALANCE',
    referenceType: 'SEED',
    unitCost: 36.0,
    batchNumber: 'BATCH-BAN-01',
    expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    notes: 'Initial opening stock: 75 packets @ ₹36.00',
  });

  console.log('--- Seeding Analytics Metrics into MySQL ---');
  await prisma.analyticsMetric.createMany({
    data: [
      {
        metricKey: 'kpi_total_revenue',
        category: 'KPI',
        label: 'Total Revenue',
        value: 12480,
        trendPct: 12.4,
      },
      {
        metricKey: 'kpi_production_volume',
        category: 'KPI',
        label: 'Factory Production Volume',
        value: 45200,
        unit: 'pkts',
        trendPct: 4.9,
      },
      {
        metricKey: 'kpi_conversion_rate',
        category: 'KPI',
        label: 'BOM Conversion Rate',
        value: 94.0,
        unit: '%',
        trendPct: 1.3,
      },
      {
        metricKey: 'kpi_tasks_automated',
        category: 'KPI',
        label: 'Tasks Automated',
        value: 18400,
        trendPct: 9.1,
      },
      {
        metricKey: 'revenue_series_weekly',
        category: 'REVENUE_SERIES',
        label: 'Weekly Inflow Data',
        value: 30975,
        metadata: JSON.stringify([
          { name: 'Mon', revenue: 3200, active: false },
          { name: 'Tue', revenue: 4100, active: false },
          { name: 'Wed', revenue: 2800, active: false },
          { name: 'Thu', revenue: 5400, active: false },
          { name: 'Fri', revenue: 6100, active: false },
          { name: 'Sat', revenue: 7875, active: true },
          { name: 'Sun', revenue: 1600, active: false },
        ]),
      },
      {
        metricKey: 'revenue_series_monthly',
        category: 'REVENUE_SERIES',
        label: 'Monthly Inflow Data',
        value: 304665,
        metadata: JSON.stringify([
          { name: 'Jul', revenue: 18200, active: false },
          { name: 'Aug', revenue: 21400, active: false },
          { name: 'Sep', revenue: 28165, active: true },
          { name: 'Oct', revenue: 23900, active: false },
          { name: 'Nov', revenue: 31200, active: false },
          { name: 'Dec', revenue: 34800, active: false },
          { name: 'Jan', revenue: 19500, active: false },
          { name: 'Feb', revenue: 22800, active: false },
          { name: 'Mar', revenue: 26100, active: false },
          { name: 'Apr', revenue: 20400, active: false },
          { name: 'May', revenue: 29500, active: false },
          { name: 'Jun', revenue: 24700, active: false },
        ]),
      },
      {
        metricKey: 'revenue_series_yearly',
        category: 'REVENUE_SERIES',
        label: 'Yearly Inflow Data',
        value: 1552000,
        metadata: JSON.stringify([
          { name: '2022', revenue: 185000, active: false },
          { name: '2023', revenue: 242000, active: false },
          { name: '2024', revenue: 315000, active: false },
          { name: '2025', revenue: 382000, active: true },
          { name: '2026', revenue: 428000, active: false },
        ]),
      },
      {
        metricKey: 'workflow_performance',
        category: 'WORKFLOW',
        label: 'Workflow Performance',
        value: 78.0,
        metadata: JSON.stringify({
          overallPct: 78,
          successfulPct: 60,
          inProgressPct: 26,
          failedPct: 14,
          checklists: [
            { label: 'Customer support & salesman order bot', pct: 97, change: '+2.1%', isPositive: true },
            { label: 'Lead qualification & distributor onboarding', pct: 68, change: '-3.4%', isPositive: false },
            { label: 'Order-to-GST Invoice automation', pct: 88, change: '+4.2%', isPositive: true },
            { label: 'Repeat order replenishment cycle', pct: 92, change: '+1.8%', isPositive: true },
          ],
        }),
      },
      {
        metricKey: 'revenue_breakdown_monthly',
        category: 'BREAKDOWN',
        label: 'Monthly Stacked Breakdown',
        value: 12480,
        metadata: JSON.stringify([
          { month: 'Jan', products: 1100, rawMaterials: 2200, overheads: 1400 },
          { month: 'Feb', products: 1300, rawMaterials: 2400, overheads: 1500 },
          { month: 'Mar', products: 1200, rawMaterials: 2100, overheads: 1300 },
          { month: 'Apr', products: 2200, rawMaterials: 3400, overheads: 2100 },
          { month: 'May', products: 3800, rawMaterials: 4800, overheads: 2900 },
          { month: 'Jun', products: 1900, rawMaterials: 2700, overheads: 1600 },
          { month: 'Jul', products: 2100, rawMaterials: 2900, overheads: 1800 },
          { month: 'Aug', products: 2800, rawMaterials: 3900, overheads: 2400 },
          { month: 'Sep', products: 1700, rawMaterials: 2800, overheads: 1900 },
          { month: 'Oct', products: 2400, rawMaterials: 3600, overheads: 2200 },
          { month: 'Nov', products: 3100, rawMaterials: 4300, overheads: 2700 },
          { month: 'Dec', products: 3600, rawMaterials: 4900, overheads: 3100 },
        ]),
      },
      {
        metricKey: 'channel_performance',
        category: 'CHANNEL',
        label: 'Sales Channels',
        value: 100,
        metadata: JSON.stringify([
          { name: 'Direct Field Sales', ctr: 42, label: '42% CTR' },
          { name: 'Distributor Bulk Network', ctr: 53, label: '53% CTR' },
          { name: 'Direct Retail Despatch', ctr: 24, label: '24% CTR' },
        ]),
      },
      {
        metricKey: 'revenue_target_gauge',
        category: 'GAUGE',
        label: 'Monthly Revenue Goal',
        value: 82400,
        secondaryValue: 82.0,
        metadata: JSON.stringify({
          goal: 82400,
          achievedPct: 82,
          statusText: 'Monthly revenue target 82% achieved.',
        }),
      },
      {
        metricKey: 'category_performance',
        category: 'CATEGORY',
        label: 'Performing Categories',
        value: 100,
        metadata: JSON.stringify([
          { name: 'Murukku 200 g', share: 42, isBest: true },
          { name: 'Madras Mixture 250 g', share: 35, isBest: false },
          { name: 'Ribbon Pakoda 200 g', share: 23, isBest: false },
        ]),
      },
      {
        metricKey: 'batch_costing_breakdown',
        category: 'BREAKDOWN',
        label: 'Murukku 200g Cost Breakdown',
        value: 6065,
        metadata: JSON.stringify([
          { name: 'Flour (Raw Material)', value: 1800, color: '#f59e0b' },
          { name: 'Cooking Oil', value: 1470, color: '#3b82f6' },
          { name: 'Pouches & Cartons', value: 620, color: '#10b981' },
          { name: 'Labour & Overheads', value: 1800, color: '#8b5cf6' },
          { name: 'GST & Statutory', value: 375, color: '#ec4899' },
        ]),
      },
    ],
  });

  console.log('--- Seeding ML Historical Records into MySQL ---');
  await prisma.mLHistoricalRecord.createMany({
    data: [
      { modelType: 'DEMAND_FORECAST', periodLabel: 'Day 1', primaryVal: 190, secondaryVal: 195, metadata: JSON.stringify({ upperCI: 210, lowerCI: 180 }) },
      { modelType: 'DEMAND_FORECAST', periodLabel: 'Day 4', primaryVal: 210, secondaryVal: 205, metadata: JSON.stringify({ upperCI: 225, lowerCI: 185 }) },
      { modelType: 'DEMAND_FORECAST', periodLabel: 'Day 7', primaryVal: 240, secondaryVal: 230, metadata: JSON.stringify({ upperCI: 255, lowerCI: 210 }) },
      { modelType: 'DEMAND_FORECAST', periodLabel: 'Day 10', primaryVal: 220, secondaryVal: 235, metadata: JSON.stringify({ upperCI: 260, lowerCI: 215 }) },
      { modelType: 'DEMAND_FORECAST', periodLabel: 'Day 13', primaryVal: 0, secondaryVal: 250, metadata: JSON.stringify({ upperCI: 280, lowerCI: 225 }) },
      { modelType: 'DEMAND_FORECAST', periodLabel: 'Day 16', primaryVal: 0, secondaryVal: 270, metadata: JSON.stringify({ upperCI: 300, lowerCI: 240 }) },
      { modelType: 'DEMAND_FORECAST', periodLabel: 'Day 20', primaryVal: 0, secondaryVal: 310, metadata: JSON.stringify({ upperCI: 345, lowerCI: 275 }) },
      { modelType: 'DEMAND_FORECAST', periodLabel: 'Day 25', primaryVal: 0, secondaryVal: 330, metadata: JSON.stringify({ upperCI: 370, lowerCI: 290 }) },
      { modelType: 'DEMAND_FORECAST', periodLabel: 'Day 30', primaryVal: 0, secondaryVal: 350, metadata: JSON.stringify({ upperCI: 390, lowerCI: 310 }) },

      { modelType: 'CREDIT_RISK', periodLabel: 'Retailer A (Chennai, TN)', primaryVal: 18, secondaryVal: 3875, category: 'LOW', metadata: JSON.stringify({ customerId: 'CUST-RET-A', creditLimit: 25000 }) },
      { modelType: 'CREDIT_RISK', periodLabel: 'Distributor B (Bengaluru, KA)', primaryVal: 68, secondaryVal: 14200, category: 'HIGH', metadata: JSON.stringify({ customerId: 'CUST-DIST-B', creditLimit: 10000 }) },
      { modelType: 'CREDIT_RISK', periodLabel: 'Murugan Sweets & Snacks (Madurai)', primaryVal: 24, secondaryVal: 2400, category: 'LOW', metadata: JSON.stringify({ customerId: 'CUST-RET-C', creditLimit: 30000 }) },
      { modelType: 'CREDIT_RISK', periodLabel: 'Krishna Departmental (Trichy)', primaryVal: 14, secondaryVal: 1200, category: 'LOW', metadata: JSON.stringify({ customerId: 'CUST-RET-D', creditLimit: 35000 }) },
      { modelType: 'CREDIT_RISK', periodLabel: 'Annapoorna Distributors (Coimbatore)', primaryVal: 42, secondaryVal: 7900, category: 'MODERATE', metadata: JSON.stringify({ customerId: 'CUST-DIST-E', creditLimit: 15000 }) },

      { modelType: 'BATCH_VARIANCE', periodLabel: 'B-101', primaryVal: 1.2, secondaryVal: -1.0, isAnomaly: false },
      { modelType: 'BATCH_VARIANCE', periodLabel: 'B-102', primaryVal: -0.5, secondaryVal: 0.5, isAnomaly: false },
      { modelType: 'BATCH_VARIANCE', periodLabel: 'B-103', primaryVal: 2.1, secondaryVal: -1.8, isAnomaly: false },
      { modelType: 'BATCH_VARIANCE', periodLabel: 'B-104', primaryVal: 0.8, secondaryVal: 1.2, isAnomaly: false },
      { modelType: 'BATCH_VARIANCE', periodLabel: 'B-105', primaryVal: 1.5, secondaryVal: -2.0, isAnomaly: false },
      { modelType: 'BATCH_VARIANCE', periodLabel: 'B-106', primaryVal: 5.0, secondaryVal: -6.0, isAnomaly: true, metadata: 'Benchmark Section 5 Batch Run' },
    ],
  });

  console.log('--- Master Data Seeded Successfully! ---');
  return {
    users: { salesmanA, salesmanB, admin, supervisor, auditor, owner },
    customers: { retailerA, distributorB, customerC, customerD, customerE },
    items: { flour, oil, spice, pouch, carton, murukku, mixture, pakoda, boondi, mysorepak, bananachips },
    bom,
  };
}

if (require.main === module) {
  seedBenchmarkMasterData()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
