import type { Route } from 'next';
import { getDocs, getSections, renderDoc } from './index';
import type { SearchItem, SidebarSection } from './types';

export const docHref = (id: string): Route => `/docs/${id}` as Route;

export async function sidebarSections(): Promise<SidebarSection[]> {
  return (await getSections()).map((section) => ({
    title: section.title,
    links: section.docs.map((doc) => ({ title: doc.title, href: docHref(doc.id) })),
  }));
}

export async function searchIndex(): Promise<SearchItem[]> {
  const docs = await getDocs();
  const entries = await Promise.all(
    docs.map(async (doc) => {
      const { headings } = await renderDoc(doc);
      return [
        { title: doc.title, section: doc.section, href: docHref(doc.id) },
        ...headings.map((heading) => ({ title: heading.text, section: doc.title, href: `${docHref(doc.id)}#${heading.slug}` as Route })),
      ];
    }),
  );
  return entries.flat();
}
