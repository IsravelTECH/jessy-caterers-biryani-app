import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { sendMetaPurchaseEvent } from '@/lib/metaCapi';
import { extractAttributionFields } from '@/lib/attribution';
import {
  BIRYANI_PRICES,
  EXTRA_CHICKEN_65_PRICE_PER_KG,
  getBucketPrice,
} from '@/lib/pricing';
import { isOrderDeadlinePassed, ORDER_DEADLINE_LABEL } from '@/lib/campaign';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone')?.trim();
    const orderCode = searchParams.get('orderCode')?.trim();

    // Public tracking by phone or orderCode
    if (phone || orderCode) {
      const orders = await prisma.order.findMany({
        where: {
          OR: [
            ...(phone ? [{ customerPhone: phone }] : []),
            ...(orderCode ? [{ orderCode: orderCode.toUpperCase() }] : []),
          ],
        },
        orderBy: { createdAt: 'desc' },
      });
      const admins = await prisma.areaAdmin.findMany();
      const adminMap = Object.fromEntries(admins.map((a) => [a.areaCode, a]));
      return NextResponse.json({
        orders: orders.map((o) => ({
          ...o,
          areaAdmin: adminMap[o.areaCode] ?? null,
        })),
      });
    }

    // Authenticated role-based listing
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const where =
      session.role === 'SUPER_ADMIN' || session.role === 'ANALYTICS'
        ? { isHidden: { not: true } }
        : { areaCode: session.areaCode ?? '__NONE__', isHidden: { not: true } };

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ orders });
  } catch (err) {
    console.error('GET /api/orders error:', err);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    const isAdminUser = Boolean(
      session && ['ADMIN', 'SUPER_ADMIN'].includes(session.role)
    );

    if (!isAdminUser && isOrderDeadlinePassed()) {
      return NextResponse.json(
        {
          error: `Sorry, bookings closed on ${ORDER_DEADLINE_LABEL}. Thank you for your support!`,
        },
        { status: 400 }
      );
    }

    const body = await req.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      address,
      pincode,
      areaCode,
      biryaniType,
      chickenQuantity,
      muttonQuantity,
      extraChicken65Kg: requestedExtra65Kg,
      quantity,
      paymentMethod,
      paymentStatus: requestedPaymentStatus,
      extra65PaymentStatus: requestedExtra65PaymentStatus,
      status: requestedStatus,
    } = body;

    const effectiveAreaCode =
      session?.role === 'ADMIN' && session.areaCode ? session.areaCode : areaCode;

    if (
      !customerName ||
      !customerPhone ||
      (!isAdminUser && !customerEmail) ||
      !effectiveAreaCode
    ) {
      return NextResponse.json(
        {
          error: isAdminUser
            ? 'Please fill in Customer Name, Phone Number, and Hub.'
            : 'Please fill in Name, Phone, Email ID, and Location.',
        },
        { status: 400 }
      );
    }

    if (!['A', 'B', 'C', 'OTHER'].includes(effectiveAreaCode)) {
      return NextResponse.json({ error: 'Invalid location selection.' }, { status: 400 });
    }

    const cleanPhone = String(customerPhone).replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Phone number must be exactly 10 digits.' },
        { status: 400 }
      );
    }

    const extraChicken65Kg = isAdminUser
      ? Math.max(0, Number(requestedExtra65Kg) || 0)
      : 0;

    const hasSplit = chickenQuantity !== undefined || muttonQuantity !== undefined;
    let cQty = 0;
    let mQty = 0;
    if (hasSplit) {
      cQty = Math.max(0, Number(chickenQuantity) || 0);
      mQty = Math.max(0, Number(muttonQuantity) || 0);
      if (
        !Number.isInteger(cQty) ||
        !Number.isInteger(mQty) ||
        (cQty + mQty < 1 && (!isAdminUser || extraChicken65Kg <= 0))
      ) {
        return NextResponse.json(
          { error: 'Please select at least 1 Chicken or Mutton bucket.' },
          { status: 400 }
        );
      }
    } else {
      const legacyQty = Number(quantity);
      if (!Number.isInteger(legacyQty) || legacyQty < 1) {
        return NextResponse.json(
          { error: 'Quantity must be at least 1 bucket.' },
          { status: 400 }
        );
      }
      if (String(biryaniType).toUpperCase() === 'MUTTON') {
        mQty = legacyQty;
      } else {
        cQty = legacyQty;
      }
    }

    const qty = cQty + mQty;
    const validBiryaniType =
      cQty > 0 && mQty > 0 ? 'BOTH' : mQty > 0 ? 'MUTTON' : 'CHICKEN';
    const validPayment = ['UPI', 'CARD', 'COD', 'RAZORPAY'].includes(paymentMethod)
      ? paymentMethod
      : 'UPI';

    const resolvedPaymentStatus =
      isAdminUser && ['PAID', 'PENDING'].includes(requestedPaymentStatus)
        ? requestedPaymentStatus
        : validPayment === 'COD'
          ? 'PENDING'
          : 'PAID';

    const resolvedExtra65PaymentStatus =
      extraChicken65Kg <= 0
        ? 'NONE'
        : isAdminUser && ['PAID', 'PENDING'].includes(requestedExtra65PaymentStatus)
          ? requestedExtra65PaymentStatus
          : resolvedPaymentStatus;

    const resolvedStatus =
      isAdminUser && ['CONFIRMED', 'OUT_FOR_DELIVERY'].includes(requestedStatus)
        ? requestedStatus
        : 'CONFIRMED';

    const result = await prisma.$transaction(async (tx) => {
      const config = await tx.campaignConfig.findUnique({
        where: { id: 'christmas-2026' },
      });
      const maxBuckets = config?.maxBuckets ?? 1000;
      const unitPrice =
        qty > 0
          ? validBiryaniType === 'BOTH'
            ? Math.round(
                (cQty * BIRYANI_PRICES.CHICKEN + mQty * BIRYANI_PRICES.MUTTON) / qty
              )
            : getBucketPrice(validBiryaniType)
          : EXTRA_CHICKEN_65_PRICE_PER_KG;
      const totalAmount =
        cQty * BIRYANI_PRICES.CHICKEN +
        mQty * BIRYANI_PRICES.MUTTON +
        Math.round(extraChicken65Kg * EXTRA_CHICKEN_65_PRICE_PER_KG);

      const activeAgg = await tx.order.aggregate({
        where: {
          isHidden: { not: true },
          status: {
            notIn: ['REJECTED', 'PENDING_SUPER_ADMIN_APPROVAL'],
          },
        },
        _sum: { quantity: true },
      });

      const currentSold = activeAgg._sum.quantity ?? 0;
      const remaining = Math.max(0, maxBuckets - currentSold);
      if (qty > remaining) {
        throw new Error(
          remaining === 0
            ? 'All 1,000 Christmas Biryani Buckets are sold out!'
            : `Only ${remaining} bucket(s) remaining out of ${maxBuckets}.`
        );
      }

      const projectedTotal = currentSold + qty;
      const count = await tx.order.count();
      const orderCode = `JC-XMAS-${1001 + count}-${crypto.randomInt(100, 999)}`;

      const attr = extractAttributionFields(body.attribution);
      const order = await tx.order.create({
        data: {
          orderCode,
          customerName: String(customerName).trim(),
          customerPhone: cleanPhone,
          customerEmail: customerEmail ? String(customerEmail).trim() : null,
          address: address ? String(address).trim() : 'Pickup Only',
          pincode: pincode ? String(pincode).trim() : '',
          areaCode: effectiveAreaCode,
          biryaniType: validBiryaniType,
          chickenQuantity: cQty,
          muttonQuantity: mQty,
          extraChicken65Kg,
          quantity: qty,
          unitPrice,
          totalAmount,
          paymentMethod: validPayment,
          paymentStatus: resolvedPaymentStatus,
          extra65PaymentStatus: resolvedExtra65PaymentStatus,
          status: resolvedStatus,
          isOverflowRequest: false,
          overflowBuckets: 0,
          orderSource: isAdminUser ? 'MANUAL' : attr.orderSource,
          utmSource: isAdminUser ? null : attr.utmSource,
          utmMedium: isAdminUser ? null : attr.utmMedium,
          utmCampaign: isAdminUser ? null : attr.utmCampaign,
          fbclid: isAdminUser ? null : attr.fbclid,
          gclid: isAdminUser ? null : attr.gclid,
          referrer: isAdminUser ? null : attr.referrer,
          superAdminNote: isAdminUser ? 'Manual entry (WhatsApp / Phone order)' : null,
        },
      });

      const areaAdmin =
        effectiveAreaCode === 'OTHER'
          ? null
          : await tx.areaAdmin.findUnique({
              where: { areaCode: effectiveAreaCode },
            });

      return {
        order,
        areaAdmin,
        requiresSuperAdminApproval: false,
        isOtherLocation: false,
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
    console.error('POST /api/orders error:', err);
    const msg = err instanceof Error ? err.message : 'Failed to place order';
    const isCapError = msg.includes('sold out') || msg.includes('remaining');
    return NextResponse.json({ error: msg }, { status: isCapError ? 400 : 500 });
  }
}
