import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { SalesService } from '@/lib/sales-service';

export const dynamic = 'force-dynamic';


export async function GET() {
  try {
    const payments = await prisma.payment.findMany({
      include: { customer: true, invoice: true },
      orderBy: { paymentDate: 'desc' },
    });
    return NextResponse.json(payments);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const payment = await SalesService.recordPayment(body);
    return NextResponse.json(payment, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
