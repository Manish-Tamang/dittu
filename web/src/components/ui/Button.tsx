import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { type Href, SmartLink } from './SmartLink';

type Variant = 'primary' | 'secondary' | 'soft';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps<T extends string> {
  href: Href<T>;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

const VARIANTS: Record<Variant, string> = {
  primary: 'btn-ink text-white hover:brightness-125',
  secondary: 'bg-white text-ink ring-1 ring-neutral-200 hover:bg-neutral-50',
  soft: 'bg-neutral-100 text-ink hover:bg-neutral-200/70',
};

const SIZES: Record<Size, string> = {
  sm: 'h-8 rounded-[10px] px-3.5 text-[0.8125rem]',
  md: 'h-10 rounded-[10px] px-5 text-[0.9375rem]',
  lg: 'h-11 rounded-xl px-5 text-[0.9375rem]',
};

export function Button<T extends string>({ href, variant = 'primary', size = 'md', className, children }: ButtonProps<T>) {
  return (
    <SmartLink
      href={href}
      className={cn(
        'inline-flex w-fit items-center justify-center gap-2 whitespace-nowrap font-medium outline-none transition-all focus-visible:ring-4 focus-visible:ring-sky-200',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
    >
      {children}
    </SmartLink>
  );
}
