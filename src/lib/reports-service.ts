import prisma from './prisma';
import { roundMoney, roundQty } from './decimal';

export class ReportsService {
  /**
   * Sales Register with Customer, GSTIN, Taxable, CGST, SGST, IGST, and Total
   */
  static async getSalesRegister(startDate?: Date, endDate?: Date) {
    const whereClause: any = { status: { not: 'CANCELLED' } };
    if (startDate || endDate) {
      whereClause.invoiceDate = {};
      if (startDate) whereClause.invoiceDate.gte = startDate;
      if (endDate) whereClause.invoiceDate.lte = endDate;
    }

    const invoices = await prisma.invoice.findMany({
      where: whereClause,
      include: { customer: true, items: { include: { item: true } } },
      orderBy: { invoiceDate: 'desc' },
    });

    const summary = invoices.reduce(
      (acc, inv) => {
        acc.totalTaxable += inv.taxableValue;
        acc.totalCgst += inv.cgstAmount;
        acc.totalSgst += inv.sgstAmount;
        acc.totalIgst += inv.igstAmount;
        acc.grandTotal += inv.totalAmount;
        return acc;
      },
      { totalTaxable: 0, totalCgst: 0, totalSgst: 0, totalIgst: 0, grandTotal: 0 }
    );

    return {
      invoices,
      summary: {
        totalTaxable: roundMoney(summary.totalTaxable),
        totalCgst: roundMoney(summary.totalCgst),
        totalSgst: roundMoney(summary.totalSgst),
        totalIgst: roundMoney(summary.totalIgst),
        grandTotal: roundMoney(summary.grandTotal),
      },
    };
  }

  /**
   * GSTR-1 Outward Supplies mapping
   */
  static async getGSTR1Summary() {
    const invoices = await prisma.invoice.findMany({
      where: { status: { not: 'CANCELLED' } },
      include: { customer: true },
      orderBy: { invoiceDate: 'asc' },
    });

    // Group into B2B supplies
    const b2bList = invoices.map((inv) => ({
      gstin: inv.customer.gstin || 'UNREGISTERED',
      customerName: inv.customer.name,
      invoiceNumber: inv.invoiceNumber,
      invoiceDate: inv.invoiceDate.toISOString().split('T')[0],
      invoiceValue: inv.totalAmount,
      placeOfSupply: inv.placeOfSupply,
      ratePct: 5.0,
      taxableValue: inv.taxableValue,
      cgst: inv.cgstAmount,
      sgst: inv.sgstAmount,
      igst: inv.igstAmount,
    }));

    return b2bList;
  }

  /**
   * Stock Summary across Raw, Packaging, and Finished Goods
   */
  static async getStockSummary() {
    const items = await prisma.item.findMany({
      orderBy: [{ type: 'asc' }, { name: 'asc' }],
    });

    return items.map((item) => {
      const isLowStock = item.reorderLevel > 0 && item.currentStock <= item.reorderLevel;
      return {
        id: item.id,
        code: item.code,
        name: item.name,
        type: item.type,
        unit: item.unit,
        currentStock: item.currentStock,
        costPrice: item.costPrice,
        stockValue: roundMoney(item.currentStock * item.costPrice),
        reorderLevel: item.reorderLevel,
        isLowStock,
      };
    });
  }

  /**
   * Production Variance Report
   */
  static async getProductionVarianceReport() {
    return await prisma.productionRun.findMany({
      include: {
        bom: true,
        finishedItem: true,
        actualItems: {
          include: { rawItem: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Receivables Ageing Report (0-30 days, 31-60 days, 60+ days)
   */
  static async getReceivablesAgeing() {
    const customers = await prisma.customer.findMany({
      include: {
        invoices: {
          where: { status: { in: ['ISSUED', 'PARTIALLY_PAID'] } },
          include: { payments: true },
        },
        payments: true,
      },
    });

    const now = new Date();

    return customers.map((c) => {
      let bucket0to30 = 0;
      let bucket31to60 = 0;
      let bucket60Plus = 0;
      let totalDue = 0;

      for (const inv of c.invoices) {
        const paidForInv = inv.payments.reduce((s, p) => s + p.amount, 0);
        const pending = inv.totalAmount - paidForInv;

        if (pending > 0) {
          totalDue += pending;
          const ageDays = Math.floor(
            (now.getTime() - new Date(inv.invoiceDate).getTime()) / (1000 * 3600 * 24)
          );

          if (ageDays <= 30) bucket0to30 += pending;
          else if (ageDays <= 60) bucket31to60 += pending;
          else bucket60Plus += pending;
        }
      }

      return {
        customerId: c.id,
        customerName: c.name,
        customerType: c.type,
        stateName: c.stateName,
        bucket0to30: roundMoney(bucket0to30),
        bucket31to60: roundMoney(bucket31to60),
        bucket60Plus: roundMoney(bucket60Plus),
        totalDue: roundMoney(totalDue),
      };
    });
  }

  /**
   * Low Stock & Reorder Alerts (Feature 5)
   */
  static async getLowStockAlerts() {
    const items = await prisma.item.findMany({
      where: {
        reorderLevel: { gt: 0 },
      },
    });

    return items
      .filter((it) => it.currentStock <= it.reorderLevel)
      .map((it) => ({
        id: it.id,
        code: it.code,
        name: it.name,
        type: it.type,
        currentStock: it.currentStock,
        reorderLevel: it.reorderLevel,
        unit: it.unit,
        deficit: roundQty(it.reorderLevel - it.currentStock),
      }));
  }
}
