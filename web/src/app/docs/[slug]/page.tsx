import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocActions } from '@/components/docs/DocActions';
import { DocPager, type PagerLink } from '@/components/docs/DocPager';
import { DocTitle } from '@/components/docs/DocTitle';
import { Markdown } from '@/components/docs/Markdown';
import { TableOfContents } from '@/components/docs/TableOfContents';
import { Icon } from '@/components/ui/Icon';
import { JsonLd } from '@/components/ui/JsonLd';
import { type Doc, getDoc, getDocs, renderDoc } from '@/lib/docs';
import { docHref } from '@/lib/docs/navigation';
import { articleSchema, breadcrumbSchema, pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/url';

export const revalidate = 600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return (await getDocs()).map((doc) => ({ slug: doc.id }));
}

const markdownPath = (doc: Doc) => `/docs/${doc.id}.md`;
const pagerLink = (doc: Doc | undefined): PagerLink | undefined => doc && { title: doc.title, href: docHref(doc.id) };

export async function generateMetadata({ params }: PageProps<'/docs/[slug]'>): Promise<Metadata> {
  const doc = await getDoc((await params).slug);
  if (!doc) return {};
  return pageMetadata({
    title: `${doc.title} · dittu docs`,
    description: doc.description,
    path: docHref(doc.id),
    type: 'article',
    markdownPath: markdownPath(doc),
  });
}

export default async function DocPage({ params }: PageProps<'/docs/[slug]'>) {
  const { slug } = await params;
  const docs = await getDocs();
  const index = docs.findIndex((doc) => doc.id === slug);
  const doc = docs[index];
  if (!doc) notFound();
  const { tree, headings } = await renderDoc(doc);
  const path = docHref(doc.id);

  return (
    <div className="xl:grid xl:grid-cols-[1fr_240px]">
      <article className="mx-auto w-full min-w-0 max-w-3xl px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <JsonLd
          data={[
            articleSchema({ title: doc.title, description: doc.description, path, section: doc.section }),
            breadcrumbSchema([
              { name: 'Home', path: '/' },
              { name: 'Docs', path: '/docs' },
              { name: doc.title, path },
            ]),
          ]}
        />
        <DocTitle
          eyebrow={doc.section}
          title={doc.title}
          description={doc.description}
          actions={<DocActions markdownUrl={absoluteUrl(markdownPath(doc))} />}
        />
        <div className="mt-10">
          <Markdown tree={tree} />
        </div>
        <div className="mt-16 border-t border-neutral-200 pt-6 text-sm">
          <a
            href={doc.editUrl}
            target="_blank"
            rel="noreferrer"
            className="flex w-fit items-center gap-1.5 text-neutral-500 transition-colors hover:text-ink"
          >
            <Icon name="github" className="size-3.5" />
            Edit this page on GitHub
          </a>
        </div>
        <DocPager prev={pagerLink(docs[index - 1]) ?? { title: 'Introduction', href: '/docs' }} next={pagerLink(docs[index + 1])} />
      </article>
      <aside className="hidden xl:block">
        <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto py-14 pr-6">
          <TableOfContents headings={headings} />
        </div>
      </aside>
    </div>
  );
}
