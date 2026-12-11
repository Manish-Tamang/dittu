import type { Root } from 'hast';
import type { Route } from 'next';

export interface DocSource {
  id: string;
  path: string;
  source: string;
}

export interface DocHeading {
  depth: 2 | 3;
  slug: string;
  text: string;
}

export interface Doc {
  id: string;
  title: string;
  description: string;
  section: string;
  order: number;
  editUrl: string;
  body: string;
}

export interface RenderedDoc {
  tree: Root;
  headings: DocHeading[];
}

export interface DocSection {
  title: string;
  docs: Doc[];
}

export interface SidebarSection {
  title: string;
  links: { title: string; href: Route }[];
}

export interface SearchItem {
  title: string;
  section: string;
  href: Route;
}
