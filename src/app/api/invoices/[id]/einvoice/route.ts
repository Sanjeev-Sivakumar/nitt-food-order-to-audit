import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const invoiceId = params.id;
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { customer: true },
    });

    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    // Mock NIC Government e-Invoice Portal Generation
    // 64-character SHA-256 IRN hash
    const hashSeed = `${invoice.invoiceNumber}-${invoice.customer.gstin || 'URP'}-${invoice.totalAmount}-${Date.now()}`;
    const irn = crypto.createHash('sha256').update(hashSeed).digest('hex');

    // 12-digit e-Way Bill number
    const ewayBillNo = `1412${Math.floor(10000000 + Math.random() * 90000000)}`;
    const vehicleNumber = invoice.customer.stateCode === '33' ? 'TN 45 AX 8821' : 'KA 01 MJ 3321';
    const ewayBillDate = new Date();

    const updated = await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        irnNumber: irn,
        ewayBillNo,
        vehicleNumber,
        ewayBillDate,
      },
      include: { customer: true, items: { include: { item: true } } },
    });

    return NextResponse.json({
      success: true,
      message: 'NIC Government e-Invoice (IRN) & e-Way Bill generated successfully',
      invoice: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
