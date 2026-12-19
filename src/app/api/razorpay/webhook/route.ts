import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { sendMetaPurchaseEvent } from '@/lib/metaCapi';
import { BIRYANI_PRICES, getBucketPrice } from '@/lib/pricing';
import { extractAttributionFields } from '@/lib/attribution';

export async function POST(req: NextRequest) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    if (webhookSecret && signature) {
      const expected = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex');
      if (expected !== signature) {
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
      }
    }

    const event = JSON.parse(rawBody);
    if (event.event !== 'payment.captured') {
      return NextResponse.json({ ignored: true, event: event.event });
    }

    const payment = event.payload?.payment?.entity;
    if (!payment?.id || !payment?.order_id) {
      return NextResponse.json({ error: 'Missing payment entity' }, { status: 400 });
    }

    // Skip if /api/razorpay/verify already saved this payment
    const existing = await prisma.order.findFirst({
      where: { razorpayPaymentId: payment.id },
    });
    if (existing) {
      return NextResponse.json({ alreadyExists: true, orderCode: existing.orderCode });
    }

    const notes = payment.notes || {};
    const cQty = Math.max(0, Number(notes.chickenQuantity) || 0);
    const mQty = Math.max(0, Number(notes.muttonQuantity) || 0);
    const fallbackQty = Math.max(1, Number(notes.buckets) || 1);
    const finalCQty = cQty + mQty > 0 ? cQty : fallbackQty;
    const finalMQty = cQty + mQty > 0 ? mQty : 0;
    const qty = finalCQty + finalMQty;
    const validBiryaniType =
      finalCQty > 0 && finalMQty > 0
        ? 'BOTH'
        : finalMQty > 0
          ? 'MUTTON'
          : 'CHICKEN';
    const unitPrice =
      validBiryaniType === 'BOTH'
        ? Math.round(
            (finalCQty * BIRYANI_PRICES.CHICKEN + finalMQty * BIRYANI_PRICES.MUTTON) / qty
          )
        : getBucketPrice(validBiryaniType);
    const totalAmount = Math.round(Number(payment.amount || 0) / 100);
    const areaCode = ['A', 'B', 'C'].includes(notes.areaCode) ? notes.areaCode : 'A';
    const customerPhone = String(notes.customerPhone || payment.contact || '')
      .replace(/\D/g, '')
      .slice(-10);

    const count = await prisma.order.count();
    const orderCode = `JC-XMAS-${1001 + count}-${crypto.randomInt(100, 999)}`;

    const attr = extractAttributionFields({
      orderSource: notes.orderSource,
      utmSource: notes.utmSource,
      utmCampaign: notes.utmCampaign,
      fbclid: notes.fbclid,
      gclid: notes.gclid,
    });
    const order = await prisma.order.create({
      data: {
        orderCode,
        customerName: String(notes.customerName || payment.email || 'Razorpay Customer').trim(),
        customerPhone: customerPhone || '0000000000',
        customerEmail: (notes.customerEmail || payment.email || null)
          ? String(notes.customerEmail || payment.email).trim()
          : null,
        address: 'Pickup Only',
        pincode: '',
        areaCode,
        biryaniType: validBiryaniType,
        chickenQuantity: finalCQty,
        muttonQuantity: finalMQty,
        quantity: qty,
        unitPrice,
        totalAmount,
        paymentMethod: 'RAZORPAY',
        paymentStatus: 'PAID',
        razorpayOrderId: payment.order_id,
        razorpayPaymentId: payment.id,
        status: 'CONFIRMED',
        isOverflowRequest: false,
        overflowBuckets: 0,
        orderSource: attr.orderSource,
        utmSource: attr.utmSource,
        utmCampaign: attr.utmCampaign,
        fbclid: attr.fbclid,
        gclid: attr.gclid,
        superAdminNote: 'Recovered via Razorpay payment.captured webhook',
      },
    });

    const areaAdmin = await prisma.areaAdmin.findUnique({ where: { areaCode } });
    await Promise.all([
      sendOrderConfirmationEmail(order, areaAdmin),
      sendMetaPurchaseEvent(order),
    ]);

    return NextResponse.json({ created: true, orderCode: order.orderCode });
  } catch (err) {
    console.error('Razorpay webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
