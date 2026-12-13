import nodemailer from 'nodemailer';
import { getOrderBreakdown } from './pricing';
// TODO: Uncomment invoice PDF import when ready
// import { generateOrderInvoicePdf } from './invoicePdf';

export interface OrderEmailPayload {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  address: string;
  pincode: string;
  areaCode: string;
  biryaniType: string;
  chickenQuantity?: number;
  muttonQuantity?: number;
  extraChicken65Kg?: number;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  status: string;
  isOverflowRequest?: boolean;
  overflowBuckets?: number;
}

export interface AreaAdminEmailInfo {
  areaCode: string;
  zoneName: string;
  adminName: string;
  phone: string;
  address: string;
  pincodeRange: string;
}

const HUB_FALLBACK: Record<string, AreaAdminEmailInfo & { mapUrl: string }> = {
  A: {
    areaCode: 'A',
    zoneName: 'Thirunindravur Hub',
    adminName: 'Thirunindravur Hub',
    phone: '+91 9629231504',
    address:
      'Jessy Caterers, 528, Ponnamal Nagar, Nadukuthagai, Thirunindravur, Tamil Nadu 602024',
    pincodeRange: '602024',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Jessy+Caterers+528+Ponnamal+Nagar+Nadukuthagai+Thirunindravur+Tamil+Nadu+602024',
  },
  B: {
    areaCode: 'B',
    zoneName: 'Avadi Hub',
    adminName: 'Avadi Hub',
    phone: '+91 8148272300',
    address:
      'APR Party Hall, 3, Jothi Ramalingam St, near Avadi Bus Depot, Bhaktavatsala Puram, Vasantham Nagar, Bakthavachalapuram, Avadi, Tamil Nadu 600054',
    pincodeRange: '600054',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=APR+Party+Hall+3+Jothi+Ramalingam+St+Avadi+Tamil+Nadu+600054',
  },
  C: {
    areaCode: 'C',
    zoneName: 'Padi Hub',
    adminName: 'Padi Hub',
    phone: '+91 9962970100',
    address: 'Padi Saravana Stores (Below Padi Flyover), Padi, Chennai 600050',
    pincodeRange: '600050',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Saravana+Stores+Padi+Flyover+Chennai+600050',
  },
};

function formatHubPhone(phone: string): string {
  const cleaned = phone.trim();
  if (!cleaned) return '+91 9629231504';
  if (cleaned.startsWith('+91')) return cleaned;
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return `+91 ${cleaned.slice(2)}`;
  }
  return `+91 ${cleaned}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatStatusLabel(status: string): string {
  switch (status) {
    case 'CONFIRMED':
      return 'Confirmed';
    case 'PENDING_SUPER_ADMIN_APPROVAL':
      return 'Pending Super Admin Approval';
    case 'PREPARING':
      return 'Preparing';
    case 'OUT_FOR_DELIVERY':
      return 'Ready to Pickup';
    case 'DELIVERED':
      return 'Picked Up / Completed';
    case 'REJECTED':
      return 'Rejected';
    default:
      return status;
  }
}

function renderFestiveEmailShell(params: {
  subject: string;
  eyebrow: string;
  heading: string;
  orderCode: string;
  bodyHtml: string;
  footerHtml: string;
}): string {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(params.subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#140707;font-family:Arial,Helvetica,sans-serif;color:#f8f1e7;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#140707;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#220b0c;border:1px solid #8a6420;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background:linear-gradient(135deg,#7f1d1d,#450a0a);padding:26px 28px;text-align:center;border-bottom:2px solid #d4af37;">
                <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#facc15;font-weight:bold;">${escapeHtml(params.eyebrow)}</p>
                <h1 style="margin:0;font-size:24px;color:#ffffff;">${escapeHtml(params.heading)}</h1>
                <p style="margin:10px 0 0;font-size:14px;color:#fde68a;">Order ID: <strong style="color:#ffffff;font-size:16px;">${escapeHtml(params.orderCode)}</strong></p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px;">
                ${params.bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="background-color:#140707;padding:16px 24px;text-align:center;border-top:1px solid #3c1b1d;font-size:12px;color:#a8947a;">
                ${params.footerHtml}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`;
}

export async function sendOrderConfirmationEmail(
  order: OrderEmailPayload,
  areaAdmin?: AreaAdminEmailInfo | null
): Promise<{ sent: boolean; customerSent?: boolean; adminSent?: boolean; reason?: string }> {
  const toEmail = order.customerEmail?.trim();
  const gmailUser = process.env.GMAIL_USER?.trim() || 'orders.jessycaterers@gmail.com';
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.trim();
  const adminNotifyEmail = process.env.ORDER_NOTIFY_EMAIL?.trim() || 'jessycaterers@gmail.com';

  if (!gmailAppPassword) {
    console.warn(
      `[Email] GMAIL_APP_PASSWORD is not configured. Skipping order emails for ${order.orderCode}.`
    );
    return { sent: false, reason: 'GMAIL_APP_PASSWORD not configured' };
  }

  const fallbackHub = HUB_FALLBACK[order.areaCode];
  const rawHub = areaAdmin ?? fallbackHub ?? {
    areaCode: order.areaCode,
    zoneName:
      order.areaCode === 'OTHER'
        ? 'Other Location (Custom Order Request)'
        : `Hub`,
    adminName:
      order.areaCode === 'OTHER' ? 'Super Admin Review' : 'Jessy Caterers Hub',
    phone: '+91 9629231504',
    address: 'Jessy Caterers, Chennai',
    pincodeRange: order.pincode,
  };
  const hubDisplayName = fallbackHub?.zoneName || rawHub.zoneName;
  const hubAddress = fallbackHub?.address || rawHub.address;
  const hubMapUrl =
    fallbackHub?.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hubAddress)}`;
  const hubPhone = formatHubPhone(rawHub.phone);

  const breakdown = getOrderBreakdown(order);
  const isMutton = breakdown.biryaniType === 'MUTTON';
  const biryaniShort =
    breakdown.biryaniType === 'BOTH'
      ? 'Chicken & Mutton Biryani'
      : isMutton
        ? 'Mutton Biryani'
        : 'Chicken Biryani';
  const biryaniLabel =
    breakdown.biryaniType === 'BOTH'
      ? `${breakdown.label} (Mixed Feast)`
      : isMutton
        ? 'Mutton Biryani (Royal Feast)'
        : 'Chicken Biryani (Classic Festive)';

  const paymentLabel =
    order.paymentMethod === 'RAZORPAY'
      ? 'Online Payment (Razorpay)'
      : order.paymentMethod === 'COD'
        ? 'Pay at Hub on Pickup (COD)'
        : order.paymentMethod;

  const statusLabel = formatStatusLabel(order.status);
  const isPendingApproval = order.status === 'PENDING_SUPER_ADMIN_APPROVAL';
  const formattedTotal = breakdown.formulaText;
  const formattedUnit = `₹${order.unitPrice.toLocaleString('en-IN')}`;
  const servesRange = `${order.quantity * 7}–${order.quantity * 8} members`;
  const collectionWindow = 'After 25.12.2026 (11:30 AM) — Pickup Only';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL
    ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '')
    : 'https://order.jessycaterers.in';
  const trackUrl = '';
  void trackUrl;
  const adminUrl = `${baseUrl}/login`;
  const orderTime = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
  });

  // TODO: Uncomment Paid PDF Invoice generation when ready
  const invoicePdfBuffer: Buffer | null = null;
  /*
  const isPaid = order.paymentStatus === 'PAID';
  const invoiceUrl = `${baseUrl}/api/orders/${encodeURIComponent(order.orderCode)}/invoice`;
  if (isPaid) {
    try {
      invoicePdfBuffer = await generateOrderInvoicePdf(order, rawHub);
    } catch (pdfErr) {
      console.error(`[Invoice] Failed to generate PDF for ${order.orderCode}:`, pdfErr);
    }
  }
  */

  // 1. Customer Thank-You & Order Confirmation Email
  const customerSubject = isPendingApproval
    ? `Order Received (${order.orderCode}) — Pending Confirmation | Jessy Caterers`
    : `Order Confirmed! ${order.orderCode} — Jessy Caterers Christmas Biryani Bucket`;

  const customerText = [
    `Dear ${order.customerName},`,
    '',
    `Thank you for choosing Jessy Caterers! Your Christmas Biryani Bucket order has been placed.`,
    '',
    `ORDER ID: ${order.orderCode}`,
    `ORDER STATUS: ${statusLabel}`,
    '',
    `PICKUP DETAILS (PICKUP ONLY):`,
    `- Pickup Starts: ${collectionWindow}`,
    `- Assigned Hub: ${hubDisplayName}`,
    ...(order.areaCode !== 'OTHER'
      ? [
          `- Hub Address: ${hubAddress}`,
          `- Google Maps Location: ${hubMapUrl}`,
        ]
      : []),
    `- Hub Contact: ${hubPhone}`,
    '',
    `ORDER SUMMARY:`,
    `- Biryani Preference: ${biryaniLabel}`,
    `- Quantity: ${order.quantity} Bucket(s) (Serves ${servesRange})`,
    `- Price per Bucket: ${formattedUnit}`,
    `- Total Amount: ${formattedTotal}`,
    `- Payment Method: ${paymentLabel}`,
    `- Payment Status: ${order.paymentStatus}`,
    ...(order.razorpayPaymentId ? [`- Payment Reference ID: ${order.razorpayPaymentId}`] : []),
    `- Registered Phone: ${order.customerPhone}`,
    '',
    `WHAT'S INSIDE EVERY BUCKET:`,
    `- Signature Christmas Biryani (${breakdown.biryaniType === 'BOTH' ? 'Chicken & Mutton' : isMutton ? 'Mutton' : 'Chicken'})`,
    `- Onion Raita`,
    `- Brinjal Pachadi`,
    `- Chicken 65 (16 Pieces)`,
    `- Bread Halwa`,
    '',
    `Wishing you and your loved ones a joyful Merry Christmas and a blessed, prosperous Happy New Year!`,
    '',
    `Warm Regards,`,
    `Jessy Caterers`,
    `Email: jessycaterers@gmail.com | Hub Support: ${hubPhone}`,
  ].join('\n');

  const customerBodyHtml = `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#f3e8d8;">
      Dear <strong>${escapeHtml(order.customerName)}</strong>,<br />
      Thank you for celebrating this festive season with <strong>Jessy Caterers</strong>. Your Christmas Biryani Bucket order has been successfully placed. Below are your complete order and pickup details.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#2f1112;border:1px solid #d4af37;border-radius:12px;margin-bottom:20px;">
      <tr>
        <td style="padding:16px 18px;">
          <p style="margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:1.2px;color:#facc15;font-weight:bold;">Pickup Details (Pickup Only)</p>
          <p style="margin:0 0 8px;font-size:16px;font-weight:bold;color:#ffffff;">${escapeHtml(collectionWindow)}</p>
          <p style="margin:0 0 4px;font-size:13px;color:#e7d7c1;"><strong>Assigned Hub:</strong> ${escapeHtml(hubDisplayName)}</p>
          ${
            order.areaCode !== 'OTHER'
              ? `<p style="margin:0 0 6px;font-size:13px;color:#e7d7c1;"><strong>Hub Address:</strong> <a href="${escapeHtml(hubMapUrl)}" style="color:#fde68a;text-decoration:underline;">${escapeHtml(hubAddress)}</a></p>
                 <p style="margin:0 0 6px;"><a href="${escapeHtml(hubMapUrl)}" style="display:inline-block;background-color:#d4af37;color:#1a0809;text-decoration:none;font-weight:bold;font-size:12px;padding:6px 12px;border-radius:8px;">Open Pickup Location in Google Maps</a></p>`
              : ''
          }
          <p style="margin:0;font-size:13px;color:#e7d7c1;"><strong>Hub Contact:</strong> <a href="tel:${escapeHtml(hubPhone.replace(/\s+/g, ''))}" style="color:#facc15;text-decoration:none;">${escapeHtml(hubPhone)}</a></p>
        </td>
      </tr>
    </table>

    <h2 style="margin:0 0 10px;font-size:14px;color:#facc15;text-transform:uppercase;letter-spacing:1px;">Order Details</h2>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;background-color:#1a0809;border:1px solid #5b3a17;border-radius:10px;margin-bottom:20px;font-size:13px;">
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Order ID</td>
        <td align="right" style="color:#ffffff;font-weight:bold;">${escapeHtml(order.orderCode)}</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Order Status</td>
        <td align="right" style="color:${isPendingApproval ? '#fbbf24' : '#4ade80'};font-weight:bold;">${escapeHtml(statusLabel)}</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Biryani Preference</td>
        <td align="right" style="color:#ffffff;font-weight:bold;">${escapeHtml(biryaniLabel)}</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Quantity</td>
        <td align="right" style="color:#ffffff;">${order.quantity} Bucket(s) (Serves ${escapeHtml(servesRange)})</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Price per Bucket</td>
        <td align="right" style="color:#ffffff;">${escapeHtml(formattedUnit)}</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Total Amount</td>
        <td align="right" style="color:#facc15;font-size:16px;font-weight:bold;">${escapeHtml(formattedTotal)}</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Payment Method</td>
        <td align="right" style="color:#ffffff;">${escapeHtml(paymentLabel)}</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Payment Status</td>
        <td align="right" style="color:#ffffff;font-weight:bold;">${escapeHtml(order.paymentStatus)}</td>
      </tr>
      ${
        order.razorpayPaymentId
          ? `<tr style="border-bottom:1px solid #3c1b1d;">
              <td style="color:#cbb89d;">Payment Reference ID</td>
              <td align="right" style="color:#ffffff;">${escapeHtml(order.razorpayPaymentId)}</td>
            </tr>`
          : ''
      }
      <tr>
        <td style="color:#cbb89d;">Phone Number</td>
        <td align="right" style="color:#ffffff;">${escapeHtml(order.customerPhone)}</td>
      </tr>
    </table>

    <div style="background-color:#1a0809;border:1px solid #5b3a17;border-radius:10px;padding:14px 16px;margin-bottom:20px;">
      <p style="margin:0 0 6px;font-size:13px;color:#facc15;font-weight:bold;">What&apos;s Included in Every Bucket</p>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#e7d7c1;">
        Signature Christmas Biryani (${breakdown.biryaniType === 'BOTH' ? 'Chicken & Mutton' : isMutton ? 'Mutton' : 'Chicken'}) • Onion Raita • Brinjal Pachadi • Chicken 65 (16 Pieces) • Bread Halwa
      </p>
    </div>

    {/* TODO: Uncomment Paid Invoice card in email when ready */}

    <div style="background:linear-gradient(135deg,#2c1012,#1c0809);border:1px solid #8a6420;border-radius:12px;padding:16px 18px;text-align:center;">
      <p style="margin:0 0 6px;font-size:15px;font-weight:bold;color:#facc15;">Merry Christmas &amp; Happy New Year!</p>
      <p style="margin:0;font-size:13px;line-height:1.5;color:#f3e8d8;">
        Wishing you and your family a joyful Christmas filled with warmth, love, and delicious moments, and a blessed, prosperous New Year ahead.
      </p>
    </div>`;

  const customerHtml = renderFestiveEmailShell({
    subject: customerSubject,
    eyebrow: 'Jessy Caterers • Christmas 2026',
    heading: isPendingApproval ? 'Order Request Received!' : 'Thank You for Your Order!',
    orderCode: order.orderCode,
    bodyHtml: customerBodyHtml,
    footerHtml:
      'With warm wishes, <strong style="color:#f3e8d8;">Jessy Caterers</strong> • <a href="mailto:jessycaterers@gmail.com" style="color:#facc15;text-decoration:none;">jessycaterers@gmail.com</a>',
  });

  // 2. Admin / Store New Order Alert Email (same theme)
  const adminSubject = `[New Order] ${order.orderCode} | ${rawHub.zoneName} (${order.quantity} Bucket${order.quantity > 1 ? 's' : ''} • ${biryaniShort}) — ${formattedTotal}`;

  const adminText = [
    `NEW CHRISTMAS BIRYANI ORDER RECEIVED`,
    `====================================`,
    `Order ID: ${order.orderCode}`,
    `Placed At: ${orderTime} IST`,
    `Status: ${statusLabel}${isPendingApproval ? ` (Overflow: ${order.overflowBuckets ?? order.quantity} bucket(s))` : ''}`,
    `Assigned Hub: ${rawHub.areaCode} — ${rawHub.zoneName} (${hubPhone})`,
    '',
    `CUSTOMER DETAILS:`,
    `- Name: ${order.customerName}`,
    `- Phone: ${order.customerPhone}`,
    `- Email: ${toEmail || 'Not provided'}`,
    '',
    `ORDER & PAYMENT DETAILS:`,
    `- Biryani Type: ${biryaniLabel}`,
    `- Quantity: ${order.quantity} Bucket(s)`,
    `- Unit Price: ${formattedUnit}`,
    `- Total Amount: ${formattedTotal}`,
    `- Payment Method: ${paymentLabel}`,
    `- Payment Status: ${order.paymentStatus}`,
    ...(order.razorpayOrderId ? [`- Razorpay Order ID: ${order.razorpayOrderId}`] : []),
    ...(order.razorpayPaymentId ? [`- Razorpay Payment ID: ${order.razorpayPaymentId}`] : []),
    '',
    `PICKUP SCHEDULE (PICKUP ONLY):`,
    `- Window: ${collectionWindow}`,
    `- Hub Contact: ${hubPhone}`,
    '',
    `Manage Order in Admin Portal: ${adminUrl}`,
  ].join('\n');

  const adminBodyHtml = `
    <div style="background-color:#2f1112;border:1px solid ${isPendingApproval ? '#f59e0b' : '#22c55e'};border-radius:10px;padding:12px 14px;margin-bottom:18px;font-size:13px;color:#f3e8d8;">
      <strong>Order Status:</strong> <span style="color:${isPendingApproval ? '#fbbf24' : '#4ade80'};font-weight:bold;">${escapeHtml(statusLabel)}</span> • ${escapeHtml(orderTime)} IST
      ${isPendingApproval ? `<br /><span style="color:#fde68a;">Action Required: Review in Super Admin portal.</span>` : ''}
    </div>

    <h2 style="margin:0 0 8px;font-size:14px;color:#facc15;text-transform:uppercase;letter-spacing:1px;">Customer Details</h2>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;background-color:#1a0809;border:1px solid #5b3a17;border-radius:10px;margin-bottom:18px;font-size:13px;">
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;width:38%;">Customer Name</td>
        <td align="right" style="color:#ffffff;font-weight:bold;">${escapeHtml(order.customerName)}</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Phone Number</td>
        <td align="right" style="color:#ffffff;font-weight:bold;"><a href="tel:${escapeHtml(order.customerPhone)}" style="color:#facc15;text-decoration:none;">${escapeHtml(order.customerPhone)}</a></td>
      </tr>
      <tr>
        <td style="color:#cbb89d;">Email ID</td>
        <td align="right" style="color:#ffffff;">${toEmail ? `<a href="mailto:${escapeHtml(toEmail)}" style="color:#facc15;text-decoration:none;">${escapeHtml(toEmail)}</a>` : 'Not provided'}</td>
      </tr>
    </table>

    <h2 style="margin:0 0 8px;font-size:14px;color:#facc15;text-transform:uppercase;letter-spacing:1px;">Order &amp; Payment Details</h2>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;background-color:#1a0809;border:1px solid #5b3a17;border-radius:10px;margin-bottom:20px;font-size:13px;">
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;width:38%;">Biryani Preference</td>
        <td align="right" style="color:#ffffff;font-weight:bold;">${escapeHtml(biryaniLabel)}</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Quantity</td>
        <td align="right" style="color:#ffffff;font-weight:bold;">${order.quantity} Bucket(s) (${escapeHtml(servesRange)})</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Total Amount</td>
        <td align="right" style="color:#facc15;font-size:15px;font-weight:bold;">${escapeHtml(formattedTotal)}</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Payment Method</td>
        <td align="right" style="color:#ffffff;">${escapeHtml(paymentLabel)}</td>
      </tr>
      <tr style="border-bottom:1px solid #3c1b1d;">
        <td style="color:#cbb89d;">Payment Status</td>
        <td align="right" style="color:#ffffff;font-weight:bold;">${escapeHtml(order.paymentStatus)}</td>
      </tr>
      ${
        order.razorpayOrderId
          ? `<tr style="border-bottom:1px solid #3c1b1d;">
              <td style="color:#cbb89d;">Razorpay Order ID</td>
              <td align="right" style="color:#ffffff;">${escapeHtml(order.razorpayOrderId)}</td>
            </tr>`
          : ''
      }
      ${
        order.razorpayPaymentId
          ? `<tr style="border-bottom:1px solid #3c1b1d;">
              <td style="color:#cbb89d;">Razorpay Payment ID</td>
              <td align="right" style="color:#ffffff;">${escapeHtml(order.razorpayPaymentId)}</td>
            </tr>`
          : ''
      }
      <tr>
        <td style="color:#cbb89d;">Assigned Hub &amp; Pickup</td>
        <td align="right" style="color:#ffffff;">${escapeHtml(hubDisplayName)} (${escapeHtml(hubPhone)})<br />${escapeHtml(collectionWindow)}</td>
      </tr>
    </table>

    <div style="text-align:center;">
      <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background-color:#d4af37;color:#1a0809;text-decoration:none;font-weight:bold;font-size:14px;padding:12px 26px;border-radius:999px;">
        Open Admin Portal
      </a>
    </div>`;

  const adminHtml = renderFestiveEmailShell({
    subject: adminSubject,
    eyebrow: 'Jessy Caterers • New Order Alert',
    heading: 'New Order Received!',
    orderCode: order.orderCode,
    bodyHtml: adminBodyHtml,
    footerHtml: `Automated Order Notification from ${escapeHtml(gmailUser)}`,
  });

  const tasks: Array<Promise<{ type: 'customer' | 'admin'; ok: boolean }>> = [];

  if (toEmail) {
    tasks.push(
      transporter
        .sendMail({
          from: `"Jessy Caterers" <${gmailUser}>`,
          to: toEmail,
          replyTo: adminNotifyEmail,
          subject: customerSubject,
          text: customerText,
          html: customerHtml,
          ...(invoicePdfBuffer
            ? {
                attachments: [
                  {
                    filename: `Invoice-${order.orderCode}.pdf`,
                    content: invoicePdfBuffer,
                    contentType: 'application/pdf',
                  },
                ],
              }
            : {}),
        })
        .then(() => ({ type: 'customer' as const, ok: true }))
        .catch((err) => {
          console.error(`[Email] Customer email failed (${toEmail}):`, err);
          return { type: 'customer' as const, ok: false };
        })
    );
  }

  tasks.push(
    transporter
      .sendMail({
        from: `"Jessy Caterers Orders" <${gmailUser}>`,
        to: adminNotifyEmail,
        replyTo: toEmail || adminNotifyEmail,
        subject: adminSubject,
        text: adminText,
        html: adminHtml,
      })
      .then(() => ({ type: 'admin' as const, ok: true }))
      .catch((err) => {
        console.error(`[Email] Admin alert email failed (${adminNotifyEmail}):`, err);
        return { type: 'admin' as const, ok: false };
      })
  );

  const results = await Promise.all(tasks);
  const customerSent = results.find((r) => r.type === 'customer')?.ok ?? false;
  const adminSent = results.find((r) => r.type === 'admin')?.ok ?? false;

  return {
    sent: customerSent || adminSent,
    customerSent,
    adminSent,
  };
}

export async function sendSuperAdminDecisionEmail(
  order: OrderEmailPayload,
  decision: 'ACCEPT' | 'REJECT',
  note?: string | null
): Promise<{ sent: boolean; reason?: string }> {
  const toEmail = order.customerEmail?.trim();
  if (!toEmail) {
    return { sent: false, reason: 'No customer email provided' };
  }

  const gmailUser = process.env.GMAIL_USER?.trim() || 'orders.jessycaterers@gmail.com';
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.trim();
  const adminNotifyEmail = process.env.ORDER_NOTIFY_EMAIL?.trim() || 'jessycaterers@gmail.com';

  if (!gmailAppPassword) {
    console.warn(
      `[Email] GMAIL_APP_PASSWORD is not configured. Skipping decision email for ${order.orderCode}.`
    );
    return { sent: false, reason: 'GMAIL_APP_PASSWORD not configured' };
  }

  const isAccept = decision === 'ACCEPT';
  const isOther = order.areaCode === 'OTHER';
  const breakdown = getOrderBreakdown(order);
  const isMutton = breakdown.biryaniType === 'MUTTON';
  const biryaniLabel =
    breakdown.biryaniType === 'BOTH'
      ? `${breakdown.label} (Mixed Feast)`
      : isMutton
        ? 'Mutton Biryani (Royal Feast)'
        : 'Chicken Biryani (Classic Festive)';
  const formattedTotal = breakdown.formulaText;
  const servesRange = `${order.quantity * 7}–${order.quantity * 8} members`;
  const collectionWindow = 'After 25.12.2026 (11:30 AM) — Pickup Only';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL
    ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '')
    : 'https://order.jessycaterers.in';
  const trackUrl = '';
  void trackUrl;
  const hub = HUB_FALLBACK[order.areaCode];
  const hubPhone = formatHubPhone(hub?.phone ?? '+91 9629231504');

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
  });

  const subject = isAccept
    ? `Order Accepted! ${order.orderCode} — Jessy Caterers Christmas Biryani Bucket`
    : `Update on Your Order ${order.orderCode} — Jessy Caterers`;

  const acceptMessage = isOther
    ? `Great news! Our team has reviewed your order request (${order.orderCode}) and your Christmas Biryani Bucket order has been ACCEPTED for pickup.`
    : `Great news! Your Christmas Biryani Bucket order (${order.orderCode}) has been ACCEPTED and confirmed by our team for pickup.`;

  const rejectReason =
    note?.trim() ||
    (isOther
      ? `We are very sorry, but we are unable to fulfill your requested location order (${order.orderCode}) for this Christmas campaign.`
      : `We are very sorry, but we have reached our 1,000-bucket Christmas capacity and are unable to accommodate additional orders at this time.`);

  const text = isAccept
    ? [
        `Dear ${order.customerName},`,
        '',
        acceptMessage,
        '',
        `ORDER ID: ${order.orderCode}`,
        `ORDER STATUS: CONFIRMED`,
        ...(note?.trim() ? [`NOTE FROM TEAM: ${note.trim()}`] : []),
        '',
        `PICKUP DETAILS (PICKUP ONLY):`,
        `- Pickup Window: ${collectionWindow}`,
        ...(hub
          ? [
              `- Assigned Hub: ${hub.zoneName}`,
              `- Hub Address: ${hub.address}`,
              `- Google Maps Location: ${hub.mapUrl}`,
              `- Hub Contact: ${hubPhone}`,
            ]
          : [`- Support Contact: ${hubPhone}`]),
        '',
        `ORDER SUMMARY:`,
        `- Biryani Preference: ${biryaniLabel}`,
        `- Quantity: ${order.quantity} Bucket(s) (Serves ${servesRange})`,
        `- Total Amount: ${formattedTotal}`,
        `- Payment Method: ${order.paymentMethod} (${order.paymentStatus})`,
        '',
        `Wishing you and your family a joyful Merry Christmas and a blessed Happy New Year!`,
        '',
        `Warm Regards,`,
        `Jessy Caterers`,
        `jessycaterers@gmail.com | ${hubPhone}`,
      ].join('\n')
    : [
        `Dear ${order.customerName},`,
        '',
        `Thank you for reaching out to Jessy Caterers.`,
        '',
        `We sincerely apologize, as we are unable to accept your Christmas Biryani Bucket order (${order.orderCode}).`,
        `Reason: ${rejectReason}`,
        '',
        ...(order.paymentMethod !== 'COD'
          ? [
              `If any online payment was made for this order, a full refund will be processed automatically to your original payment method.`,
              '',
            ]
          : []),
        `If you would like to place a pickup order from our Thirunindravur, Avadi, or Padi hubs instead, please visit ${baseUrl} or call us at ${hubPhone}.`,
        '',
        `Once again, please accept our sincere apologies for the inconvenience. Wishing you and your loved ones a Merry Christmas and a Happy New Year.`,
        '',
        `Warm Regards,`,
        `Jessy Caterers`,
        `jessycaterers@gmail.com`,
      ].join('\n');

  const bodyHtml = isAccept
    ? `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#f3e8d8;">
        Dear <strong>${escapeHtml(order.customerName)}</strong>,<br />
        ${escapeHtml(acceptMessage)}
      </p>
      ${
        note?.trim()
          ? `<div style="background-color:#2f1112;border-left:3px solid #d4af37;padding:10px 14px;margin-bottom:18px;font-size:13px;color:#fde68a;">
              <strong>Note from Jessy Caterers:</strong> ${escapeHtml(note.trim())}
            </div>`
          : ''
      }
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#2f1112;border:1px solid #d4af37;border-radius:12px;margin-bottom:20px;">
        <tr>
          <td style="padding:16px 18px;">
            <p style="margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:1.2px;color:#facc15;font-weight:bold;">Pickup Details (Pickup Only)</p>
            <p style="margin:0 0 8px;font-size:16px;font-weight:bold;color:#ffffff;">${escapeHtml(collectionWindow)}</p>
            ${
              hub
                ? `<p style="margin:0 0 4px;font-size:13px;color:#e7d7c1;"><strong>Assigned Hub:</strong> ${escapeHtml(hub.zoneName)}</p>
                   <p style="margin:0 0 6px;font-size:13px;color:#e7d7c1;"><strong>Hub Address:</strong> <a href="${escapeHtml(hub.mapUrl)}" style="color:#fde68a;text-decoration:underline;">${escapeHtml(hub.address)}</a></p>
                   <p style="margin:0 0 6px;"><a href="${escapeHtml(hub.mapUrl)}" style="display:inline-block;background-color:#d4af37;color:#1a0809;text-decoration:none;font-weight:bold;font-size:12px;padding:6px 12px;border-radius:8px;">Open Pickup Location in Google Maps</a></p>`
                : ''
            }
            <p style="margin:0;font-size:13px;color:#e7d7c1;"><strong>Hub Contact:</strong> <a href="tel:${escapeHtml(hubPhone.replace(/\s+/g, ''))}" style="color:#facc15;text-decoration:none;">${escapeHtml(hubPhone)}</a></p>
          </td>
        </tr>
      </table>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;background-color:#1a0809;border:1px solid #5b3a17;border-radius:10px;margin-bottom:20px;font-size:13px;">
        <tr style="border-bottom:1px solid #3c1b1d;">
          <td style="color:#cbb89d;">Order ID</td>
          <td align="right" style="color:#ffffff;font-weight:bold;">${escapeHtml(order.orderCode)}</td>
        </tr>
        <tr style="border-bottom:1px solid #3c1b1d;">
          <td style="color:#cbb89d;">Status</td>
          <td align="right" style="color:#4ade80;font-weight:bold;">CONFIRMED</td>
        </tr>
        <tr style="border-bottom:1px solid #3c1b1d;">
          <td style="color:#cbb89d;">Biryani</td>
          <td align="right" style="color:#ffffff;">${escapeHtml(biryaniLabel)}</td>
        </tr>
        <tr style="border-bottom:1px solid #3c1b1d;">
          <td style="color:#cbb89d;">Quantity</td>
          <td align="right" style="color:#ffffff;">${order.quantity} Bucket(s) (Serves ${escapeHtml(servesRange)})</td>
        </tr>
        <tr>
          <td style="color:#cbb89d;">Total Amount</td>
          <td align="right" style="color:#facc15;font-weight:bold;">${escapeHtml(formattedTotal)} (${escapeHtml(order.paymentMethod)})</td>
        </tr>
      </table>
      <div style="background:linear-gradient(135deg,#2c1012,#1c0809);border:1px solid #8a6420;border-radius:12px;padding:16px 18px;text-align:center;">
        <p style="margin:0 0 6px;font-size:15px;font-weight:bold;color:#facc15;">Merry Christmas &amp; Happy New Year!</p>
        <p style="margin:0;font-size:13px;line-height:1.5;color:#f3e8d8;">
          Wishing you and your family a joyful Christmas and a blessed, prosperous New Year!
        </p>
      </div>`
    : `
      <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#f3e8d8;">
        Dear <strong>${escapeHtml(order.customerName)}</strong>,
      </p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#f3e8d8;">
        Thank you for your interest in celebrating Christmas with <strong>Jessy Caterers</strong>. We sincerely apologize, as we are unable to fulfill your order (<strong>${escapeHtml(order.orderCode)}</strong>) at this time.
      </p>
      <div style="background-color:#1a0809;border:1px solid #991b1b;border-radius:10px;padding:14px 16px;margin-bottom:18px;font-size:13px;line-height:1.6;color:#fecaca;">
        <strong>Reason:</strong> ${escapeHtml(rejectReason)}
      </div>
      ${
        order.paymentMethod !== 'COD'
          ? `<p style="margin:0 0 14px;font-size:13px;line-height:1.6;color:#fde68a;">
              If any online payment was charged, a full refund will be processed to your original payment method.
            </p>`
          : ''
      }
      <p style="margin:0 0 20px;font-size:13px;line-height:1.6;color:#e7d7c1;">
        You can still place a pickup order from our <strong>Thirunindravur</strong>, <strong>Avadi</strong>, or <strong>Padi</strong> hubs at <a href="${escapeHtml(baseUrl)}" style="color:#facc15;text-decoration:none;">${escapeHtml(baseUrl)}</a> or call us at <strong>${escapeHtml(hubPhone)}</strong>.
      </p>
      <div style="background:linear-gradient(135deg,#2c1012,#1c0809);border:1px solid #8a6420;border-radius:12px;padding:16px 18px;text-align:center;">
        <p style="margin:0 0 6px;font-size:15px;font-weight:bold;color:#facc15;">Merry Christmas &amp; Happy New Year!</p>
        <p style="margin:0;font-size:13px;line-height:1.5;color:#f3e8d8;">
          Please accept our sincere apologies for the inconvenience. Wishing you and your family a joyful Christmas and a wonderful New Year.
        </p>
      </div>`;

  const html = renderFestiveEmailShell({
    subject,
    eyebrow: 'Jessy Caterers • Order Update',
    heading: isAccept ? 'Your Order Has Been Accepted!' : 'We Sincerely Apologize',
    orderCode: order.orderCode,
    bodyHtml,
    footerHtml:
      'With warm wishes, <strong style="color:#f3e8d8;">Jessy Caterers</strong> • <a href="mailto:jessycaterers@gmail.com" style="color:#facc15;text-decoration:none;">jessycaterers@gmail.com</a>',
  });

  try {
    await transporter.sendMail({
      from: `"Jessy Caterers" <${gmailUser}>`,
      to: toEmail,
      replyTo: adminNotifyEmail,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error(`[Email] Failed to send decision email (${toEmail}):`, err);
    return {
      sent: false,
      reason: err instanceof Error ? err.message : 'Unknown email error',
    };
  }
}
