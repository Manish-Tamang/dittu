'use client';

import { type ReactNode, useState } from 'react';
import { cn } from '@/lib/cn';

export interface BenchmarkTab {
  key: string;
  label: string;
}

interface BenchmarkTabsProps {
  tabs: readonly BenchmarkTab[];
  panels: readonly ReactNode[];
  note: string;
}

export function BenchmarkTabs({ tabs, panels, note }: BenchmarkTabsProps) {
  const [active, setActive] = useState(0);
  return (
    <>
      {panels[active]}
      <p className="mt-3 text-right text-xs text-neutral-400">{note}</p>
      <div className="mt-8 flex justify-center">
        <div role="tablist" className="inline-flex rounded-xl bg-neutral-100 p-1 text-[0.9375rem]">
          {tabs.map((tab, i) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={cn(
                'rounded-lg px-3.5 py-1.5 font-medium transition-colors',
                i === active ? 'bg-white text-ink shadow-sm' : 'text-neutral-500 hover:text-ink',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
