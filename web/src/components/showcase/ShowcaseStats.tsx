import type { Clone } from '@/lib/showcase';

function averageDesktop(items: readonly Clone[]): number {
  const scores = items.flatMap((clone) => (clone.scores.desktop === null ? [] : [clone.scores.desktop]));
  return scores.reduce((sum, score) => sum + score, 0) / Math.max(scores.length, 1);
}

export function ShowcaseStats({ items }: { items: readonly Clone[] }) {
  const stats = [
    { value: String(items.length), label: 'sites cloned' },
    { value: `${averageDesktop(items).toFixed(2)}%`, label: 'average desktop match' },
    { value: String(items.reduce((sum, clone) => sum + clone.system.palette.length, 0)), label: 'colours extracted' },
  ];
  return (
    <dl className="mt-12 grid max-w-2xl grid-cols-3 gap-6 border-t border-neutral-200 pt-6">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col-reverse">
          <dt className="mt-1 text-sm text-muted">{stat.label}</dt>
          <dd className="font-display text-3xl font-medium tracking-tight text-ink">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
