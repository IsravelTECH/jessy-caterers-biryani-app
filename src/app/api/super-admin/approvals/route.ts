import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { sendSuperAdminDecisionEmail } from '@/lib/email';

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

    const isOtherLocation = order.areaCode === 'OTHER';
    const defaultAcceptNote = isOtherLocation
      ? 'Other location order approved by Super Admin (Pickup Only)'
      : 'Overflow approved by Super Admin';
    const defaultRejectNote = isOtherLocation
      ? 'Sorry, we are unable to fulfill this location request at the moment'
      : 'Declined: 1,000-bucket Christmas cap reached';

    const updated = await prisma.order.update({
      where: { id: orderId },
      data:
        decision === 'ACCEPT'
          ? {
              status: 'CONFIRMED',
              paymentStatus: order.paymentMethod === 'COD' ? 'PENDING' : 'PAID',
              superAdminNote: note?.trim() || defaultAcceptNote,
            }
          : {
              status: 'REJECTED',
              paymentStatus: order.paymentMethod === 'COD' ? 'PENDING' : 'REFUNDED',
              superAdminNote: note?.trim() || defaultRejectNote,
            },
    });

    const emailResult = await sendSuperAdminDecisionEmail(
      updated,
      decision,
      updated.superAdminNote
    );

    return NextResponse.json({ order: updated, emailSent: emailResult.sent });
  } catch (err) {
    console.error('POST /api/super-admin/approvals error:', err);
    return NextResponse.json({ error: 'Approval action failed' }, { status: 500 });
  }
}
