import type { MetadataRoute } from 'next';
import { getDocs } from '@/lib/docs';
import { clones } from '@/lib/showcase';
import { absoluteUrl } from '@/lib/url';

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const docs = await getDocs();
  const paths = [
    '/',
    '/showcase',
    '/docs',
    ...docs.map((doc) => `/docs/${doc.id}`),
    ...clones.map((clone) => `/showcase/${clone.slug}`),
  ];
  return paths.map((path) => ({ url: absoluteUrl(path) }));
}
