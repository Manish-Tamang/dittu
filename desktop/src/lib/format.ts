import type { Target } from './types';

export const PASS_SCORE = 95;

export function percent(value: number | null): string {
  return value === null ? '—' : `${value.toFixed(2)}%`;
}

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

export function formatDate(value: string | null): string {
  return value ? dateFormat.format(new Date(value)) : 'Unknown date';
}

export const TARGET_LABELS: Record<Target, string> = {
  preview: 'Preview',
  next: 'Next.js',
  astro: 'Astro',
};

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function isValidUrl(input: string): boolean {
  try {
    const url = new URL(normalizeUrl(input));
    return url.hostname.includes('.');
  } catch {
    return false;
  }
}

export function scoreTone(score: number | null): 'good' | 'warn' | 'none' {
  if (score === null) return 'none';
  return score >= PASS_SCORE ? 'good' : 'warn';
}
