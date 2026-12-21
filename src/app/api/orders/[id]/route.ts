import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import {
  BIRYANI_PRICES,
  EXTRA_CHICKEN_65_PRICE_PER_KG,
  getBucketPrice,
} from '@/lib/pricing';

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
    const body = await req.json();
    const {
      status,
      paymentStatus,
      extra65PaymentStatus,
      paymentMethod,
      customerName,
      customerPhone,
      customerEmail,
      biryaniType,
      chickenQuantity,
      muttonQuantity,
      extraChicken65Kg,
      quantity,
      areaCode,
    } = body;

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Area Admin can only manage orders in their own hub
    if (session.role === 'ADMIN' && existing.areaCode !== session.areaCode) {
      return NextResponse.json({ error: 'Forbidden for this hub' }, { status: 403 });
    }

    // Pending approval orders can only be approved/rejected via Super Admin approval endpoint
    if (existing.status === 'PENDING_SUPER_ADMIN_APPROVAL') {
      return NextResponse.json(
        { error: 'Pending orders require Super Admin approval first.' },
        { status: 400 }
      );
    }

    const data: Record<string, string | number | null> = {};

    if (typeof customerName === 'string') {
      const trimmed = customerName.trim();
      if (!trimmed) {
        return NextResponse.json({ error: 'Customer name is required.' }, { status: 400 });
      }
      data.customerName = trimmed;
    }

    if (typeof customerPhone === 'string') {
      const cleanPhone = customerPhone.replace(/\D/g, '');
      if (!/^\d{10}$/.test(cleanPhone)) {
        return NextResponse.json(
          { error: 'Phone number must be exactly 10 digits.' },
          { status: 400 }
        );
      }
      data.customerPhone = cleanPhone;
    }

    if (customerEmail !== undefined) {
      data.customerEmail = customerEmail ? String(customerEmail).trim() : null;
    }

    const hasSplit =
      chickenQuantity !== undefined ||
      muttonQuantity !== undefined ||
      extraChicken65Kg !== undefined;
    if (hasSplit) {
      const cQty =
        chickenQuantity !== undefined
          ? Math.max(0, Number(chickenQuantity) || 0)
          : existing.chickenQuantity;
      const mQty =
        muttonQuantity !== undefined
          ? Math.max(0, Number(muttonQuantity) || 0)
          : existing.muttonQuantity;
      const nextExtra65 =
        extraChicken65Kg !== undefined
          ? Math.max(0, Number(extraChicken65Kg) || 0)
          : existing.extraChicken65Kg ?? 0;

      if (
        !Number.isInteger(cQty) ||
        !Number.isInteger(mQty) ||
        (cQty + mQty < 1 && nextExtra65 <= 0)
      ) {
        return NextResponse.json(
          { error: 'Please select at least 1 bucket or additional Chicken 65 kg.' },
          { status: 400 }
        );
      }
      const nextQty = cQty + mQty;
      const nextType = cQty > 0 && mQty > 0 ? 'BOTH' : mQty > 0 ? 'MUTTON' : 'CHICKEN';
      const nextTotal =
        cQty * BIRYANI_PRICES.CHICKEN +
        mQty * BIRYANI_PRICES.MUTTON +
        Math.round(nextExtra65 * EXTRA_CHICKEN_65_PRICE_PER_KG);
      data.chickenQuantity = cQty;
      data.muttonQuantity = mQty;
      data.extraChicken65Kg = nextExtra65;
      data.quantity = nextQty;
      data.biryaniType = nextType;
      data.unitPrice =
        nextQty > 0
          ? nextType === 'BOTH'
            ? Math.round(
                (cQty * BIRYANI_PRICES.CHICKEN + mQty * BIRYANI_PRICES.MUTTON) / nextQty
              )
            : getBucketPrice(nextType)
          : EXTRA_CHICKEN_65_PRICE_PER_KG;
      data.totalAmount = nextTotal;
    } else if (biryaniType !== undefined || quantity !== undefined) {
      const nextBiryaniType =
        biryaniType !== undefined
          ? ['CHICKEN', 'MUTTON'].includes(String(biryaniType).toUpperCase())
            ? String(biryaniType).toUpperCase()
            : existing.biryaniType
          : existing.biryaniType;
      const nextQty = quantity !== undefined ? Number(quantity) : existing.quantity;
      if (!Number.isInteger(nextQty) || nextQty < 1) {
        return NextResponse.json(
          { error: 'Quantity must be at least 1 bucket.' },
          { status: 400 }
        );
      }
      const nextUnitPrice = getBucketPrice(nextBiryaniType);
      data.biryaniType = nextBiryaniType;
      data.chickenQuantity = nextBiryaniType === 'MUTTON' ? 0 : nextQty;
      data.muttonQuantity = nextBiryaniType === 'MUTTON' ? nextQty : 0;
      data.quantity = nextQty;
      data.unitPrice = nextUnitPrice;
      data.totalAmount = nextQty * nextUnitPrice;
    }

    if (areaCode !== undefined && session.role === 'SUPER_ADMIN') {
      if (!['A', 'B', 'C'].includes(areaCode)) {
        return NextResponse.json({ error: 'Invalid hub selection.' }, { status: 400 });
      }
      data.areaCode = areaCode;
    }

    if (paymentMethod && ['COD', 'RAZORPAY', 'UPI', 'CARD'].includes(paymentMethod)) {
      data.paymentMethod = paymentMethod;
    }

    if (status) {
      if (!ALLOWED_FULFILLMENT_STATUSES.includes(status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      data.status = status;
    }

    if (paymentStatus && ['PAID', 'PENDING', 'REFUNDED'].includes(paymentStatus)) {
      data.paymentStatus = paymentStatus;
    }

    const effectiveExtraKg =
      typeof data.extraChicken65Kg === 'number'
        ? data.extraChicken65Kg
        : existing.extraChicken65Kg ?? 0;
    if (effectiveExtraKg <= 0) {
      data.extra65PaymentStatus = 'NONE';
    } else if (
      extra65PaymentStatus &&
      ['PAID', 'PENDING'].includes(extra65PaymentStatus)
    ) {
      data.extra65PaymentStatus = extra65PaymentStatus;
    } else if (
      (existing.extraChicken65Kg ?? 0) <= 0 &&
      effectiveExtraKg > 0 &&
      (data.paymentStatus || existing.paymentStatus) === 'PAID'
    ) {
      data.extra65PaymentStatus = 'PENDING';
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

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Only Super Admin can delete orders.' },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    await prisma.order.update({
      where: { id },
      data: { isHidden: true },
    });
    return NextResponse.json({ deleted: true, archived: true, id });
  } catch (err) {
    console.error('DELETE /api/orders/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 });
  }
}
