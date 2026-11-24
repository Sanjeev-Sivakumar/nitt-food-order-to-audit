import { NextResponse } from 'next/server';
import { SalesService } from '@/lib/sales-service';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const result = await SalesService.recordDispatch(params.id);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
