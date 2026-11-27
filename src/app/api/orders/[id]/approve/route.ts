import { NextResponse } from 'next/server';
import { SalesService } from '@/lib/sales-service';

export const dynamic = 'force-dynamic';


export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const invoice = await SalesService.approveAndGenerateInvoice(params.id);
    return NextResponse.json(invoice);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
