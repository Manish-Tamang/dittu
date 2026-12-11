import Link from 'next/link';
import { cn } from '@/lib/cn';

export function LogoMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <circle cx="14" cy="14" r="12.25" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <rect x="7.5" y="7.5" width="9" height="9" rx="2.25" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="11.5" y="11.5" width="9" height="9" rx="2.25" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="dittu home" className={cn('flex items-center gap-2 text-ink', className)}>
      <LogoMark />
      <span className="font-display text-[1.375rem] font-bold tracking-tight">dittu</span>
    </Link>
  );
}
