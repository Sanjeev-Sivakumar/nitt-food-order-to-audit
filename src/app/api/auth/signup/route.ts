import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';


export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'Full name, email, and password are required' },
        { status: 400 }
      );
    }

    // Strict RBAC Policy on Sign Up:
    // "where the new user for only specific role can sign up and not the sign up option for admin and others and all"
    if (role !== 'SALESMAN') {
      return NextResponse.json(
        {
          success: false,
          error:
            'RBAC Security Violation: Only Field Sales Representatives (SALESMAN) are permitted to self-register. Administrative, Production Supervisor, and Auditor roles cannot self-register and must be provisioned internally by the factory administrator.',
        },
        { status: 403 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'A user account with this email already exists' },
        { status: 400 }
      );
    }

    // Create new Salesman user in MySQL
    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: cleanEmail,
        password: password.trim(),
        role: 'SALESMAN',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Sales representative registered successfully in MySQL',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
