import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

const ALLOWED_FULFILLMENT_STATUSES = [
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const { status, paymentStatus } = await req.json();

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Area Admin can only manage orders in their own area
    if (session.role === 'ADMIN' && existing.areaCode !== session.areaCode) {
      return NextResponse.json({ error: 'Forbidden for this area' }, { status: 403 });
    }

    // Pending overflow orders can only be approved/rejected via Super Admin approval endpoint
    if (existing.status === 'PENDING_SUPER_ADMIN_APPROVAL') {
      return NextResponse.json(
        { error: 'Overflow orders require Super Admin approval first.' },
        { status: 400 }
      );
    }

    const data: Record<string, string> = {};
    if (status) {
      if (!ALLOWED_FULFILLMENT_STATUSES.includes(status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      data.status = status;
    }
    if (paymentStatus && ['PAID', 'PENDING'].includes(paymentStatus)) {
      data.paymentStatus = paymentStatus;
    }

    const updated = await prisma.order.update({
      where: { id },
      data,
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error('PATCH /api/orders/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
