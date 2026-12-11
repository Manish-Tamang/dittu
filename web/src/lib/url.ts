import { SITE_URL } from '@/content/site';

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).href;
}
