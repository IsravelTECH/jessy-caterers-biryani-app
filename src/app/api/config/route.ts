import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isOrderDeadlinePassed, ORDER_DEADLINE_ISO } from '@/lib/campaign';

export async function GET() {
  try {
    const [config, areaAdmins, activeAgg, pendingOverflowAgg] = await Promise.all([
      prisma.campaignConfig.findUnique({ where: { id: 'christmas-2026' } }),
      prisma.areaAdmin.findMany({ orderBy: { areaCode: 'asc' } }),
      prisma.order.aggregate({
        where: {
          isHidden: { not: true },
          status: {
            notIn: ['REJECTED', 'PENDING_SUPER_ADMIN_APPROVAL'],
          },
        },
        _sum: { quantity: true },
      }),
      prisma.order.aggregate({
        where: { status: 'PENDING_SUPER_ADMIN_APPROVAL' },
        _count: { id: true },
        _sum: { quantity: true },
      }),
    ]);

    const maxBuckets = config?.maxBuckets ?? 1000;
    const bucketPrice = config?.bucketPrice ?? 2999;
    const totalSoldBuckets = activeAgg._sum.quantity ?? 0;
    const remainingBuckets = Math.max(0, maxBuckets - totalSoldBuckets);

    return NextResponse.json({
      campaign: {
        title: config?.title ?? 'Jessy Caterers Christmas Biryani Bucket',
        maxBuckets,
        bucketPrice,
        totalSoldBuckets,
        remainingBuckets,
        isCapReached: totalSoldBuckets >= maxBuckets,
        isDeadlinePassed: isOrderDeadlinePassed(),
        orderDeadlineIso: ORDER_DEADLINE_ISO,
        pendingOverflowCount: pendingOverflowAgg._count.id ?? 0,
        pendingOverflowBuckets: pendingOverflowAgg._sum.quantity ?? 0,
      },
      areaAdmins,
    });
  } catch (err) {
    console.error('Config fetch error:', err);
    return NextResponse.json({ error: 'Failed to load configuration' }, { status: 500 });
  }
}
