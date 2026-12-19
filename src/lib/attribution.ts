export type OrderSourceType = 'FACEBOOK' | 'GOOGLE' | 'WEBSITE' | 'MANUAL';

export interface AttributionData {
  orderSource: 'FACEBOOK' | 'GOOGLE' | 'WEBSITE';
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  fbclid?: string;
  gclid?: string;
  referrer?: string;
}

const STORAGE_KEY = 'jc_attribution_v1';

export function classifyOrderSource(params: {
  utmSource?: string | null;
  fbclid?: string | null;
  gclid?: string | null;
  referrer?: string | null;
}): 'FACEBOOK' | 'GOOGLE' | 'WEBSITE' {
  const utm = (params.utmSource || '').trim().toLowerCase();
  const ref = (params.referrer || '').trim().toLowerCase();

  if (
    params.fbclid ||
    /\b(fb|facebook|ig|instagram|meta)\b/.test(utm) ||
    /(facebook\.com|fb\.com|instagram\.com|l\.instagram\.com|lm\.facebook\.com|m\.facebook\.com)/.test(
      ref
    )
  ) {
    return 'FACEBOOK';
  }

  if (
    params.gclid ||
    /\b(google|adwords|youtube|gads)\b/.test(utm) ||
    /(google\.com|google\.co\.in|g\.co|youtube\.com)/.test(ref)
  ) {
    return 'GOOGLE';
  }

  return 'WEBSITE';
}

export function captureAttribution(): AttributionData {
  if (typeof window === 'undefined') {
    return { orderSource: 'WEBSITE' };
  }

  const sp = new URLSearchParams(window.location.search);
  const utmSource = sp.get('utm_source')?.trim() || undefined;
  const utmMedium = sp.get('utm_medium')?.trim() || undefined;
  const utmCampaign = sp.get('utm_campaign')?.trim() || undefined;
  const fbclid = sp.get('fbclid')?.trim() || undefined;
  const gclid =
    sp.get('gclid')?.trim() ||
    sp.get('gbraid')?.trim() ||
    sp.get('wbraid')?.trim() ||
    undefined;

  const rawRef = document.referrer || '';
  const isExternalRef =
    rawRef && !rawRef.includes(window.location.hostname);
  const referrer = isExternalRef ? rawRef.slice(0, 300) : undefined;

  const hasTrackingSignal = Boolean(
    utmSource || utmMedium || utmCampaign || fbclid || gclid || referrer
  );

  if (hasTrackingSignal) {
    const data: AttributionData = {
      orderSource: classifyOrderSource({ utmSource, fbclid, gclid, referrer }),
      utmSource,
      utmMedium,
      utmCampaign,
      fbclid,
      gclid,
      referrer,
    };
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
    return data;
  }

  return getAttribution();
}

export function getAttribution(): AttributionData {
  if (typeof window === 'undefined') {
    return { orderSource: 'WEBSITE' };
  }
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AttributionData;
      if (parsed && parsed.orderSource) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return { orderSource: 'WEBSITE' };
}

export function resolveOrderSource(order: {
  orderSource?: string | null;
  superAdminNote?: string | null;
  utmSource?: string | null;
  fbclid?: string | null;
  gclid?: string | null;
  referrer?: string | null;
}): OrderSourceType {
  const explicit = (order.orderSource || '').toUpperCase();
  if (
    explicit === 'FACEBOOK' ||
    explicit === 'GOOGLE' ||
    explicit === 'MANUAL'
  ) {
    return explicit;
  }
  if (
    order.superAdminNote &&
    order.superAdminNote.toLowerCase().includes('manual entry')
  ) {
    return 'MANUAL';
  }
  return classifyOrderSource({
    utmSource: order.utmSource,
    fbclid: order.fbclid,
    gclid: order.gclid,
    referrer: order.referrer,
  });
}

export function extractAttributionFields(input: unknown) {
  const raw =
    input && typeof input === 'object'
      ? (input as Record<string, unknown>)
      : {};
  const str = (v: unknown, max = 200) =>
    typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null;

  const utmSource = str(raw.utmSource, 120);
  const utmMedium = str(raw.utmMedium, 120);
  const utmCampaign = str(raw.utmCampaign, 160);
  const fbclid = str(raw.fbclid, 200);
  const gclid = str(raw.gclid, 200);
  const referrer = str(raw.referrer, 300);

  const classified = classifyOrderSource({ utmSource, fbclid, gclid, referrer });
  const rawSource = typeof raw.orderSource === 'string' ? raw.orderSource.toUpperCase() : '';
  const orderSource =
    classified !== 'WEBSITE'
      ? classified
      : rawSource === 'FACEBOOK' || rawSource === 'GOOGLE'
        ? rawSource
        : 'WEBSITE';

  return {
    orderSource,
    utmSource,
    utmMedium,
    utmCampaign,
    fbclid,
    gclid,
    referrer,
  };
}
