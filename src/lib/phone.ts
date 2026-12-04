export function formatIndianPhone(phone?: string | null): string {
  const cleaned = phone?.trim() || '';
  if (!cleaned) return '';
  if (cleaned.startsWith('+91')) {
    const rest = cleaned.slice(3).trim();
    return `+91 ${rest}`;
  }
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return `+91 ${cleaned.slice(2)}`;
  }
  return `+91 ${cleaned}`;
}
