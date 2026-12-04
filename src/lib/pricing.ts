export const BIRYANI_PRICES = {
  CHICKEN: 2200,
  MUTTON: 3400,
} as const;

export function getBucketPrice(biryaniType?: string | null): number {
  return String(biryaniType).toUpperCase() === 'MUTTON'
    ? BIRYANI_PRICES.MUTTON
    : BIRYANI_PRICES.CHICKEN;
}
