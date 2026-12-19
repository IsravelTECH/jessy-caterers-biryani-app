import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { sendMetaPurchaseEvent } from '@/lib/metaCapi';
import { BIRYANI_PRICES, getBucketPrice } from '@/lib/pricing';
import { extractAttributionFields } from '@/lib/attribution';

export async function POST(req: NextRequest) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json({ error: 'Razorpay secret missing' }, { status: 500 });
    }

    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      customerName,
      customerPhone,
      customerEmail,
      address,
      pincode,
      areaCode,
      biryaniType,
      chickenQuantity,
      muttonQuantity,
      quantity,
      attribution,
    } = body;
    const attr = extractAttributionFields(attribution);

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing Razorpay verification parameters.' },
        { status: 400 }
      );
    }

    // Verify HMAC-SHA256 signature
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Payment signature verification failed.' },
        { status: 400 }
      );
    }

    // Idempotency: if webhook or retry already saved this payment, return it cleanly
    const existingOrder = await prisma.order.findFirst({
      where: { razorpayPaymentId: razorpay_payment_id },
    });
    if (existingOrder) {
      const areaAdmin = await prisma.areaAdmin.findUnique({
        where: { areaCode: existingOrder.areaCode },
      });
      return NextResponse.json(
        {
          order: existingOrder,
          areaAdmin,
          requiresSuperAdminApproval: false,
          emailSent: true,
        },
        { status: 200 }
      );
    }

    const hasSplit = chickenQuantity !== undefined || muttonQuantity !== undefined;
    const cQty = hasSplit
      ? Math.max(0, Number(chickenQuantity) || 0)
      : String(biryaniType).toUpperCase() === 'MUTTON'
        ? 0
        : Number(quantity) || 1;
    const mQty = hasSplit
      ? Math.max(0, Number(muttonQuantity) || 0)
      : String(biryaniType).toUpperCase() === 'MUTTON'
        ? Number(quantity) || 1
        : 0;
    const qty = cQty + mQty;
    const validBiryaniType =
      cQty > 0 && mQty > 0 ? 'BOTH' : mQty > 0 ? 'MUTTON' : 'CHICKEN';

    const result = await prisma.$transaction(async (tx) => {
      const config = await tx.campaignConfig.findUnique({
        where: { id: 'christmas-2026' },
      });
      const maxBuckets = config?.maxBuckets ?? 1000;
      const unitPrice =
        validBiryaniType === 'BOTH'
          ? Math.round(
              (cQty * BIRYANI_PRICES.CHICKEN + mQty * BIRYANI_PRICES.MUTTON) / qty
            )
          : getBucketPrice(validBiryaniType);
      const totalAmount =
        cQty * BIRYANI_PRICES.CHICKEN + mQty * BIRYANI_PRICES.MUTTON;

      const activeAgg = await tx.order.aggregate({
        where: {
          status: {
            notIn: ['REJECTED', 'PENDING_SUPER_ADMIN_APPROVAL'],
          },
        },
        _sum: { quantity: true },
      });

      const currentSold = activeAgg._sum.quantity ?? 0;
      const projectedTotal = currentSold + qty;
      const count = await tx.order.count();
      const orderCode = `JC-XMAS-${1001 + count}-${crypto.randomInt(100, 999)}`;

      const order = await tx.order.create({
        data: {
          orderCode,
          customerName: String(customerName).trim(),
          customerPhone: String(customerPhone || '').replace(/\D/g, '').slice(-10),
          customerEmail: customerEmail ? String(customerEmail).trim() : null,
          address: address ? String(address).trim() : 'Pickup Only',
          pincode: pincode ? String(pincode).trim() : '',
          areaCode,
          biryaniType: validBiryaniType,
          chickenQuantity: cQty,
          muttonQuantity: mQty,
          quantity: qty,
          unitPrice,
          totalAmount,
          paymentMethod: 'RAZORPAY',
          paymentStatus: 'PAID',
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          status: 'CONFIRMED',
          isOverflowRequest: false,
          overflowBuckets: 0,
          orderSource: attr.orderSource,
          utmSource: attr.utmSource,
          utmMedium: attr.utmMedium,
          utmCampaign: attr.utmCampaign,
          fbclid: attr.fbclid,
          gclid: attr.gclid,
          referrer: attr.referrer,
        },
      });

      const areaAdmin = await tx.areaAdmin.findUnique({
        where: { areaCode },
      });

      return {
        order,
        areaAdmin,
        requiresSuperAdminApproval: false,
        currentSold: projectedTotal,
        maxBuckets,
      };
    });

    const [emailResult] = await Promise.all([
      sendOrderConfirmationEmail(result.order, result.areaAdmin),
      sendMetaPurchaseEvent(result.order, {
        clientIp: req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
        userAgent: req.headers.get('user-agent') || null,
        eventSourceUrl: req.headers.get('referer') || null,
      }),
    ]);

    return NextResponse.json({ ...result, emailSent: emailResult.sent }, { status: 201 });
  } catch (err) {
    console.error('Razorpay verify error:', err);
    return NextResponse.json(
      { error: 'Failed to verify Razorpay payment.' },
      { status: 500 }
    );
  }
}
