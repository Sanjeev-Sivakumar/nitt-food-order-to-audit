import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { ReportsService } from '@/lib/reports-service';
import { TallyService } from '@/lib/tally-service';

export const dynamic = 'force-dynamic';


export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || 'all';

  try {
    if (type === 'sales') {
      const data = await ReportsService.getSalesRegister();
      return NextResponse.json(data);
    }
    if (type === 'gstr1') {
      const data = await ReportsService.getGSTR1Summary();
      return NextResponse.json(data);
    }
    if (type === 'stock') {
      const summary = await ReportsService.getStockSummary();
      const ledger = await prisma.stockLedger.findMany({
        include: { item: true },
        orderBy: { timestamp: 'desc' },
        take: 100,
      });
      return NextResponse.json({ summary, ledger });
    }
    if (type === 'variance') {
      const data = await ReportsService.getProductionVarianceReport();
      return NextResponse.json(data);
    }
    if (type === 'receivables') {
      const data = await ReportsService.getReceivablesAgeing();
      return NextResponse.json(data);
    }
    if (type === 'low-stock') {
      const data = await ReportsService.getLowStockAlerts();
      return NextResponse.json(data);
    }
    if (type === 'tally-xml') {
      const xml = await TallyService.generateSalesVoucherXML();
      return new Response(xml, {
        headers: {
          'Content-Type': 'application/xml',
          'Content-Disposition': 'attachment; filename="Tally_Sales_Vouchers.xml"',
        },
      });
    }

    return NextResponse.json({ error: 'Unknown report type' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
