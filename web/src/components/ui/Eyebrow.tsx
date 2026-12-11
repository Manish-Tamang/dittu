import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { type Href, SmartLink } from './SmartLink';

interface EyebrowProps<T extends string> {
  href?: Href<T>;
  className?: string;
  children: ReactNode;
}

const BASE = 'inline-flex items-center gap-1 text-[1.0625rem] font-medium text-brand-ink';

export function Eyebrow<T extends string>({ href, className, children }: EyebrowProps<T>) {
  if (!href) {
    return (
      <p className={cn(BASE, className)}>
        {children} <span>›</span>
      </p>
    );
  }
  return (
    <SmartLink href={href} className={cn('group h-fit', BASE, className)}>
      {children}
      <span className="transition-transform group-hover:translate-x-0.5">›</span>
    </SmartLink>
  );
}
