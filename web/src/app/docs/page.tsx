import type { Metadata } from 'next';
import Link from 'next/link';
import { DocTitle } from '@/components/docs/DocTitle';
import { CopyCommand } from '@/components/ui/CopyCommand';
import { Icon } from '@/components/ui/Icon';
import { JsonLd } from '@/components/ui/JsonLd';
import { type Doc, getSections } from '@/lib/docs';
import { docHref } from '@/lib/docs/navigation';
import { breadcrumbSchema, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Docs · dittu',
  description: 'Install dittu, use the CLI and MCP server, and learn how the clone pipeline and fidelity scoring work.',
  path: '/docs',
});

const SETUP_COMMANDS = ['npx @manishtamang/dittu doctor', 'npx @manishtamang/dittu setup'] as const;

function DocCard({ doc }: { doc: Doc }) {
  return (
    <Link
      href={docHref(doc.id)}
      className="group flex h-full flex-col rounded-xl border border-neutral-200 p-4 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
    >
      <span className="flex items-center justify-between font-medium text-ink">
        {doc.title}
        <Icon
          name="arrow"
          className="size-3.5 text-neutral-400 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
        />
      </span>
      <span className="mt-1 line-clamp-2 text-sm/6 text-neutral-500">{doc.description}</span>
    </Link>
  );
}

export default async function DocsIndexPage() {
  const sections = await getSections();
  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Docs', path: '/docs' },
          ]),
        ]}
      />
      <DocTitle
        eyebrow="Introduction"
        title="dittu docs"
        description="dittu turns any website into an editable Next.js or Astro project and proves the result with pixel diffs. Use it from the terminal, or let your coding agent drive it through the MCP server."
      />
      <h2 className="mt-12 font-display text-xl font-medium text-ink">Quick start</h2>
      <p className="mt-2 text-sm/6 text-neutral-600">Check your machine, then register dittu with your agents:</p>
      <div className="mt-4 flex flex-col gap-2">
        {SETUP_COMMANDS.map((command) => (
          <CopyCommand key={command} command={command} className="sm:w-full" />
        ))}
      </div>
      {sections.map((section) => (
        <section key={section.title} className="mt-12">
          <h2 className="font-display text-xl font-medium text-ink">{section.title}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {section.docs.map((doc) => (
              <li key={doc.id}>
                <DocCard doc={doc} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
