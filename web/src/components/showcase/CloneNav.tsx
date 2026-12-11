import Link from 'next/link';
import { cn } from '@/lib/cn';
import type { Clone } from '@/lib/showcase';

interface CloneNavProps {
  prev: Clone;
  next: Clone;
}

function NavLink({ clone, direction }: { clone: Clone; direction: 'prev' | 'next' }) {
  const isNext = direction === 'next';
  return (
    <Link
      href={`/showcase/${clone.slug}`}
      className={cn(
        'px-5 py-8 hover:bg-wash sm:px-16',
        isNext && 'border-t border-line text-right sm:border-l sm:border-t-0',
      )}
    >
      <span className="text-sm text-muted">{isNext ? 'Next' : 'Previous'}</span>
      <span className="mt-1 block font-display text-xl font-medium text-ink">
        {isNext ? `${clone.host} ›` : `‹ ${clone.host}`}
      </span>
    </Link>
  );
}

export function CloneNav({ prev, next }: CloneNavProps) {
  return (
    <nav aria-label="More clones" className="container-x grid border-x border-t border-line sm:grid-cols-2">
      <NavLink clone={prev} direction="prev" />
      <NavLink clone={next} direction="next" />
    </nav>
  );
}
