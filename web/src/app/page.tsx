import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Agents } from '@/components/home/Agents';
import { Benchmarks } from '@/components/home/Benchmarks';
import { Coverage } from '@/components/home/Coverage';
import { Cta } from '@/components/home/Cta';
import { Faq } from '@/components/home/Faq';
import { Hero } from '@/components/home/Hero';
import { HowItWorks } from '@/components/home/HowItWorks';
import { Intro } from '@/components/home/Intro';
import { ShowcasePreview } from '@/components/home/ShowcasePreview';
import { VerifySplit } from '@/components/home/VerifySplit';
import { Footer } from '@/components/layout/Footer';
import { JsonLd } from '@/components/ui/JsonLd';
import { SITE, faq } from '@/content/site';
import { faqSchema, pageMetadata, softwareSchema } from '@/lib/seo';
import { clones, getClone } from '@/lib/showcase';

const FEATURED_SLUG = 'dub-co';
const RECENT_COUNT = 6;

export const metadata: Metadata = pageMetadata({
  title: `${SITE.name}: ${SITE.tagline}`,
  description: SITE.description,
  path: '/',
});

export default function HomePage() {
  const featured = getClone(FEATURED_SLUG) ?? clones[0];
  if (!featured) notFound();
  return (
    <>
      <JsonLd data={[softwareSchema(), faqSchema(faq)]} />
      <main>
        <Hero featured={featured} recent={clones.slice(0, RECENT_COUNT)} />
        <Intro />
        <HowItWorks />
        <Benchmarks />
        <ShowcasePreview />
        <Agents />
        <VerifySplit clone={featured} />
        <Coverage />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
