import { cn } from '@/lib/cn';
import { percent, scoreTone } from '@/lib/format';

const TONES = {
  good: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  warn: 'bg-amber-50 text-amber-700 ring-amber-200',
  none: 'bg-neutral-100 text-neutral-500 ring-neutral-200',
} as const;

export function ScoreBadge({ score, className }: { score: number | null; className?: string }) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-2 py-0.5 font-mono text-xs font-medium ring-1', TONES[scoreTone(score)], className)}
    >
      {percent(score)}
    </span>
  );
}
