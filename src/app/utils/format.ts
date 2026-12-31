const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function clampQuantity(value: number, min = 1, max = 99): number {
  const parsed = Math.floor(Number(value));
  if (Number.isNaN(parsed) || parsed < min) return min;
  return Math.min(parsed, max);
}

export function slugifyPart(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatPaymentMethod(method: 'card' | 'cod' | 'bank'): string {
  switch (method) {
    case 'card':
      return 'Credit / Debit Card';
    case 'bank':
      return 'Bank Transfer';
    default:
      return 'Cash on Delivery';
  }
}
