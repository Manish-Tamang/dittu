'use client';

import { useCopy } from '@/hooks/useCopy';
import { type Swatch, isLight } from '@/lib/showcase';

export function SwatchCard({ swatch }: { swatch: Swatch }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(swatch.hex)}
      aria-label={`Copy ${swatch.role} colour ${swatch.hex}`}
      className="group overflow-hidden rounded-2xl text-left ring-1 ring-black/[0.06] transition-shadow hover:shadow-md"
    >
      <span
        className="flex h-28 items-end p-3 font-mono text-xs"
        style={{ background: swatch.hex, color: isLight(swatch.hex) ? '#0a0a0a99' : '#ffffffcc' }}
      >
        {copied ? 'Copied' : `${swatch.share}%`}
      </span>
      <span className="block bg-white px-3 py-2.5">
        <span className="block text-sm font-medium text-ink">{swatch.role}</span>
        <span className="block font-mono text-xs uppercase text-muted">{swatch.hex}</span>
      </span>
    </button>
  );
}
