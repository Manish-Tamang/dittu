import Link from 'next/link';
import { Lead, Muted, Statement } from '@/components/ui/Heading';
import { Section } from '@/components/ui/Section';
import { cn } from '@/lib/cn';
import { type Clone, type ScoreKey, percent, rankedBy } from '@/lib/showcase';
import { BenchmarkTabs, type BenchmarkTab } from './BenchmarkTabs';

const AXIS_MIN = 90;
const ROWS = 8;

const TABS: readonly (BenchmarkTab & { key: Exclude<ScoreKey, 'built'> })[] = [
  { key: 'desktop', label: 'Desktop · 1440px' },
  { key: 'mobile', label: 'Mobile · 390px' },
];

function barWidth(score: number): number {
  return Math.max(0, Math.min(100, ((score - AXIS_MIN) / (100 - AXIS_MIN)) * 100));
}

function ScoreRows({ items, scoreKey }: { items: readonly Clone[]; scoreKey: ScoreKey }) {
  return (
    <ul className="border-t border-neutral-200">
      {items.map((clone, i) => (
        <li
          key={clone.slug}
          className="grid grid-cols-[minmax(0,1fr)_64px] items-center gap-4 border-b border-neutral-200 py-3.5 sm:grid-cols-[200px_1fr_72px]"
        >
          <Link href={`/showcase/${clone.slug}`} className="truncate text-[0.9375rem] font-medium text-ink hover:text-brand-ink">
            {clone.host}
          </Link>
          <span className="hidden h-6 rounded-[3px] bg-neutral-100 sm:block">
            <span
              className={cn('block h-full rounded-[3px]', i === 0 ? 'bg-[#1f6bff]' : 'bg-neutral-300')}
              style={{ width: `${barWidth(clone.scores[scoreKey] ?? 0)}%` }}
            />
          </span>
          <span className="text-right font-mono text-[0.9375rem] text-ink">{percent(clone.scores[scoreKey])}</span>
        </li>
      ))}
    </ul>
  );
}

export function Benchmarks() {
  return (
    <Section id="benchmarks" dashed>
      <Statement>
        The <Muted>pixel-exact</Muted> cloner.
      </Statement>
      <Lead>
        Raw pixel identity over the full page, including height differences, scored on every clone in the{' '}
        <Link href="/showcase" className="link-dotted">
          showcase
        </Link>
        . Diff images are saved next to the scores.{' '}
        <Link href="/docs/fidelity" className="link-dotted">
          Methodology
        </Link>
      </Lead>
      <div className="mt-12 lg:-mx-28">
        <BenchmarkTabs
          tabs={TABS}
          panels={TABS.map((tab) => (
            <ScoreRows key={tab.key} items={rankedBy(tab.key, ROWS)} scoreKey={tab.key} />
          ))}
          note={`Bars start at ${AXIS_MIN}%`}
        />
      </div>
    </Section>
  );
}
