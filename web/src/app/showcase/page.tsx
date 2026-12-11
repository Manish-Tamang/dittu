import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/PageShell';
import { ShowcaseGrid } from '@/components/showcase/ShowcaseGrid';
import { ShowcaseStats } from '@/components/showcase/ShowcaseStats';
import { CopyCommand } from '@/components/ui/CopyCommand';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { JsonLd } from '@/components/ui/JsonLd';
import { breadcrumbSchema, pageMetadata } from '@/lib/seo';
import { clones } from '@/lib/showcase';

export const metadata: Metadata = pageMetadata({
  title: 'Showcase · dittu',
  description:
    'Real websites cloned with dittu, with their pixel-match scores and the design system dittu extracted from each: colours, type scale, radii and shadows.',
  path: '/showcase',
});

export default function ShowcasePage() {
  return (
    <PageShell>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Showcase', path: '/showcase' },
          ]),
        ]}
      />
      <section className="container-x border-x border-line px-5 pb-16 pt-20 sm:px-16 lg:px-36">
        <Eyebrow>Showcase</Eyebrow>
        <h1 className="mt-4 max-w-3xl font-display text-[2.75rem]/[1.08] font-medium tracking-[-0.03em] text-ink sm:text-[3.5rem]/[1.05]">
          Every clone, and the design system behind it.
        </h1>
        <p className="mt-5 max-w-2xl text-lg/8 text-muted">
          Real sites cloned with dittu. Open one to see its colours, type scale, radii and shadows as dittu measured them from the
          rendered page, with tokens you can copy.
        </p>
        <ShowcaseStats items={clones} />
      </section>
      <section className="container-x border-x border-t border-line px-5 py-16 sm:px-6">
        <ShowcaseGrid items={clones} />
      </section>
      <section className="container-x border-x border-t border-line bg-wash px-5 py-20 text-center sm:px-6">
        <h2 className="font-display text-3xl font-medium tracking-[-0.025em] text-ink">Clone your own</h2>
        <p className="mx-auto mt-3 max-w-md text-muted">Scores and diff images land in the clone&apos;s report folder.</p>
        <div className="mt-8 flex justify-center">
          <CopyCommand command="npx @manishtamang/dittu clone https://your-site.com" tone="ink" />
        </div>
      </section>
    </PageShell>
  );
}
