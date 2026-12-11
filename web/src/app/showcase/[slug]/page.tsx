import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageShell } from '@/components/layout/PageShell';
import { CloneNav } from '@/components/showcase/CloneNav';
import { Palette } from '@/components/showcase/Palette';
import { Screens } from '@/components/showcase/Screens';
import { Shape } from '@/components/showcase/Shape';
import { SiteHeader } from '@/components/showcase/SiteHeader';
import { Tokens } from '@/components/showcase/Tokens';
import { Typography } from '@/components/showcase/Typography';
import { JsonLd } from '@/components/ui/JsonLd';
import { breadcrumbSchema, pageMetadata } from '@/lib/seo';
import { type Clone, clones, fontName, getClone, neighbours, percent, uniqueFonts } from '@/lib/showcase';

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return clones.map((clone) => ({ slug: clone.slug }));
}

function describe(clone: Clone): string {
  const fonts = uniqueFonts(clone)
    .map((font) => fontName(font.family))
    .join(', ');
  return `The design system of ${clone.host} as measured by dittu: ${clone.system.palette.length} colours, ${fonts}, a ${clone.system.scale.length}-step type scale, radii and shadows. Cloned at ${percent(clone.scores.desktop)} pixel match.`;
}

export async function generateMetadata({ params }: PageProps<'/showcase/[slug]'>): Promise<Metadata> {
  const clone = getClone((await params).slug);
  if (!clone) return {};
  return pageMetadata({
    title: `${clone.host} design system · dittu showcase`,
    description: describe(clone),
    path: `/showcase/${clone.slug}`,
  });
}

export default async function ClonePage({ params }: PageProps<'/showcase/[slug]'>) {
  const { slug } = await params;
  const clone = getClone(slug);
  const around = neighbours(slug);
  if (!clone || !around) notFound();

  return (
    <PageShell>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Showcase', path: '/showcase' },
            { name: clone.host, path: `/showcase/${clone.slug}` },
          ]),
        ]}
      />
      <SiteHeader clone={clone} />
      <Screens clone={clone} />
      <Palette palette={clone.system.palette} />
      <Typography clone={clone} />
      <Shape clone={clone} />
      <Tokens clone={clone} />
      <CloneNav prev={around.prev} next={around.next} />
    </PageShell>
  );
}
