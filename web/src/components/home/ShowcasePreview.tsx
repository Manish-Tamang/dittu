import Link from 'next/link';
import { ShowcaseGrid } from '@/components/showcase/ShowcaseGrid';
import { Button } from '@/components/ui/Button';
import { Lead, Muted, Statement } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';
import { clones } from '@/lib/showcase';

const PREVIEW_COUNT = 6;

export function ShowcasePreview() {
  return (
    <>
      <Section id="showcase" dashed>
        <Statement>
          <Muted>Design systems</Muted> that come with every clone.
        </Statement>
        <Lead>
          dittu reads the colours, type scale, radii and shadows the page really uses, so you start from the system and not just
          the markup.{' '}
          <Link href="/showcase" className="link-dotted">
            See every clone
          </Link>
        </Lead>
      </Section>
      <Section flush>
        <ShowcaseGrid items={clones.slice(0, PREVIEW_COUNT)} />
        <div className="mt-12 flex justify-center">
          <Button href="/showcase" variant="soft">
            View all {clones.length} clones
          </Button>
        </div>
      </Section>
    </>
  );
}
