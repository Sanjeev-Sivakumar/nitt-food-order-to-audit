import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { SalesService } from '@/lib/sales-service';

export const dynamic = 'force-dynamic';


export async function GET() {
  try {
    const invoices = await prisma.invoice.findMany({
      include: {
        customer: true,
        order: true,
        items: { include: { item: true } },
        payments: true,
      },
      orderBy: { invoiceDate: 'desc' },
    });
    return NextResponse.json(invoices);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
