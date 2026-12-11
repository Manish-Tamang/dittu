import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface SectionProps {
  id?: string;
  wash?: boolean;
  dashed?: boolean;
  flush?: boolean;
  className?: string;
  children: ReactNode;
}

export function Section({ id, wash = false, dashed = false, flush = false, className, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-20">
      <div
        className={cn(
          'container-x relative border-x border-line',
          flush ? 'px-5 pb-24 sm:px-6' : 'px-5 py-24 sm:px-16 lg:px-36',
          !flush && 'border-t',
          dashed && 'border-t-neutral-200 [border-top-style:dashed]',
          wash && 'bg-wash',
          className,
        )}
      >
        {children}
      </div>
    </section>
  );
}
