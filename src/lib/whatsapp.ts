import { formatIndianPhone } from './phone';
import { getOrderBreakdown, getOrderPaymentSplit } from './pricing';

interface WhatsAppOrderInput {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  areaCode: string;
  biryaniType?: string | null;
  chickenQuantity?: number | null;
  muttonQuantity?: number | null;
  extraChicken65Kg?: number | null;
  quantity: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  extra65PaymentStatus?: string | null;
  status: string;
}

interface WhatsAppHubInput {
  zoneName?: string;
  phone?: string;
  address?: string;
  pincodeRange?: string;
}

const HUB_INFO: Record<string, { name: string; phone: string; address: string; mapUrl: string }> = {
  A: {
    name: 'Thirunindravur Hub',
    phone: '+91 9629231504',
    address: 'Jessy Caterers, 528, Ponnamal Nagar, Nadukuthagai, Thirunindravur, Tamil Nadu 602024',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Jessy+Caterers+528+Ponnamal+Nagar+Nadukuthagai+Thirunindravur+Tamil+Nadu+602024',
  },
  B: {
    name: 'Avadi Hub',
    phone: '+91 8148272300',
    address: 'APR Party Hall, 3, Jothi Ramalingam St, near Avadi Bus Depot, Avadi, Tamil Nadu 600054',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=APR+Party+Hall+3+Jothi+Ramalingam+St+Avadi+Tamil+Nadu+600054',
  },
  C: {
    name: 'Padi Hub',
    phone: '+91 9962970100',
    address: 'Padi Saravana Stores (Below Padi Flyover), Padi, Chennai 600050',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Saravana+Stores+Padi+Flyover+Chennai+600050',
  },
};

function formatFulfillmentLabel(status: string): string {
  switch (status) {
    case 'CONFIRMED':
      return 'Confirmed';
    case 'OUT_FOR_DELIVERY':
      return 'Ready to Pickup';
    case 'PREPARING':
      return 'Preparing';
    case 'DELIVERED':
      return 'Picked Up';
    case 'PENDING_SUPER_ADMIN_APPROVAL':
      return 'Pending Super Admin Approval';
    case 'REJECTED':
      return 'Rejected';
    default:
      return status.replaceAll('_', ' ');
  }
}

export function buildOrderWhatsAppMessage(
  order: WhatsAppOrderInput,
  hub?: WhatsAppHubInput | null
): string {
  const breakdown = getOrderBreakdown(order);
  const split = getOrderPaymentSplit(order);
  const paymentSummary = split.isPartialPending
    ? `${order.paymentMethod} • Paid ₹${split.paidAmount.toLocaleString('en-IN')} | Extra 65 Pending ₹${split.pendingAmount.toLocaleString('en-IN')}`
    : `${order.paymentMethod} • ${order.paymentStatus}`;
  const fallback = HUB_INFO[order.areaCode];
  const hubName = fallback?.name || hub?.zoneName || 'Jessy Caterers Hub';
  const hubPhone = formatIndianPhone(hub?.phone || fallback?.phone || '+91 9629231504');
  const hubAddress = fallback?.address || hub?.address || 'Jessy Caterers, Chennai';
  const hubMapUrl =
    fallback?.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hubAddress)}`;
  const serves = `${breakdown.totalQty * 7}–${breakdown.totalQty * 8} members`;
  const fulfillmentLabel = formatFulfillmentLabel(order.status);

  // TODO: Uncomment Paid Invoice PDF link in WhatsApp when ready
  /*
  const baseUrl =
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL
        ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '')
        : 'https://order.jessycaterers.in';
  const invoiceLine =
    order.paymentStatus === 'PAID'
      ? [
          ``,
          `*Paid Invoice (PDF):*`,
          `${baseUrl}/api/orders/${encodeURIComponent(order.orderCode)}/invoice`,
        ]
      : [];
  */
  const invoiceLine: string[] = [];

  return [
    `*Jessy Caterers — Christmas Biryani Bucket 2026*`,
    ``,
    `Hello *${order.customerName}*,`,
    `Thank you for your order! Here are your complete order & pickup details:`,
    ``,
    `*Order ID:* ${order.orderCode}`,
    `*Fulfillment:* ${fulfillmentLabel}`,
    `*Biryani:* ${breakdown.label} Bucket (Serves ${serves})`,
    `*Includes:* Signature Biryani, Onion Raita, Brinjal Pachadi, Chicken 65 (16 Pcs), Bread Halwa`,
    `*Total Amount:* ${breakdown.formulaText} (${paymentSummary})`,
    ``,
    `*Pickup Details (Pickup Only):*`,
    `• *Pickup Window:* After 25.12.2026 (11:30 AM)`,
    `• *Hub:* ${hubName}`,
    `• *Hub Address:* ${hubAddress}`,
    `• *Google Maps:* ${hubMapUrl}`,
    `• *Hub Contact:* ${hubPhone}`,
    ...invoiceLine,
    ``,
    `Merry Christmas & Happy New Year!`,
    `— Jessy Caterers`,
  ].join('\n');
}

export function buildCustomerWhatsAppUrl(
  order: WhatsAppOrderInput,
  hub?: WhatsAppHubInput | null
): string {
  const digits = String(order.customerPhone || '').replace(/\D/g, '').slice(-10);
  const message = buildOrderWhatsAppMessage(order, hub);
  return `https://wa.me/91${digits}?text=${encodeURIComponent(message)}`;
}

export function buildShareWhatsAppUrl(
  order: WhatsAppOrderInput,
  hub?: WhatsAppHubInput | null
): string {
  const message = buildOrderWhatsAppMessage(order, hub);
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
