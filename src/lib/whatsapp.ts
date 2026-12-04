import { formatIndianPhone } from './phone';

interface WhatsAppOrderInput {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  areaCode: string;
  biryaniType?: string | null;
  quantity: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
}

interface WhatsAppHubInput {
  zoneName?: string;
  phone?: string;
  address?: string;
  pincodeRange?: string;
}

const HUB_INFO: Record<string, { name: string; phone: string; address: string }> = {
  A: {
    name: 'Thirunindravur Hub',
    phone: '+91 9629231504',
    address: 'Jessy Caterers, 528, Ponnamal Nagar, Nadukuthagai, Thirunindravur, Tamil Nadu 602024',
  },
  B: {
    name: 'Avadi Hub',
    phone: '+91 8148272300',
    address: 'APR Party Hall, 3, Jothi Ramalingam St, near Avadi Bus Depot, Avadi, Tamil Nadu 600054',
  },
  C: {
    name: 'Padi Hub',
    phone: '+91 9962970100',
    address: 'Padi — TVS Lucas (Under the Bridge), Padi, Chennai 600050',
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
  const isMutton = String(order.biryaniType || 'CHICKEN').toUpperCase() === 'MUTTON';
  const biryaniLabel = isMutton ? 'Mutton Biryani' : 'Chicken Biryani';
  const fallback = HUB_INFO[order.areaCode];
  const hubName = fallback?.name || hub?.zoneName || 'Jessy Caterers Hub';
  const hubPhone = formatIndianPhone(hub?.phone || fallback?.phone || '+91 9629231504');
  const hubAddress = hub?.address || fallback?.address || 'Jessy Caterers, Chennai';
  const serves = `${order.quantity * 7}–${order.quantity * 8} members`;
  const fulfillmentLabel = formatFulfillmentLabel(order.status);

  return [
    `*Jessy Caterers — Christmas Biryani Bucket 2026*`,
    ``,
    `Hello *${order.customerName}*,`,
    `Thank you for your order! Here are your complete order & pickup details:`,
    ``,
    `*Order ID:* ${order.orderCode}`,
    `*Fulfillment:* ${fulfillmentLabel}`,
    `*Biryani:* ${order.quantity} × ${biryaniLabel} Bucket (Serves ${serves})`,
    `*Includes:* Signature Biryani, Onion Raita, Brinjal Pachadi, Chicken 65 (16 Pcs), Bread Halwa`,
    `*Total Amount:* ₹${order.totalAmount.toLocaleString('en-IN')} (${order.paymentMethod} • ${order.paymentStatus})`,
    ``,
    `*Pickup Details (Pickup Only):*`,
    `• *Pickup Window:* After 25.12.2026 (11:30 AM)`,
    `• *Hub:* ${hubName}`,
    `• *Hub Address:* ${hubAddress}`,
    `• *Hub Contact:* ${hubPhone}`,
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
