import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { prisma } from '@/lib/prisma';
import { BIRYANI_PRICES, getBucketPrice } from '@/lib/pricing';
import { isOrderDeadlinePassed, ORDER_DEADLINE_LABEL } from '@/lib/campaign';
import { extractAttributionFields } from '@/lib/attribution';

export async function POST(req: NextRequest) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret || keyId.includes('xxxx')) {
      return NextResponse.json(
        {
          error:
            'Razorpay API keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.',
        },
        { status: 400 }
      );
    }

    if (isOrderDeadlinePassed()) {
      return NextResponse.json(
        {
          error: `Sorry, bookings closed on ${ORDER_DEADLINE_LABEL}. Thank you for your support!`,
        },
        { status: 400 }
      );
    }

    const {
      quantity,
      biryaniType,
      chickenQuantity,
      muttonQuantity,
      customerName,
      customerPhone,
      customerEmail,
      areaCode,
      attribution,
    } = await req.json();
    const attr = extractAttributionFields(attribution);
    const hasSplit = chickenQuantity !== undefined || muttonQuantity !== undefined;
    let qty = 0;
    let totalRupees = 0;

    if (hasSplit) {
      const cQty = Math.max(0, Number(chickenQuantity) || 0);
      const mQty = Math.max(0, Number(muttonQuantity) || 0);
      if (!Number.isInteger(cQty) || !Number.isInteger(mQty) || cQty + mQty < 1) {
        return NextResponse.json({ error: 'Invalid bucket quantity' }, { status: 400 });
      }
      qty = cQty + mQty;
      totalRupees = cQty * BIRYANI_PRICES.CHICKEN + mQty * BIRYANI_PRICES.MUTTON;
    } else {
      qty = Number(quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        return NextResponse.json({ error: 'Invalid bucket quantity' }, { status: 400 });
      }
      totalRupees = qty * getBucketPrice(biryaniType);
    }

    const [config, activeAgg] = await Promise.all([
      prisma.campaignConfig.findUnique({ where: { id: 'christmas-2026' } }),
      prisma.order.aggregate({
        where: {
          isHidden: { not: true },
          status: { notIn: ['REJECTED', 'PENDING_SUPER_ADMIN_APPROVAL'] },
        },
        _sum: { quantity: true },
      }),
    ]);
    const maxBuckets = config?.maxBuckets ?? 1000;
    const currentSold = activeAgg._sum.quantity ?? 0;
    const remaining = Math.max(0, maxBuckets - currentSold);
    if (qty > remaining) {
      return NextResponse.json(
        {
          error:
            remaining === 0
              ? 'All 1,000 Christmas Biryani Buckets are sold out!'
              : `Only ${remaining} bucket(s) remaining out of ${maxBuckets}.`,
        },
        { status: 400 }
      );
    }

    const amountInPaise = totalRupees * 100;

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `jc_xmas_${Date.now()}`,
      notes: {
        buckets: String(qty),
        chickenQuantity: String(Number(chickenQuantity) || 0),
        muttonQuantity: String(Number(muttonQuantity) || 0),
        biryaniType: String(biryaniType || 'CHICKEN'),
        customerName: String(customerName || '').slice(0, 120),
        customerPhone: String(customerPhone || '').replace(/\D/g, '').slice(-10),
        customerEmail: String(customerEmail || '').slice(0, 120),
        areaCode: String(areaCode || 'A'),
        orderSource: attr.orderSource,
        utmSource: (attr.utmSource || '').slice(0, 100),
        utmCampaign: (attr.utmCampaign || '').slice(0, 100),
        fbclid: (attr.fbclid || '').slice(0, 120),
        gclid: (attr.gclid || '').slice(0, 120),
        campaign: 'Jessy Caterers Christmas Biryani 2026',
      },
    });

    return NextResponse.json({
      razorpayOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      mode: keyId.startsWith('rzp_live_') ? 'LIVE' : 'TEST',
    });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    return NextResponse.json(
      { error: 'Failed to initialize Razorpay payment.' },
      { status: 500 }
    );
  }
}
