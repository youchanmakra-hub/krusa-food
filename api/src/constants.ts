import { FOOD_CATEGORIES, OrderStatus } from './types';

export { FOOD_CATEGORIES };

export const COUPONS: Record<string, number> = {
  SAVE10: 0.1,
  WELCOME15: 0.15,
  COZA20: 0.2,
};

export const ORDER_STATUSES: OrderStatus[] = [
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
];

export const DELIVERY_CONFIG = {
  freeThreshold: 25,
  standardFee: 2.5,
  expressFee: 5,
} as const;

export const DEFAULT_DISH_IMAGE = 'images/food/burger-smash.jpg';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function formatShortDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function toStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item).trim()).filter(Boolean);
}

export function clampQty(value: unknown, min = 1, max = 99): number {
  const parsed = Math.floor(Number(value));
  if (!Number.isFinite(parsed) || parsed < min) return min;
  return Math.min(parsed, max);
}
