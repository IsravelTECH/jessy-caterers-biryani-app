import crypto from 'crypto';

const DEFAULT_META_DATASET_ID = '1446301294240701';
const DEFAULT_META_CAPI_ACCESS_TOKEN =
  'EAAcIVhMGY0YBTWfdsZAG0QuxNfFD4JJGtSy9QM7GRreZCjj7woevvxzf5LzDcZC0QZBJQ2mDivSo02zZB6p6iDWzwBgbF4QGmp6PJNBuLwiRJ7v659MwbCs3lmGcDi3ttZCXGaq06ukKvlfr6DTE89vSMT9emjhmQTvPyybonrGo1NqfI3fCPfuhsB0Q3suL0uOQZDZD';

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

export interface MetaPurchaseOrder {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  quantity: number;
  totalAmount: number;
}

export interface MetaRequestContext {
  clientIp?: string | null;
  userAgent?: string | null;
  eventSourceUrl?: string | null;
}

/**
 * Sends a server-side Purchase event to Meta Conversions API (CAPI).
 * Uses `order.orderCode` as `event_id` for deduplication with the browser Meta Pixel.
 */
export async function sendMetaPurchaseEvent(
  order: MetaPurchaseOrder,
  ctx?: MetaRequestContext
): Promise<{ sent: boolean; error?: string }> {
  const datasetId = (process.env.META_DATASET_ID || DEFAULT_META_DATASET_ID).trim();
  const accessToken = (
    process.env.META_CAPI_ACCESS_TOKEN || DEFAULT_META_CAPI_ACCESS_TOKEN
  ).trim();

  if (!datasetId || !accessToken) {
    return { sent: false, error: 'Missing Meta Dataset ID or Access Token' };
  }

  try {
    const cleanDigits = String(order.customerPhone || '').replace(/\D/g, '').slice(-10);
    const phoneWithCountry = cleanDigits ? `91${cleanDigits}` : '';
    const firstName = String(order.customerName || '').trim().split(/\s+/)[0] || '';

    const userData: Record<string, unknown> = {
      country: [sha256('in')],
    };
    if (order.customerEmail && order.customerEmail.trim()) {
      userData.em = [sha256(order.customerEmail)];
    }
    if (phoneWithCountry) {
      userData.ph = [sha256(phoneWithCountry)];
    }
    if (firstName) {
      userData.fn = [sha256(firstName)];
    }
    if (ctx?.clientIp) {
      userData.client_ip_address = ctx.clientIp;
    }
    if (ctx?.userAgent) {
      userData.client_user_agent = ctx.userAgent;
    }

    const payload = {
      data: [
        {
          event_name: 'Purchase',
          event_time: Math.floor(Date.now() / 1000),
          event_id: order.orderCode,
          action_source: 'website',
          event_source_url:
            ctx?.eventSourceUrl ||
            process.env.NEXT_PUBLIC_APP_URL ||
            'https://order.jessycaterers.in',
          user_data: userData,
          custom_data: {
            currency: 'INR',
            value: Number(order.totalAmount) || 0,
            order_id: order.orderCode,
            num_items: Number(order.quantity) || 1,
            content_type: 'product',
          },
        },
      ],
    };

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(datasetId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error('Meta CAPI error:', res.status, errText);
      return { sent: false, error: `HTTP ${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    console.error('Meta CAPI request failed:', err);
    return { sent: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}
