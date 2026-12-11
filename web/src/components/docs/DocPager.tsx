import type { Route } from 'next';
import Link from 'next/link';
import { cn } from '@/lib/cn';

export interface PagerLink {
  title: string;
  href: Route;
}

function PagerCard({ link, direction }: { link: PagerLink; direction: 'prev' | 'next' }) {
  const isNext = direction === 'next';
  return (
    <Link
      href={link.href}
      className={cn(
        'rounded-xl border border-neutral-200 px-4 py-3 transition-colors hover:border-neutral-300 hover:bg-neutral-50',
        isNext && 'text-right sm:col-start-2',
      )}
    >
      <span className="text-xs text-neutral-500">{isNext ? 'Next' : 'Previous'}</span>
      <span className="mt-0.5 block font-medium text-ink">{link.title}</span>
    </Link>
  );
}

export function DocPager({ prev, next }: { prev?: PagerLink; next?: PagerLink }) {
  return (
    <nav aria-label="Docs pages" className="mt-6 grid gap-3 sm:grid-cols-2">
      {prev && <PagerCard link={prev} direction="prev" />}
      {next && <PagerCard link={next} direction="next" />}
    </nav>
  );
}
