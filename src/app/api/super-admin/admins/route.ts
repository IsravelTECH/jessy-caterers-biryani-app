import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function PUT(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { areaCode, adminName, phone, address, zoneName, pincodeRange } =
      await req.json();

    if (!['A', 'B', 'C'].includes(areaCode)) {
      return NextResponse.json({ error: 'Invalid areaCode' }, { status: 400 });
    }

    const updated = await prisma.areaAdmin.update({
      where: { areaCode },
      data: {
        ...(adminName ? { adminName: String(adminName).trim() } : {}),
        ...(phone ? { phone: String(phone).trim() } : {}),
        ...(address ? { address: String(address).trim() } : {}),
        ...(zoneName ? { zoneName: String(zoneName).trim() } : {}),
        ...(pincodeRange ? { pincodeRange: String(pincodeRange).trim() } : {}),
      },
    });

    return NextResponse.json({ areaAdmin: updated });
  } catch (err) {
    console.error('PUT /api/super-admin/admins error:', err);
    return NextResponse.json({ error: 'Failed to update Area Admin' }, { status: 500 });
  }
}
