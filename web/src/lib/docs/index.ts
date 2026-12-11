import { cache } from 'react';
import { docSections } from '@/content/site';
import { editUrl, rewriteLinks } from './links';
import { parseDoc } from './parse';
import { renderMarkdown } from './render';
import { loadDocSources } from './source';
import type { Doc, DocSection, RenderedDoc } from './types';

export type { Doc, DocHeading, DocSection, RenderedDoc, SearchItem, SidebarSection } from './types';

const OTHER_SECTION = 'More';
const sectionOrder: readonly string[] = docSections.flatMap((section) => section.docs);

function placeOf(id: string): { order: number; section: string } {
  const index = sectionOrder.indexOf(id);
  return {
    order: index === -1 ? sectionOrder.length : index,
    section: docSections.find((section) => (section.docs as readonly string[]).includes(id))?.title ?? OTHER_SECTION,
  };
}

export const getDocs = cache(async (): Promise<Doc[]> => {
  const sources = await loadDocSources();
  const slugs = new Set(sources.map((source) => source.id));
  return sources
    .map(({ id, path, source }) => {
      const { title, description, body } = parseDoc(source, id);
      return { id, title, description, body: rewriteLinks(body, slugs), editUrl: editUrl(path), ...placeOf(id) };
    })
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
});

export async function getDoc(id: string): Promise<Doc | undefined> {
  return (await getDocs()).find((doc) => doc.id === id);
}

export async function getSections(): Promise<DocSection[]> {
  const sections = new Map<string, Doc[]>();
  for (const doc of await getDocs()) sections.set(doc.section, [...(sections.get(doc.section) ?? []), doc]);
  return [...sections].map(([title, docs]) => ({ title, docs }));
}

export const renderDoc = cache((doc: Doc): Promise<RenderedDoc> => renderMarkdown(doc.body));
