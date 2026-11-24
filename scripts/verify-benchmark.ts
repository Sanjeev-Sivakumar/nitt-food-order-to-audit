import prisma from '../src/lib/prisma';
import { seedBenchmarkMasterData } from '../prisma/seed';
import { LedgerService } from '../src/lib/ledger-service';
import { ProductionService } from '../src/lib/production-service';
import { SalesService } from '../src/lib/sales-service';
import { ReportsService } from '../src/lib/reports-service';
import { TallyService } from '../src/lib/tally-service';

async function runBenchmarkVerification() {
  console.log('\n================================================================');
  console.log('   NIT TIRUCHIRAPPALLI - ORDER-TO-AUDIT BENCHMARK TEST SUITE    ');
  console.log('================================================================\n');

  // Step 0: Seed Master Data & Opening Balances
  console.log('>>> [Step 0] Seeding Master Data & Opening Inventory...');
  const seed = await seedBenchmarkMasterData();
  const { flour, oil, spice, pouch, carton, murukku } = seed.items;
  const { retailerA, distributorB } = seed.customers;
  const { bom } = seed;

  // Step 1: Record purchase of 60 kg flour at ₹45/kg
  console.log('\n>>> [Step 1] Recording purchase of 60 kg flour @ ₹45/kg...');
  await LedgerService.recordMovement({
    itemId: flour.id,
    quantity: 60.0,
    movementType: 'PURCHASE',
    referenceType: 'PO',
    referenceId: 'PO-2026-001',
    unitCost: 45.0,
    notes: 'Purchase of 60 kg flour at ₹45/kg',
  });
  // Update costPrice to ₹45 or weighted average
  await prisma.item.update({
    where: { id: flour.id },
    data: { costPrice: 45.0 },
  });

  // Step 2 & 3: Production Run with Overheads (Step 8 included)
  console.log('\n>>> [Step 2, 3 & 8] Executing Production Run of Murukku 200g...');
  console.log('    Issued: 40 kg Flour, 10.5 L Oil (0.5L excess), 1.2 kg Spice Mix');
  console.log('    Output: 188 good packets, 6 damaged pouches, 9 cartons used');
  console.log('    Overheads: Labour ₹1,200, Gas/Power ₹600');

  const prodResult = await ProductionService.executeProductionRun({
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
    notes: 'Benchmark Run 1',
  });

  // Check finished goods stock after run
  const murukkuAfterRun = await prisma.item.findUnique({ where: { id: murukku.id } });

  // Step 4: Salesman A places order for Retailer A (Tamil Nadu): 150 packets
  console.log('\n>>> [Step 4] Salesman A creates order for Retailer A (150 packets)...');
  const orderRetailerA = await SalesService.createOrder({
    customerId: retailerA.id,
    items: [{ itemId: murukku.id, quantity: 150.0 }],
    notes: 'Order from mobile app',
  });

  // Step 5: Admin approves, raises GST invoice, records dispatch
  console.log('\n>>> [Step 5] Admin approves order, generates GST invoice, records dispatch...');
  const stockCheckA = await SalesService.checkStockAvailability(orderRetailerA.id);
  console.log(`    Stock check: Sufficient = ${stockCheckA.canFulfill}`);

  const invoiceRetailerA = await SalesService.approveAndGenerateInvoice(orderRetailerA.id);
  console.log(`    Generated Invoice: ${invoiceRetailerA.invoiceNumber}`);
  console.log(`    Taxable: ₹${invoiceRetailerA.taxableValue}, CGST: ₹${invoiceRetailerA.cgstAmount}, SGST: ₹${invoiceRetailerA.sgstAmount}, Total: ₹${invoiceRetailerA.totalAmount}`);

  await SalesService.recordDispatch(invoiceRetailerA.id);
  console.log('    Dispatch recorded: Finished goods stock decremented.');

  // Check finished goods stock after dispatch
  const murukkuAfterDispatch = await prisma.item.findUnique({ where: { id: murukku.id } });

  // Step 6: Salesman B places order for Distributor B (Karnataka): 120 packets
  console.log('\n>>> [Step 6] Salesman B creates order for Distributor B (120 packets)...');
  const orderDistributorB = await SalesService.createOrder({
    customerId: distributorB.id,
    items: [{ itemId: murukku.id, quantity: 120.0 }],
  });

  const stockCheckB = await SalesService.checkStockAvailability(orderDistributorB.id);
  console.log(`    Stock check for Distributor B: Can Fulfill = ${stockCheckB.canFulfill}`);
  console.log(`    Shortage Flagged: ${stockCheckB.checks[0].shortageQty} packets short`);

  // Step 7: Record payment of ₹4,000 from Retailer A
  console.log('\n>>> [Step 7] Recording payment of ₹4,000 from Retailer A...');
  await SalesService.recordPayment({
    customerId: retailerA.id,
    invoiceId: invoiceRetailerA.id,
    amount: 4000.0,
    paymentMode: 'BANK_TRANSFER',
    referenceNo: 'NEFT-889922',
  });

  const retailerAOutstanding = await SalesService.getCustomerOutstanding(retailerA.id);
  console.log(`    Retailer A Total Billed: ₹${retailerAOutstanding.totalBilled}`);
  console.log(`    Retailer A Total Paid:   ₹${retailerAOutstanding.totalPaid}`);
  console.log(`    Retailer A Outstanding:  ₹${retailerAOutstanding.outstanding}`);

  // Fetch all closing balances
  const flourFinal = await prisma.item.findUnique({ where: { id: flour.id } });
  const oilFinal = await prisma.item.findUnique({ where: { id: oil.id } });
  const pouchFinal = await prisma.item.findUnique({ where: { id: pouch.id } });
  const cartonFinal = await prisma.item.findUnique({ where: { id: carton.id } });

  // Step 9: Reports generation
  console.log('\n>>> [Step 9] Generating Auditor Reports & Tally XML...');
  const salesReg = await ReportsService.getSalesRegister();
  const gstr1 = await ReportsService.getGSTR1Summary();
  const stockSummary = await ReportsService.getStockSummary();
  const tallyXML = await TallyService.generateSalesVoucherXML();

  console.log(`    Sales Register Invoices: ${salesReg.invoices.length}`);
  console.log(`    GSTR-1 Outward Records:  ${gstr1.length}`);
  console.log(`    Stock Summary Items:     ${stockSummary.length}`);
  console.log(`    Tally XML Generated:     ${tallyXML.length} bytes`);

  // ============================================================================
  // ASSERTIONS & BENCHMARK VERIFICATION TABLE
  // ============================================================================
  console.log('\n================================================================');
  console.log('              SECTION 5 RESULTS VERIFICATION TABLE              ');
  console.log('================================================================');

  const oilActual = prodResult.actualsData.find((a) => a.rawItemId === oil.id);

  const checks = [
    {
      check: 'Flour closing balance',
      expected: '120 kg (100 + 60 − 40)',
      actual: `${flourFinal?.currentStock} kg`,
      pass: flourFinal?.currentStock === 120,
    },
    {
      check: 'Oil closing balance',
      expected: '19.5 L',
      actual: `${oilFinal?.currentStock} L`,
      pass: oilFinal?.currentStock === 19.5,
    },
    {
      check: 'Pouches closing balance',
      expected: '306 (188 used + 6 damaged)',
      actual: `${pouchFinal?.currentStock} pieces`,
      pass: pouchFinal?.currentStock === 306,
    },
    {
      check: 'Finished goods after run',
      expected: '238 packets (50 + 188)',
      actual: `${murukkuAfterRun?.currentStock} packets`,
      pass: murukkuAfterRun?.currentStock === 238,
    },
    {
      check: 'Finished goods after Retailer A dispatch',
      expected: '88 packets',
      actual: `${murukkuAfterDispatch?.currentStock} packets`,
      pass: murukkuAfterDispatch?.currentStock === 88,
    },
    {
      check: 'Yield variance',
      expected: '188 vs 200 expected, −6%, flagged',
      actual: `${prodResult.yieldVariancePct}%, flagged: ${prodResult.isYieldFlagged}`,
      pass: prodResult.yieldVariancePct === -6.0 && prodResult.isYieldFlagged === true,
    },
    {
      check: 'Oil consumption variance',
      expected: '+5%, flagged',
      actual: `${oilActual?.variancePct}%, flagged: ${oilActual?.isConsumptionFlagged}`,
      pass: oilActual?.variancePct === 5.0 && oilActual?.isConsumptionFlagged === true,
    },
    {
      check: 'Retailer A invoice',
      expected: '₹7,500 taxable + ₹187.50 CGST + ₹187.50 SGST = ₹7,875',
      actual: `₹${invoiceRetailerA.taxableValue} + ₹${invoiceRetailerA.cgstAmount} + ₹${invoiceRetailerA.sgstAmount} = ₹${invoiceRetailerA.totalAmount}`,
      pass:
        invoiceRetailerA.taxableValue === 7500 &&
        invoiceRetailerA.cgstAmount === 187.5 &&
        invoiceRetailerA.sgstAmount === 187.5 &&
        invoiceRetailerA.totalAmount === 7875,
    },
    {
      check: 'Retailer A outstanding',
      expected: '₹3,875',
      actual: `₹${retailerAOutstanding.outstanding}`,
      pass: retailerAOutstanding.outstanding === 3875,
    },
    {
      check: 'Distributor B order shortage',
      expected: 'Shortage of 32 packets flagged',
      actual: `Shortage of ${stockCheckB.checks[0].shortageQty} packets, flagged: ${stockCheckB.hasShortage}`,
      pass: stockCheckB.checks[0].shortageQty === 32 && stockCheckB.hasShortage === true,
    },
    {
      check: 'Cost per packet & margin',
      expected: 'Valuation and overhead rule stated',
      actual: `Cost: ₹${prodResult.costPerPacket}/pkt (Selling: ₹50, Margin: ₹${(50 - prodResult.costPerPacket).toFixed(2)})`,
      pass: prodResult.costPerPacket > 0,
    },
  ];

  let allPass = true;
  for (const c of checks) {
    const status = c.pass ? '✅ [PASS]' : '❌ [FAIL]';
    if (!c.pass) allPass = false;
    console.log(`${status} | ${c.check.padEnd(40)} | Expected: ${c.expected.padEnd(45)} | Actual: ${c.actual}`);
  }

  console.log('\n================================================================');
  if (allPass) {
    console.log('   🎉 ALL 11 BENCHMARK CHECKS PASSED WITH 100% MATHEMATICAL PRECISION!');
  } else {
    console.log('   ⚠️ SOME BENCHMARK CHECKS FAILED! Please inspect table above.');
  }
  console.log('================================================================\n');

  // Verify Stock Ledger Reconciliation
  console.log('>>> Auditing Stock Ledger Reconciliation for all items:');
  const items = [flour, oil, spice, pouch, carton, murukku];
  for (const it of items) {
    const rec = await LedgerService.reconcileStock(it.id);
    console.log(`    ${it.name.padEnd(25)}: Ledger Sum = ${rec.computedStock}, Cached = ${rec.cachedStock} -> [Reconciled: ${rec.isReconciled}]`);
  }
  console.log('\n');

  if (!allPass) {
    process.exit(1);
  }
}

runBenchmarkVerification()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
