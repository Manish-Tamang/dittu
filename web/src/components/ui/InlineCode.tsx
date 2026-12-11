import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Code({ children, className }: { children: ReactNode; className?: string }) {
  return <code className={cn('font-mono text-[0.85em] text-ink', className)}>{children}</code>;
}

export function RichText({ text }: { text: string }) {
  return text
    .split('`')
    .map((part, i) => (i % 2 ? <Code key={i} className="whitespace-nowrap text-neutral-800">{part}</Code> : part));
}
