'use client';

import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/cn';
import type { DocHeading } from '@/lib/docs/types';

function useActiveHeading(slugs: readonly string[]): string | undefined {
  const [active, setActive] = useState<string>();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '0px 0px -75% 0px' },
    );
    for (const slug of slugs) {
      const heading = document.getElementById(slug);
      if (heading) observer.observe(heading);
    }
    return () => observer.disconnect();
  }, [slugs]);
  return active;
}

export function TableOfContents({ headings }: { headings: readonly DocHeading[] }) {
  const slugs = useMemo(() => headings.map((heading) => heading.slug), [headings]);
  const active = useActiveHeading(slugs);
  if (headings.length === 0) return null;
  return (
    <>
      <p className="text-xs font-medium text-neutral-500">On this page</p>
      <ul className="mt-3 space-y-2 border-l border-neutral-200">
        {headings.map((heading) => (
          <li key={heading.slug}>
            <a
              href={`#${heading.slug}`}
              className={cn(
                '-ml-px block border-l text-[0.8125rem] transition-colors hover:text-ink',
                heading.depth === 3 ? 'pl-6' : 'pl-3',
                active === heading.slug ? 'border-ink text-ink' : 'border-transparent text-neutral-500',
              )}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
