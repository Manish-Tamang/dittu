'use client';

import { type ComponentProps, useRef } from 'react';
import { useCopy } from '@/hooks/useCopy';

export function CodeBlock(props: ComponentProps<'pre'>) {
  const pre = useRef<HTMLPreElement>(null);
  const { copied, copy } = useCopy();
  return (
    <div className="group relative">
      <pre ref={pre} {...props} />
      <button
        type="button"
        onClick={() => copy(pre.current?.querySelector('code')?.innerText ?? '')}
        className="absolute right-2 top-2 rounded-md border border-white/10 bg-neutral-900 px-2 py-1 text-xs text-neutral-300 opacity-0 transition hover:text-white focus:opacity-100 group-hover:opacity-100"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}
