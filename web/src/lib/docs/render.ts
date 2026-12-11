import rehypeShiki from '@shikijs/rehype';
import type { Element, Root, RootContent } from 'hast';
import { toString } from 'hast-util-to-string';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import type { DocHeading, RenderedDoc } from './types';

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeSlug)
  .use(rehypeShiki, { theme: 'github-dark-default' });

function isHeading(node: RootContent): node is Element & { tagName: 'h2' | 'h3' } {
  return node.type === 'element' && (node.tagName === 'h2' || node.tagName === 'h3');
}

function collectHeadings(tree: Root): DocHeading[] {
  return tree.children.filter(isHeading).map((node) => ({
    depth: node.tagName === 'h2' ? 2 : 3,
    slug: String(node.properties.id ?? ''),
    text: toString(node),
  }));
}

export async function renderMarkdown(markdown: string): Promise<RenderedDoc> {
  const tree = await processor.run(processor.parse(markdown));
  return { tree, headings: collectHeadings(tree) };
}
