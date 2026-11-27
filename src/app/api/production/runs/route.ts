import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { ProductionService } from '@/lib/production-service';

export const dynamic = 'force-dynamic';


export async function GET() {
  try {
    const runs = await prisma.productionRun.findMany({
      include: {
        bom: true,
        finishedItem: true,
        actualItems: { include: { rawItem: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(runs);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await ProductionService.executeProductionRun(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
