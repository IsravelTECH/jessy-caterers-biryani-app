import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  BIRYANI_PRICES,
  EXTRA_CHICKEN_65_PRICE_PER_KG,
  getOrderBreakdown,
} from './pricing';
import { formatIndianPhone } from './phone';

export interface InvoiceOrderInput {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  areaCode: string;
  biryaniType?: string | null;
  chickenQuantity?: number | null;
  muttonQuantity?: number | null;
  extraChicken65Kg?: number | null;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  razorpayPaymentId?: string | null;
  status: string;
  createdAt?: Date | string;
}

export interface InvoiceHubInput {
  zoneName?: string;
  phone?: string;
  address?: string;
}

const HUB_FALLBACK: Record<string, { name: string; phone: string; address: string }> = {
  A: {
    name: 'Thirunindravur Hub',
    phone: '+91 9629231504',
    address:
      'Jessy Caterers, 528, Ponnamal Nagar, Nadukuthagai, Thirunindravur, Tamil Nadu 602024',
  },
  B: {
    name: 'Avadi Hub',
    phone: '+91 8148272300',
    address:
      'APR Party Hall, 3, Jothi Ramalingam St, near Avadi Bus Depot, Avadi, Tamil Nadu 600054',
  },
  C: {
    name: 'Padi Hub',
    phone: '+91 9962970100',
    address: 'Padi Saravana Stores (Below Padi Flyover), Padi, Chennai 600050',
  },
};

function sanitizeAscii(text: string): string {
  // WinAnsiEncoding supports standard ASCII + common Latin-1; replace unsupported Unicode safely
  return String(text || '')
    .replace(/₹/g, 'Rs. ')
    .replace(/—|–/g, '-')
    .replace(/•/g, '|')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

function formatRs(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-IN')}`;
}

function wrapText(text: string, maxChars: number): string[] {
  const words = sanitizeAscii(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = current ? `${current} ${w}` : w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateOrderInvoicePdf(
  order: InvoiceOrderInput,
  hub?: InvoiceHubInput | null
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]); // A4
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const crimson = rgb(0.5, 0.11, 0.11);
  const gold = rgb(0.83, 0.69, 0.22);
  const darkText = rgb(0.12, 0.12, 0.14);
  const mutedText = rgb(0.38, 0.38, 0.42);
  const lightBg = rgb(0.98, 0.97, 0.95);
  const borderGray = rgb(0.86, 0.84, 0.8);
  const emerald = rgb(0.08, 0.5, 0.24);
  const emeraldBg = rgb(0.86, 0.98, 0.9);
  const white = rgb(1, 1, 1);

  const pageWidth = 595;
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;

  // 1. Branded Header Banner
  page.drawRectangle({
    x: 0,
    y: 742,
    width: pageWidth,
    height: 100,
    color: crimson,
  });
  page.drawRectangle({
    x: 0,
    y: 738,
    width: pageWidth,
    height: 4,
    color: gold,
  });

  page.drawText('JESSY CATERERS', {
    x: margin,
    y: 800,
    size: 22,
    font: fontBold,
    color: white,
  });
  page.drawText('Christmas Biryani Bucket 2026 | Official Payment Invoice', {
    x: margin,
    y: 778,
    size: 10,
    font: fontRegular,
    color: rgb(0.99, 0.9, 0.55),
  });
  page.drawText('jessycaterers@gmail.com | orders.jessycaterers.in', {
    x: margin,
    y: 760,
    size: 9,
    font: fontRegular,
    color: rgb(0.95, 0.88, 0.82),
  });

  // Right side INVOICE + PAID badge
  page.drawText('INVOICE', {
    x: pageWidth - margin - 95,
    y: 802,
    size: 18,
    font: fontBold,
    color: white,
  });
  page.drawRectangle({
    x: pageWidth - margin - 72,
    y: 764,
    width: 72,
    height: 22,
    color: emeraldBg,
    borderColor: emerald,
    borderWidth: 1,
  });
  page.drawText('PAID', {
    x: pageWidth - margin - 50,
    y: 771,
    size: 11,
    font: fontBold,
    color: emerald,
  });

  // 2. Customer & Invoice Info Boxes
  let y = 716;
  const boxH = 98;
  const colW = (contentWidth - 14) / 2;

  // Left Box: Billed To
  page.drawRectangle({
    x: margin,
    y: y - boxH,
    width: colW,
    height: boxH,
    color: lightBg,
    borderColor: borderGray,
    borderWidth: 1,
  });
  page.drawText('BILLED TO (CUSTOMER)', {
    x: margin + 12,
    y: y - 18,
    size: 8.5,
    font: fontBold,
    color: crimson,
  });
  page.drawText(sanitizeAscii(order.customerName), {
    x: margin + 12,
    y: y - 36,
    size: 11,
    font: fontBold,
    color: darkText,
  });
  page.drawText(`Phone: ${sanitizeAscii(formatIndianPhone(order.customerPhone))}`, {
    x: margin + 12,
    y: y - 54,
    size: 9.5,
    font: fontRegular,
    color: darkText,
  });
  if (order.customerEmail) {
    page.drawText(`Email: ${sanitizeAscii(order.customerEmail)}`, {
      x: margin + 12,
      y: y - 70,
      size: 9,
      font: fontRegular,
      color: mutedText,
    });
  }

  // Right Box: Invoice Details
  const rightX = margin + colW + 14;
  page.drawRectangle({
    x: rightX,
    y: y - boxH,
    width: colW,
    height: boxH,
    color: lightBg,
    borderColor: borderGray,
    borderWidth: 1,
  });
  page.drawText('INVOICE DETAILS', {
    x: rightX + 12,
    y: y - 18,
    size: 8.5,
    font: fontBold,
    color: crimson,
  });
  const invoiceDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : new Date().toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'short',
      });

  page.drawText(`Invoice No: INV-${sanitizeAscii(order.orderCode)}`, {
    x: rightX + 12,
    y: y - 36,
    size: 9.5,
    font: fontBold,
    color: darkText,
  });
  page.drawText(`Order ID: ${sanitizeAscii(order.orderCode)}`, {
    x: rightX + 12,
    y: y - 52,
    size: 9.5,
    font: fontRegular,
    color: darkText,
  });
  page.drawText(`Date: ${sanitizeAscii(invoiceDate)} IST`, {
    x: rightX + 12,
    y: y - 68,
    size: 9,
    font: fontRegular,
    color: mutedText,
  });
  page.drawText(
    `Payment: ${sanitizeAscii(order.paymentMethod)} (${sanitizeAscii(order.paymentStatus)})`,
    {
      x: rightX + 12,
      y: y - 84,
      size: 9,
      font: fontBold,
      color: emerald,
    }
  );

  // 3. Pickup Hub Box
  y = y - boxH - 18;
  const fallback = HUB_FALLBACK[order.areaCode];
  const hubName = fallback?.name || hub?.zoneName || 'Jessy Caterers Hub';
  const hubPhone = formatIndianPhone(hub?.phone || fallback?.phone || '+91 9629231504');
  const hubAddress = fallback?.address || hub?.address || 'Jessy Caterers, Chennai';
  const addrLines = wrapText(`Hub Address: ${hubAddress}`, 82);
  const pickupBoxH = 66 + addrLines.length * 13;

  page.drawRectangle({
    x: margin,
    y: y - pickupBoxH,
    width: contentWidth,
    height: pickupBoxH,
    color: rgb(0.99, 0.96, 0.92),
    borderColor: gold,
    borderWidth: 1.2,
  });
  page.drawText('PICKUP DETAILS (PICKUP ONLY)', {
    x: margin + 12,
    y: y - 18,
    size: 9,
    font: fontBold,
    color: crimson,
  });
  page.drawText('Pickup Window: After 25.12.2026 (11:30 AM)', {
    x: margin + 12,
    y: y - 34,
    size: 10,
    font: fontBold,
    color: darkText,
  });
  page.drawText(
    `Assigned Hub: ${sanitizeAscii(hubName)}  |  Contact: ${sanitizeAscii(hubPhone)}`,
    {
      x: margin + 12,
      y: y - 50,
      size: 9.5,
      font: fontRegular,
      color: darkText,
    }
  );
  addrLines.forEach((line, idx) => {
    page.drawText(line, {
      x: margin + 12,
      y: y - 66 - idx * 13,
      size: 9,
      font: fontRegular,
      color: mutedText,
    });
  });

  // 4. Itemized Table
  y = y - pickupBoxH - 22;
  const rowH = 28;

  // Table Header
  page.drawRectangle({
    x: margin,
    y: y - 26,
    width: contentWidth,
    height: 26,
    color: crimson,
  });
  page.drawText('ITEM DESCRIPTION', { x: margin + 12, y: y - 17, size: 9, font: fontBold, color: white });
  page.drawText('QTY', { x: margin + 295, y: y - 17, size: 9, font: fontBold, color: white });
  page.drawText('RATE', { x: margin + 355, y: y - 17, size: 9, font: fontBold, color: white });
  page.drawText('AMOUNT', { x: margin + 440, y: y - 17, size: 9, font: fontBold, color: white });

  y -= 26;
  const breakdown = getOrderBreakdown(order);
  const items: Array<{ title: string; qty: string; rate: string; amount: string }> = [];

  if (breakdown.chickenQty > 0) {
    items.push({
      title: 'Chicken Biryani Bucket (Serves 7-8)',
      qty: `${breakdown.chickenQty}`,
      rate: formatRs(BIRYANI_PRICES.CHICKEN),
      amount: formatRs(breakdown.chickenAmount),
    });
  }
  if (breakdown.muttonQty > 0) {
    items.push({
      title: 'Mutton Biryani Bucket (Serves 7-8)',
      qty: `${breakdown.muttonQty}`,
      rate: formatRs(BIRYANI_PRICES.MUTTON),
      amount: formatRs(breakdown.muttonAmount),
    });
  }
  if (breakdown.extraChicken65Kg > 0) {
    items.push({
      title: 'Additional Chicken 65 (Extra kg)',
      qty: `${breakdown.extraChicken65Kg} kg`,
      rate: `${formatRs(EXTRA_CHICKEN_65_PRICE_PER_KG)}/kg`,
      amount: formatRs(breakdown.extraChicken65Amount),
    });
  }

  items.forEach((it, idx) => {
    page.drawRectangle({
      x: margin,
      y: y - rowH,
      width: contentWidth,
      height: rowH,
      color: idx % 2 === 0 ? white : lightBg,
      borderColor: borderGray,
      borderWidth: 0.6,
    });
    page.drawText(sanitizeAscii(it.title), {
      x: margin + 12,
      y: y - 18,
      size: 10,
      font: fontBold,
      color: darkText,
    });
    page.drawText(sanitizeAscii(it.qty), {
      x: margin + 295,
      y: y - 18,
      size: 10,
      font: fontRegular,
      color: darkText,
    });
    page.drawText(sanitizeAscii(it.rate), {
      x: margin + 355,
      y: y - 18,
      size: 10,
      font: fontRegular,
      color: darkText,
    });
    page.drawText(sanitizeAscii(it.amount), {
      x: margin + 440,
      y: y - 18,
      size: 10,
      font: fontBold,
      color: darkText,
    });
    y -= rowH;
  });

  // Included Bucket Sides Note
  if (breakdown.totalQty > 0) {
    page.drawRectangle({
      x: margin,
      y: y - 24,
      width: contentWidth,
      height: 24,
      color: rgb(0.97, 0.96, 0.94),
      borderColor: borderGray,
      borderWidth: 0.6,
    });
    page.drawText(
      'Includes per bucket: Onion Raita, Brinjal Pachadi, Chicken 65 (16 Pieces) & Bread Halwa',
      {
        x: margin + 12,
        y: y - 15,
        size: 8.5,
        font: fontRegular,
        color: mutedText,
      }
    );
    y -= 24;
  }

  // 5. Total Paid Summary
  y -= 14;
  page.drawRectangle({
    x: margin + 250,
    y: y - 36,
    width: contentWidth - 250,
    height: 36,
    color: crimson,
  });
  page.drawText('TOTAL PAID:', {
    x: margin + 266,
    y: y - 22,
    size: 11,
    font: fontBold,
    color: rgb(0.99, 0.9, 0.55),
  });
  page.drawText(sanitizeAscii(formatRs(breakdown.totalAmount)), {
    x: margin + 390,
    y: y - 22,
    size: 13,
    font: fontBold,
    color: white,
  });

  if (order.razorpayPaymentId) {
    page.drawText(`Payment Ref ID: ${sanitizeAscii(order.razorpayPaymentId)}`, {
      x: margin,
      y: y - 22,
      size: 9,
      font: fontRegular,
      color: mutedText,
    });
  }

  // 6. Footer
  page.drawLine({
    start: { x: margin, y: 76 },
    end: { x: pageWidth - margin, y: 76 },
    thickness: 0.8,
    color: borderGray,
  });
  page.drawText(
    'Thank you for celebrating Christmas with Jessy Caterers! Merry Christmas & Happy New Year!',
    {
      x: margin,
      y: 56,
      size: 9.5,
      font: fontBold,
      color: crimson,
    }
  );
  page.drawText('This is a computer-generated invoice for your paid order.', {
    x: margin,
    y: 40,
    size: 8.5,
    font: fontRegular,
    color: mutedText,
  });

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}
