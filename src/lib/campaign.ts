export const ORDER_DEADLINE_ISO = '2026-12-24T09:30:00+05:30';
export const ORDER_DEADLINE_LABEL = '24.12.2026 (9:30 AM)';

export function isOrderDeadlinePassed(now: Date = new Date()): boolean {
  return now.getTime() >= new Date(ORDER_DEADLINE_ISO).getTime();
}
