import { NextResponse } from 'next/server';
import { SalesService } from '@/lib/sales-service';

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const stockStatus = await SalesService.checkStockAvailability(params.id);
    return NextResponse.json(stockStatus);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
