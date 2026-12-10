export const BIRYANI_PRICES = {
  CHICKEN: 2200,
  MUTTON: 3400,
} as const;

export const EXTRA_CHICKEN_65_PRICE_PER_KG = 500;

export function getBucketPrice(biryaniType?: string | null): number {
  return String(biryaniType).toUpperCase() === 'MUTTON'
    ? BIRYANI_PRICES.MUTTON
    : BIRYANI_PRICES.CHICKEN;
}

export interface OrderBreakdown {
  chickenQty: number;
  muttonQty: number;
  extraChicken65Kg: number;
  totalQty: number;
  chickenAmount: number;
  muttonAmount: number;
  extraChicken65Amount: number;
  totalAmount: number;
  biryaniType: 'CHICKEN' | 'MUTTON' | 'BOTH';
  label: string;
  formulaText: string;
}

export function getOrderBreakdown(order: {
  biryaniType?: string | null;
  chickenQuantity?: number | null;
  muttonQuantity?: number | null;
  extraChicken65Kg?: number | null;
  quantity?: number | null;
  unitPrice?: number | null;
  totalAmount?: number | null;
}): OrderBreakdown {
  const cRaw = Number(order.chickenQuantity ?? 0);
  const mRaw = Number(order.muttonQuantity ?? 0);
  const extraKg = Math.max(0, Number(order.extraChicken65Kg ?? 0));
  const qtyRaw = Number(order.quantity ?? 0);

  let chickenQty = cRaw;
  let muttonQty = mRaw;

  // Fallback for legacy orders without split quantities
  if (chickenQty === 0 && muttonQty === 0 && qtyRaw > 0) {
    if (String(order.biryaniType || 'CHICKEN').toUpperCase() === 'MUTTON') {
      muttonQty = qtyRaw;
    } else {
      chickenQty = qtyRaw;
    }
  }

  const totalQty = chickenQty + muttonQty;
  const chickenAmount = chickenQty * BIRYANI_PRICES.CHICKEN;
  const muttonAmount = muttonQty * BIRYANI_PRICES.MUTTON;
  const extraChicken65Amount = Math.round(extraKg * EXTRA_CHICKEN_65_PRICE_PER_KG);
  const computedTotal = chickenAmount + muttonAmount + extraChicken65Amount;
  const totalAmount =
    computedTotal > 0 ? computedTotal : Number(order.totalAmount ?? 0);

  const biryaniType: 'CHICKEN' | 'MUTTON' | 'BOTH' =
    chickenQty > 0 && muttonQty > 0
      ? 'BOTH'
      : muttonQty > 0
        ? 'MUTTON'
        : 'CHICKEN';

  const parts: string[] = [];
  if (chickenQty > 0) parts.push(`${chickenQty} × Chicken`);
  if (muttonQty > 0) parts.push(`${muttonQty} × Mutton`);
  if (extraKg > 0) parts.push(`+${extraKg} kg Chicken 65`);
  const label = parts.join(' + ') || `${totalQty} × Chicken`;

  const formulaParts: string[] = [];
  if (chickenQty > 0) {
    formulaParts.push(
      `${chickenQty} × ₹${BIRYANI_PRICES.CHICKEN.toLocaleString('en-IN')}`
    );
  }
  if (muttonQty > 0) {
    formulaParts.push(
      `${muttonQty} × ₹${BIRYANI_PRICES.MUTTON.toLocaleString('en-IN')}`
    );
  }
  if (extraKg > 0) {
    formulaParts.push(
      `${extraKg}kg × ₹${EXTRA_CHICKEN_65_PRICE_PER_KG.toLocaleString('en-IN')}`
    );
  }
  const formulaText =
    formulaParts.length > 0
      ? `${formulaParts.join(' + ')} = ₹${totalAmount.toLocaleString('en-IN')}`
      : `₹${totalAmount.toLocaleString('en-IN')}`;

  return {
    chickenQty,
    muttonQty,
    extraChicken65Kg: extraKg,
    totalQty,
    chickenAmount,
    muttonAmount,
    extraChicken65Amount,
    totalAmount,
    biryaniType,
    label,
    formulaText,
  };
}
