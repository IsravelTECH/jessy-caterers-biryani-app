import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { prisma } from '@/lib/prisma';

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

    const { quantity } = await req.json();
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return NextResponse.json({ error: 'Invalid bucket quantity' }, { status: 400 });
    }

    const config = await prisma.campaignConfig.findUnique({
      where: { id: 'christmas-2026' },
    });
    const unitPrice = config?.bucketPrice ?? 2999;
    const amountInPaise = qty * unitPrice * 100;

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
