import { NextResponse } from 'next/server';
import { MLPredictionService } from '@/lib/ml-service';

export const dynamic = 'force-dynamic';


export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'all';

    if (type === 'demand') {
      const data = await MLPredictionService.predictDemandAndRawMaterialNeeds();
      return NextResponse.json(data);
    }
    if (type === 'credit') {
      const data = await MLPredictionService.evaluateCustomerCreditRisk();
      return NextResponse.json(data);
    }
    if (type === 'stockout') {
      const data = await MLPredictionService.predictStockoutVelocities();
      return NextResponse.json(data);
    }

    const [demand, credit, stockout] = await Promise.all([
      MLPredictionService.predictDemandAndRawMaterialNeeds(),
      MLPredictionService.evaluateCustomerCreditRisk(),
      MLPredictionService.predictStockoutVelocities(),
    ]);

    return NextResponse.json({
      demandForecast: demand,
      creditRisk: credit,
      stockoutVelocities: stockout,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
