import { useState } from 'react';
import type { Band } from '@/lib/types';

interface DiffViewProps {
  diff: string;
  width: number;
  bands: readonly Band[];
}

export function DiffView({ diff, width, bands }: DiffViewProps) {
  const [height, setHeight] = useState<number | null>(null);

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted">
        Red pixels differ from the original. {bands.length > 0 ? 'Outlined bands are the worst regions.' : 'No weak regions reported.'}
      </p>
      <div className="relative mx-auto overflow-hidden rounded-xl ring-1 ring-line" style={{ maxWidth: width }}>
        <img src={diff} alt="Pixel difference" className="block w-full" onLoad={(event) => setHeight(event.currentTarget.naturalHeight)} />
        {height !== null &&
          bands.map((band) => (
            <div
              key={band.y}
              className="pointer-events-none absolute inset-x-0 border-y-2 border-red-500 bg-red-500/10"
              style={{ top: `${(band.y / height) * 100}%`, height: `${(band.height / height) * 100}%` }}
            >
              <span className="absolute right-2 top-1 rounded bg-red-500 px-1.5 py-0.5 font-mono text-[0.625rem] text-white">
                {(band.score * 100).toFixed(1)}%
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}
