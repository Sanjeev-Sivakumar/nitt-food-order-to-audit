import prisma from './prisma';
import { LedgerService } from './ledger-service';
import { calculateGST, roundMoney, roundQty, toDecimal } from './decimal';

export interface CreateOrderItemInput {
  itemId: string;
  quantity: number;
  unitPrice?: number;
}

export interface CreateOrderInput {
  customerId: string;
  salesmanId?: string;
  items: CreateOrderItemInput[];
  notes?: string;
}

export class SalesService {
  /**
   * Creates a new field sales order
   */
  static async createOrder(input: CreateOrderInput) {
    const customer = await prisma.customer.findUnique({
      where: { id: input.customerId },
    });
    if (!customer) throw new Error(`Customer ${input.customerId} not found`);

    const orderCount = await prisma.order.count();
    const orderNumber = `ORD-${String(orderCount + 1).padStart(4, '0')}`;

    let totalTaxable = toDecimal(0);
    const orderItemsData: any[] = [];

    for (const it of input.items) {
      const item = await prisma.item.findUnique({ where: { id: it.itemId } });
      if (!item) throw new Error(`Item ${it.itemId} not found`);

      const price = it.unitPrice !== undefined ? it.unitPrice : item.sellingPrice;
      const taxable = toDecimal(it.quantity).times(price);
      totalTaxable = totalTaxable.plus(taxable);

      orderItemsData.push({
        itemId: item.id,
        quantity: roundQty(it.quantity),
        unitPrice: roundMoney(price),
        taxableAmount: roundMoney(taxable.toNumber()),
      });
    }

    return await prisma.order.create({
      data: {
        orderNumber,
        customerId: customer.id,
        salesmanId: input.salesmanId,
        status: 'SUBMITTED',
        notes: input.notes,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: { include: { item: true } },
        customer: true,
      },
    });
  }

  /**
   * Checks whether finished-goods stock covers the order items
   */
  static async checkStockAvailability(orderId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: { include: { item: true } },
      },
    });

    if (!order) throw new Error(`Order ${orderId} not found`);

    const checks: any[] = [];
    let hasShortage = false;

    for (const orderItem of order.items) {
      const currentStock = orderItem.item.currentStock;
      const requested = orderItem.quantity;
      const isShort = currentStock < requested;

      if (isShort) hasShortage = true;

      checks.push({
        itemId: orderItem.itemId,
        itemName: orderItem.item.name,
        requestedQty: requested,
        availableQty: currentStock,
        shortageQty: isShort ? roundQty(requested - currentStock) : 0,
        isSufficient: !isShort,
      });
    }

    return {
      orderId,
      canFulfill: !hasShortage,
      hasShortage,
      checks,
    };
  }

  /**
   * Approves order, computes GST by place of supply, and generates GST invoice.
   */
  static async approveAndGenerateInvoice(orderId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        customer: true,
        items: { include: { item: true } },
      },
    });

    if (!order) throw new Error(`Order ${orderId} not found`);

    const invoiceCount = await prisma.invoice.count();
    const invoiceNumber = `INV/2026-27/${String(invoiceCount + 1).padStart(4, '0')}`;
    const placeOfSupply = `${order.customer.stateCode}-${order.customer.stateName}`;

    let totalTaxable = toDecimal(0);
    let totalCgst = toDecimal(0);
    let totalSgst = toDecimal(0);
    let totalIgst = toDecimal(0);

    const invoiceItemsData: any[] = [];

    for (const item of order.items) {
      const gst = calculateGST(
        item.taxableAmount,
        order.customer.stateCode,
        item.item.gstRatePct
      );

      totalTaxable = totalTaxable.plus(gst.taxableValue);
      totalCgst = totalCgst.plus(gst.cgstAmount);
      totalSgst = totalSgst.plus(gst.sgstAmount);
      totalIgst = totalIgst.plus(gst.igstAmount);

      invoiceItemsData.push({
        itemId: item.itemId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        hsnCode: item.item.hsnCode,
        gstRatePct: item.item.gstRatePct,
        taxableValue: gst.taxableValue,
        cgstAmount: gst.cgstAmount,
        sgstAmount: gst.sgstAmount,
        igstAmount: gst.igstAmount,
        totalAmount: gst.totalAmount,
      });
    }

    const totalInvoiceAmount = totalTaxable.plus(totalCgst).plus(totalSgst).plus(totalIgst);

    return await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          orderId: order.id,
          customerId: order.customerId,
          placeOfSupply,
          taxableValue: roundMoney(totalTaxable.toNumber()),
          cgstAmount: roundMoney(totalCgst.toNumber()),
          sgstAmount: roundMoney(totalSgst.toNumber()),
          igstAmount: roundMoney(totalIgst.toNumber()),
          totalAmount: roundMoney(totalInvoiceAmount.toNumber()),
          status: 'ISSUED',
          items: {
            create: invoiceItemsData,
          },
        },
        include: {
          items: { include: { item: true } },
          customer: true,
        },
      });

      await tx.order.update({
        where: { id: order.id },
        data: { status: 'INVOICED' },
      });

      return invoice;
    }, { timeout: 30000, maxWait: 15000 });
  }

  /**
   * Records dispatch of invoiced goods and decrements finished goods stock.
   */
  static async recordDispatch(invoiceId: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        items: { include: { item: true } },
        order: true,
      },
    });

    if (!invoice) throw new Error(`Invoice ${invoiceId} not found`);

    return await prisma.$transaction(async (tx) => {
      for (const item of invoice.items) {
        await LedgerService.recordMovement(
          {
            itemId: item.itemId,
            quantity: -item.quantity,
            movementType: 'DISPATCH',
            referenceType: 'INVOICE',
            referenceId: invoice.invoiceNumber,
            notes: `Dispatched against ${invoice.invoiceNumber}`,
          },
          tx
        );
      }

      if (invoice.orderId) {
        await tx.order.update({
          where: { id: invoice.orderId },
          data: { status: 'DISPATCHED' },
        });
      }

      return {
        success: true,
        invoiceNumber: invoice.invoiceNumber,
        dispatchedItems: invoice.items.length,
      };
    }, { timeout: 30000, maxWait: 15000 });
  }

  /**
   * Records payment received against invoice or customer
   */
  static async recordPayment(input: {
    customerId: string;
    invoiceId?: string;
    amount: number;
    paymentMode?: string;
    referenceNo?: string;
    notes?: string;
  }) {
    const paymentCount = await prisma.payment.count();
    const paymentNumber = `RCPT-${String(paymentCount + 1).padStart(4, '0')}`;

    const payment = await prisma.payment.create({
      data: {
        paymentNumber,
        customerId: input.customerId,
        invoiceId: input.invoiceId,
        amount: roundMoney(input.amount),
        paymentMode: input.paymentMode || 'CASH',
        referenceNo: input.referenceNo,
        notes: input.notes,
      },
    });

    // Check if invoice is fully paid
    if (input.invoiceId) {
      const invoice = await prisma.invoice.findUnique({
        where: { id: input.invoiceId },
        include: { payments: true },
      });

      if (invoice) {
        const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
        if (totalPaid >= invoice.totalAmount) {
          await prisma.invoice.update({
            where: { id: invoice.id },
            data: { status: 'PAID' },
          });
        } else if (totalPaid > 0) {
          await prisma.invoice.update({
            where: { id: invoice.id },
            data: { status: 'PARTIALLY_PAID' },
          });
        }
      }
    }

    return payment;
  }

  /**
   * Computes outstanding balance for a customer
   */
  static async getCustomerOutstanding(customerId: string) {
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      include: {
        invoices: true,
        payments: true,
      },
    });

    if (!customer) throw new Error(`Customer ${customerId} not found`);

    let totalBilled = toDecimal(0);
    for (const inv of customer.invoices) {
      if (inv.status !== 'CANCELLED') {
        totalBilled = totalBilled.plus(toDecimal(inv.totalAmount));
      }
    }

    let totalPaid = toDecimal(0);
    for (const p of customer.payments) {
      totalPaid = totalPaid.plus(toDecimal(p.amount));
    }

    const outstanding = totalBilled.minus(totalPaid);

    return {
      customerId: customer.id,
      customerName: customer.name,
      totalBilled: roundMoney(totalBilled.toNumber()),
      totalPaid: roundMoney(totalPaid.toNumber()),
      outstanding: roundMoney(outstanding.toNumber()),
    };
  }
}
