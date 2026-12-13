export const ORDER_DEADLINE_ISO = '2026-12-24T09:30:00+05:30';
export const ORDER_DEADLINE_LABEL = '24.12.2026 (9:30 AM)';
export const ORDER_DEADLINE_MS = Date.parse(ORDER_DEADLINE_ISO);

export function isOrderDeadlinePassed(nowMs: number = Date.now()): boolean {
  return nowMs >= ORDER_DEADLINE_MS;
}
