import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANTS: Record<Variant, string> = {
  primary: 'btn-ink text-white hover:brightness-125',
  secondary: 'bg-white text-ink ring-1 ring-line hover:bg-neutral-50',
  soft: 'bg-neutral-100 text-ink hover:bg-neutral-200/70',
  ghost: 'text-neutral-600 hover:bg-neutral-100 hover:text-ink',
  danger: 'text-red-600 hover:bg-red-50',
};

const SIZES: Record<Size, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-[0.8125rem]',
  md: 'h-10 gap-2 rounded-[10px] px-4 text-sm',
};

export function Button({ variant = 'secondary', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium outline-none transition-all focus-visible:ring-4 focus-visible:ring-sky-200 disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}
