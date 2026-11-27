import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';


export async function GET() {
  try {
    const items = await prisma.item.findMany({ orderBy: { name: 'asc' } });
    const customers = await prisma.customer.findMany({ orderBy: { name: 'asc' } });
    const boms = await prisma.billOfMaterials.findMany({
      include: {
        finishedItem: true,
        items: { include: { rawItem: true } },
      },
    });
    const users = await prisma.user.findMany({ orderBy: { role: 'asc' } });

    return NextResponse.json({ items, customers, boms, users });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
