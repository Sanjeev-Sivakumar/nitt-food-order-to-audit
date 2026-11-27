import { NextResponse } from 'next/server';
import { seedBenchmarkMasterData } from '../../../../../prisma/seed';

export const dynamic = 'force-dynamic';


export async function POST() {
  try {
    const result = await seedBenchmarkMasterData();
    return NextResponse.json({ success: true, message: 'Benchmark data reset successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
