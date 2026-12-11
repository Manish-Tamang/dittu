import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

export type Href<T extends string = string> = Route<T>;

interface SmartLinkProps<T extends string> {
  href: Href<T>;
  className?: string;
  children: ReactNode;
  'aria-label'?: string;
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

export function SmartLink<T extends string>({ href, className, children, ...rest }: SmartLinkProps<T>) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}
