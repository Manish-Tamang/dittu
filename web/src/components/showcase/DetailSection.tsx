import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface DetailSectionProps {
  title: string;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function DetailTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">{children}</h2>;
}

export function DetailSection({ title, aside, className, children }: DetailSectionProps) {
  return (
    <section className={cn('container-x border-x border-t border-line px-5 py-20 sm:px-16', className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <DetailTitle>{title}</DetailTitle>
        {aside}
      </div>
      {children}
    </section>
  );
}
