import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { SalesService } from '@/lib/sales-service';

export const dynamic = 'force-dynamic';


export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        customer: true,
        salesman: true,
        items: { include: { item: true } },
        invoice: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(orders);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const order = await SalesService.createOrder(body);
    return NextResponse.json(order, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
