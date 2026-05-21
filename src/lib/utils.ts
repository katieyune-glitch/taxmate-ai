import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'AUD'): string {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function getDaysUntil(date: Date): number {
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function getUrgencyColor(daysLeft: number): string {
  if (daysLeft <= 7) return 'text-red-500';
  if (daysLeft <= 21) return 'text-orange-500';
  if (daysLeft <= 42) return 'text-yellow-500';
  return 'text-green-500';
}

export function getUrgencyBg(daysLeft: number): string {
  if (daysLeft <= 7) return 'bg-red-50 border-red-200';
  if (daysLeft <= 21) return 'bg-orange-50 border-orange-200';
  if (daysLeft <= 42) return 'bg-yellow-50 border-yellow-200';
  return 'bg-green-50 border-green-200';
}
