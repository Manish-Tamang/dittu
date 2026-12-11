'use client';

import type { ReactNode } from 'react';
import { useCopy } from '@/hooks/useCopy';
import { Icon } from './Icon';

interface CopyButtonProps {
  text: string;
  label: string;
  className?: string;
  children?: ReactNode;
}

export function CopyButton({ text, label, className, children }: CopyButtonProps) {
  const { copied, copy } = useCopy();
  return (
    <button type="button" aria-label={label} className={className} onClick={() => copy(text)}>
      {copied ? <Icon name="check" className="size-3.5 text-emerald-500" /> : <Icon name="copy" className="size-3.5" />}
      {children}
    </button>
  );
}
