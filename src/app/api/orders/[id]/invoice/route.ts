import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateOrderInvoicePdf } from '@/lib/invoicePdf';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const key = decodeURIComponent(id).trim();

    // Allow lookup by either MongoDB ObjectId or orderCode (e.g. JC-XMAS-1001)
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(key);
    const order = await prisma.order.findFirst({
      where: isObjectId
        ? { OR: [{ id: key }, { orderCode: key.toUpperCase() }] }
        : { orderCode: key.toUpperCase() },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.paymentStatus !== 'PAID') {
      return NextResponse.json(
        { error: 'Invoice PDF is only available for PAID orders.' },
        { status: 400 }
      );
    }

    const areaAdmin =
      order.areaCode === 'OTHER'
        ? null
        : await prisma.areaAdmin.findUnique({ where: { areaCode: order.areaCode } });

    const pdfBuffer = await generateOrderInvoicePdf(order, areaAdmin);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Invoice-${order.orderCode}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('GET /api/orders/[id]/invoice error:', err);
    return NextResponse.json(
      { error: 'Failed to generate PDF invoice' },
      { status: 500 }
    );
  }
}
