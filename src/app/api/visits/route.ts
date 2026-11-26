import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const visits = await (prisma as any).visitLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: 20,
    });
    return NextResponse.json({ success: true, visits });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { salesmanId, customerId, customerName, latitude, longitude, accuracy, address, notes } = body;

    if (!customerId || latitude === undefined || longitude === undefined) {
      return NextResponse.json(
        { success: false, error: 'Customer ID and GPS coordinates are required' },
        { status: 400 }
      );
    }

    const visit = await (prisma as any).visitLog.create({
      data: {
        salesmanId: salesmanId || 'salesman-a',
        customerId,
        customerName: customerName || 'Retail Customer',
        latitude: Number(latitude),
        longitude: Number(longitude),
        accuracy: accuracy ? Number(accuracy) : null,
        address: address || 'Tiruchirappalli SIDCO Area, Tamil Nadu',
        notes: notes || 'Automated GPS Visit Check-in',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'GPS location check-in recorded successfully in MySQL',
      visit,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
