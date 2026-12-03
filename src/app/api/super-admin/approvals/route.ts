import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
    }

    const { orderId, decision, note } = await req.json();
    if (!orderId || !['ACCEPT', 'REJECT'].includes(decision)) {
      return NextResponse.json({ error: 'Invalid approval payload' }, { status: 400 });
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.status !== 'PENDING_SUPER_ADMIN_APPROVAL') {
      return NextResponse.json(
        { error: 'Order is not awaiting Super Admin approval' },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data:
        decision === 'ACCEPT'
          ? {
              status: 'CONFIRMED',
              paymentStatus: order.paymentMethod === 'COD' ? 'PENDING' : 'PAID',
              superAdminNote: note?.trim() || 'Overflow approved by Super Admin',
            }
          : {
              status: 'REJECTED',
              paymentStatus: 'REFUNDED',
              superAdminNote:
                note?.trim() || 'Declined: 2,000-bucket Christmas cap reached',
            },
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error('POST /api/super-admin/approvals error:', err);
    return NextResponse.json({ error: 'Approval action failed' }, { status: 500 });
  }
}
