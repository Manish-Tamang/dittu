import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Eyebrow } from './Eyebrow';
import type { Href } from './SmartLink';

interface HeadingProps<T extends string> {
  title: ReactNode;
  label?: string;
  href?: Href<T>;
  align?: 'left' | 'center';
  className?: string;
  children?: ReactNode;
}

export function Heading<T extends string>({ title, label, href, align = 'left', className, children }: HeadingProps<T>) {
  return (
    <div className={cn(align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-3xl', className)}>
      {label && <Eyebrow href={href}>{label}</Eyebrow>}
      <h2 className="mt-4 font-display text-4xl/[1.1] font-medium tracking-[-0.025em] text-ink sm:text-[2.75rem]">{title}</h2>
      {children && <div className="mt-5 text-lg/8 text-muted">{children}</div>}
    </div>
  );
}

export function Muted({ children }: { children: ReactNode }) {
  return <span className="text-neutral-300">{children}</span>;
}

export function Statement({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-3xl font-medium tracking-[-0.025em] text-ink">{children}</h2>;
}

export function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('mt-4 max-w-2xl text-lg/8 text-muted', className)}>{children}</p>;
}
