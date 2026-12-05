import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { BIRYANI_PRICES, getBucketPrice } from '@/lib/pricing';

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
      session.role === 'SUPER_ADMIN'
        ? {}
        : { areaCode: session.areaCode ?? '__NONE__' };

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
      quantity,
      paymentMethod,
    } = body;

    if (!customerName || !customerPhone || !customerEmail || !areaCode) {
      return NextResponse.json(
        { error: 'Please fill in Name, Phone, Email ID, and Location.' },
        { status: 400 }
      );
    }

    if (!['A', 'B', 'C', 'OTHER'].includes(areaCode)) {
      return NextResponse.json({ error: 'Invalid location selection.' }, { status: 400 });
    }

    const cleanPhone = String(customerPhone).replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Phone number must be exactly 10 digits.' },
        { status: 400 }
      );
    }

    const hasSplit = chickenQuantity !== undefined || muttonQuantity !== undefined;
    let cQty = 0;
    let mQty = 0;
    if (hasSplit) {
      cQty = Math.max(0, Number(chickenQuantity) || 0);
      mQty = Math.max(0, Number(muttonQuantity) || 0);
      if (!Number.isInteger(cQty) || !Number.isInteger(mQty) || cQty + mQty < 1) {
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
    const validPayment = ['UPI', 'CARD', 'COD'].includes(paymentMethod)
      ? paymentMethod
      : 'UPI';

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
      const crossesCap = projectedTotal > maxBuckets;
      const isOtherLocation = areaCode === 'OTHER';
      const requiresApproval = crossesCap || isOtherLocation;
      const overflowBuckets = crossesCap
        ? Math.min(qty, projectedTotal - maxBuckets)
        : 0;

      const count = await tx.order.count();
      const orderCode = `JC-XMAS-${1001 + count + Math.floor(Math.random() * 90)}`;

      const order = await tx.order.create({
        data: {
          orderCode,
          customerName: String(customerName).trim(),
          customerPhone: cleanPhone,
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
          paymentMethod: validPayment,
          paymentStatus: requiresApproval
            ? 'PENDING'
            : validPayment === 'COD'
              ? 'PENDING'
              : 'PAID',
          status: requiresApproval ? 'PENDING_SUPER_ADMIN_APPROVAL' : 'CONFIRMED',
          isOverflowRequest: crossesCap,
          overflowBuckets,
          superAdminNote: isOtherLocation
            ? 'Other location order request (Pickup Only)'
            : null,
        },
      });

      const areaAdmin =
        areaCode === 'OTHER'
          ? null
          : await tx.areaAdmin.findUnique({
              where: { areaCode },
            });

      return {
        order,
        areaAdmin,
        requiresSuperAdminApproval: requiresApproval,
        isOtherLocation,
        currentSold: requiresApproval ? currentSold : projectedTotal,
        maxBuckets,
      };
    });

    const emailResult = await sendOrderConfirmationEmail(result.order, result.areaAdmin);

    return NextResponse.json({ ...result, emailSent: emailResult.sent }, { status: 201 });
  } catch (err) {
    console.error('POST /api/orders error:', err);
    return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
  }
}
